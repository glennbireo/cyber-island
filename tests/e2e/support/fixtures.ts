import { test as base, expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

export { expect };

export type Island = 'tuk' | 'koki' | 'lulu';
export const ISLANDS: Island[] = ['tuk', 'koki', 'lulu'];
export const KEYS: Record<Island, string> = { tuk: 'tuk-shields', koki: 'koki-feathers', lulu: 'lulu-leaves' };
export const GAMES: Record<Island, string[]> = {
  tuk: ['chat', 'names', 'vault', 'trick', 'switches', 'secret'],
  koki: ['fake', 'photo', 'kind', 'pond', 'apps'],
  lulu: ['trail', 'rumour', 'circles', 'balance', 'bugs'],
};
export const TARGET: 'legacy' | 'web' = process.env.TARGET === 'web' ? 'web' : 'legacy';

/** Fixed date for certificates: 22 December 2026, 10:00 UTC. */
export const FIXED_DATE = new Date('2026-12-22T10:00:00Z');

/**
 * Every shuffle and random pick uses Math.random. A constant just under 1 makes the
 * legacy mix() (Fisher–Yates) return arrays in their original order, and makes every
 * random pick choose the last option. The result does not depend on when or how often
 * random is called, so the new app matches as long as it uses the same algorithms.
 */
export const RANDOM = 0.999999;

/** Where an island's games live: an iframe in legacy, the page itself in the new app. */
export type Root = Page | FrameLocator;

/**
 * The only place that knows how the two sites differ. Specs talk to this,
 * never to iframes or routes directly. Selectors inside an island (ids such as
 * #chat, #csay, #cbtn) are shared: the Next.js app must keep them.
 */
export class Target {
  constructor(readonly page: Page) {}

  /** Opens the home page, or a legacy hash route such as "#tuk-vault" or "#grown-ups". */
  async open(hash = '#home') {
    await this.page.goto(`/${hash}`, { waitUntil: 'domcontentloaded' });
    // Legacy draws its page in an inline script, before DOMContentLoaded. The web app
    // draws once its JavaScript has run, so wait for the page the hash leads to.
    if (TARGET === 'web') {
      const h = hash.slice(1);
      const island = ISLANDS.find((i) => h === i || h.startsWith(`${i}-`));
      const page = h === 'grown-ups' ? '#adults' : island ? `[data-island="${island}"]` : '#home';
      await this.page.locator(page).waitFor({ state: 'attached' });
    }
  }

  /** Opens an island at a game through the shell, as a child would, and returns its root. */
  async openGame(island: Island, game?: string): Promise<Root> {
    await this.open(game ? `#${island}-${game}` : `#${island}`);
    const root = this.island(island);
    await root.locator('#certificate').waitFor({ state: 'attached' });
    return root;
  }

  island(island: Island): Root {
    return TARGET === 'legacy' ? this.page.frameLocator(`iframe[src="${island}.html"]`) : this.page;
  }

  /**
   * The island page, for its text and screenshots of its sections. Legacy: the page on its
   * own. Web: the island inside the app (it keeps hash routes, because the goldens record
   * links such as "#tuk-vault"), once it has been drawn.
   */
  async openIslandPage(island: Island) {
    if (TARGET === 'legacy') {
      await this.page.goto(`/${island}.html`, { waitUntil: 'domcontentloaded' });
      return;
    }
    await this.open(`#${island}`);
    await this.page.locator('#certificate').waitFor({ state: 'attached' });
  }

  async badges(island: Island): Promise<string[]> {
    const raw = await this.page.evaluate((k) => localStorage.getItem(k), KEYS[island]);
    return raw ? JSON.parse(raw) : [];
  }

  /**
   * Sets badges on the first page load of the test, so call it before the first open/openGame.
   * (Opening another hash later is a same-page navigation and does not reload.)
   */
  async presetBadges(badges: Partial<Record<Island, string[]>>) {
    await this.page.addInitScript(
      ({ badges, keys }) => {
        if (sessionStorage.getItem('golden-preset')) return; // only on the first load
        sessionStorage.setItem('golden-preset', '1');
        for (const [k, v] of Object.entries(badges)) localStorage.setItem(keys[k as Island], JSON.stringify(v));
      },
      { badges, keys: KEYS },
    );
  }

  async fontsReady(root: Root = this.page) {
    await root.locator('html').evaluate(() => document.fonts.ready.then(() => undefined));
  }
}

/** Records a game step by step: what was done, the badges, and the game card's accessibility tree. */
export class Transcript {
  private steps: string[] = [];
  constructor(
    private target: Target,
    private island: Island,
    readonly card: Locator,
  ) {}

  async snap(action: string) {
    const badges = await this.target.badges(this.island);
    const aria = await this.card.ariaSnapshot();
    this.steps.push(`## ${this.steps.length + 1}. ${action}\nbadges: ${badges.join(', ') || 'none'}\n${aria}`);
  }

  /** Clicks, waits for the page to settle, then records the step. */
  async click(action: string, locator: Locator) {
    await locator.click();
    await this.card.page().waitForTimeout(30);
    await this.snap(action);
  }

  text() {
    return this.steps.join('\n\n') + '\n';
  }
}

/** Game data recorded from the legacy pages (tests/golden/content.spec.ts/content.json). */
export const content = (): Record<string, Record<string, any>> =>
  JSON.parse(fs.readFileSync(path.join('tests', 'golden', 'content.spec.ts', 'content.json'), 'utf8'));

const HAR = path.join('tests', 'fixtures', 'fonts', 'fonts.har');

export const test = base.extend<{ target: Target }>({
  context: async ({ context }, use) => {
    if (!fs.existsSync(HAR)) throw new Error(`Missing ${HAR}. Run "pnpm golden:fonts" once (needs internet).`);
    // Fonts come from the recording, so screenshots never depend on the network
    await context.routeFromHAR(HAR, { url: /fonts\.(googleapis|gstatic)\.com/, notFound: 'abort' });
    await context.addInitScript((r) => {
      Math.random = () => r;
    }, RANDOM);
    await use(context);
  },
  target: async ({ page }, use) => {
    await use(new Target(page));
  },
});

/** Card locator for a game: the white panel that holds the character's line and the controls. */
export const card = (root: Root, game: string) => root.locator(`#${game} .game`);
