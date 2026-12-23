import { AxeBuilder } from '@axe-core/playwright';
import { test, expect, ISLANDS, GAMES, TARGET, content, type Root } from './support/fixtures';

// Phase 4 checks from docs/REBUILD_PLAN.md section 2 that the other specs don't cover:
// accessibility (axe), keyboard order, reduced motion, sound, the sticky header, the
// certificate debounce and privacy. Text goldens here were recorded from the legacy site.

const ROUTES = ['#home', '#grown-ups', '#tuk', '#koki', '#lulu'];
const islandOf = (hash: string) => ISLANDS.find((i) => `#${i}` === hash);

/** The document an island draws in: its iframe in legacy, the page itself in the new app. */
const frameOf = (page: import('@playwright/test').Page, hash: string) => {
  const island = islandOf(hash);
  return TARGET === 'legacy' && island ? page.frame({ url: new RegExp(`${island}\\.html`) })! : page.mainFrame();
};

test.describe('axe finds no problems', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const hash of ROUTES) {
      test(`${hash} ${scheme}`, async ({ page, target }) => {
        await page.emulateMedia({ colorScheme: scheme });
        if (islandOf(hash)) await target.openGame(islandOf(hash)!);
        else await target.open(hash);
        let axe = new AxeBuilder({ page });
        // legacy: scan the island's own page inside the shell
        if (TARGET === 'legacy' && islandOf(hash)) axe = axe.include({ fromFrames: [`iframe[src="${islandOf(hash)}.html"]`, 'html'] });
        const { violations } = await axe.analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' > ')).join(' | ')}`)).toEqual([]);
      });
    }
  }
});

test.describe('keyboard', () => {
  /** Where focus is, looking inside the legacy iframes. */
  const focused = () => {
    let d = document;
    let a = d.activeElement;
    while (a instanceof HTMLIFrameElement && a.contentDocument) {
      d = a.contentDocument;
      a = d.activeElement;
    }
    if (!a || a === d.body) return '(page)';
    const name = (a.getAttribute('aria-label') || a.textContent || (a as HTMLInputElement).value || '').replace(/\s+/g, ' ').trim();
    const role = a.getAttribute('role');
    return `${a.tagName.toLowerCase()}${a.id ? `#${a.id}` : ''}${role ? `[${role}]` : ''} ${name.slice(0, 50)}`;
  };

  for (const hash of ROUTES) {
    test(`tab order ${hash}`, async ({ page, target }) => {
      if (islandOf(hash)) await target.openGame(islandOf(hash)!);
      else await target.open(hash);
      const stops: string[] = [];
      for (let i = 0; i < 200; i++) {
        await page.keyboard.press('Tab');
        const stop = await page.evaluate(focused);
        if (stop === stops[0]) break; // back to the start
        stops.push(stop);
      }
      expect(stops.join('\n') + '\n').toMatchSnapshot(`tab-order-${hash.slice(1)}.txt`);
    });
  }
});

test.describe('reduced motion', () => {
  // Animation names, without the island prefix the new app adds to its keyframes (tuk-wv → wv)
  const running = () =>
    document
      .getAnimations()
      .map((a) => (a as CSSAnimation).animationName?.replace(/^(shell|tuk|koki|lulu)-/, '') ?? 'transition')
      .sort()
      .join(', ');

  for (const motion of ['reduce', 'no-preference'] as const) {
    test(motion, async ({ page, target }) => {
      await page.emulateMedia({ reducedMotion: motion });
      const lines: string[] = [];
      for (const hash of ['#home', '#tuk', '#koki', '#lulu']) {
        await page.goto('about:blank');
        if (islandOf(hash)) await target.openGame(islandOf(hash)!);
        else await target.open(hash);
        lines.push(`${hash}: ${(await frameOf(page, hash).evaluate(running)) || 'none'}`);
      }
      expect(lines.join('\n') + '\n').toMatchSnapshot(`motion-${motion}.txt`);
    });
  }
});

test('sound: off by default, then the same three tones', async ({ page, target }) => {
  // Log every note: wave, pitch, start delay, and the volume envelope
  await page.addInitScript(() => {
    const w = window as unknown as { tones: string[]; contexts: number };
    w.tones = [];
    w.contexts = 0;
    const Ctx = window.AudioContext;
    window.AudioContext = class extends Ctx {
      constructor(o?: AudioContextOptions) {
        super(o);
        w.contexts++;
      }
    };
    const r = (n: number) => Math.round(n * 1000) / 1000;
    const gains: string[] = [];
    const set = AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime = function (v, t) {
      gains.push(`${r(v)}`);
      return set.call(this, v, t);
    };
    const ramp = AudioParam.prototype.exponentialRampToValueAtTime;
    AudioParam.prototype.exponentialRampToValueAtTime = function (v, t) {
      gains.push(`→${r(v)}`);
      return ramp.call(this, v, t);
    };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (t = 0) {
      w.tones.push(
        `${this.type} ${this.frequency.value} Hz, +${r(t - this.context.currentTime).toFixed(2)} s, gain ${gains.splice(0).join(' ')}`,
      );
      return start.call(this, t);
    };
    const stop = OscillatorNode.prototype.stop;
    OscillatorNode.prototype.stop = function (t = 0) {
      w.tones[w.tones.length - 1] += `, stop +${r(t - this.context.currentTime).toFixed(2)} s`;
      return stop.call(this, t);
    };
  });
  const M: any[] = content().tuk.M;
  const root: Root = await target.openGame('tuk', 'chat');
  const doc = frameOf(page, '#tuk');
  const log: string[] = [];
  const step = async (what: string) => {
    const t = await doc.evaluate(() => (window as unknown as { tones: string[] }).tones.splice(0));
    log.push(`## ${what}`, ...(t.length ? t : ['(silent)']));
  };
  const answers = root.locator('#cbtn');
  const right = (m: any[]) => (m[2] ? 'Fine to answer' : 'Stop and tell');
  const wrong = (m: any[]) => (m[2] ? 'Stop and tell' : 'Fine to answer');

  await answers.getByRole('button', { name: right(M[0]) }).click();
  await step('right answer with sound off');
  expect(await doc.evaluate(() => (window as unknown as { contexts: number }).contexts)).toBe(0);

  await root.locator('#snd').click();
  await step('sound on');
  await answers.getByRole('button', { name: 'Next message' }).click();
  await step('next message');
  await answers.getByRole('button', { name: wrong(M[1]) }).click();
  await step('wrong answer');
  await answers.getByRole('button', { name: 'Next message' }).click();
  await answers.getByRole('button', { name: right(M[2]) }).click();
  await step('next message, then right answer');
  const block = content().tuk.V[0][0];
  await root.locator('#vbtn').getByRole('button', { name: block, exact: true }).click();
  await step(`vault: pick "${block}"`);
  await root.locator('#snd').click();
  await step('sound off');
  await answers.getByRole('button', { name: 'Next message' }).click();
  await step('next message with sound off');
  expect(log.join('\n') + '\n').toMatchSnapshot('sound.txt');
});

test('a game link leaves the same room above the game, and nothing covers it', async ({ page, target }) => {
  const lines: string[] = [];
  for (const island of ISLANDS) {
    for (const game of GAMES[island]) {
      const root = await target.openGame(island, game);
      await expect(root.locator(`#${game}`)).toBeInViewport();
      await page.waitForTimeout(50);
      const { gap, covered } = await root.locator(`#${game}`).evaluate((el) => {
        const box = el.getBoundingClientRect();
        // the new app's sticky bar; legacy's bar is outside the island's iframe
        const bar = document.querySelector('[data-bar]')?.getBoundingClientRect().bottom ?? 0;
        // the top edge of the game is the game itself, not a header drawn over it
        const top = document.elementFromPoint(box.left + box.width / 2, Math.max(box.top, bar) + 2);
        return { gap: Math.round(box.top - bar), covered: top && !el.contains(top) ? `${top.tagName} ${top.id || top.className}` : '' };
      });
      expect(covered, `${island}-${game}`).toBe('');
      lines.push(`${island}-${game}: ${gap} px below the bar`);
    }
  }
  expect(lines.join('\n') + '\n').toMatchSnapshot('game-top.txt');
});

test('the certificate waits 250 ms after typing before it redraws', async ({ page, target }) => {
  await page.clock.install();
  await target.presetBadges({ koki: GAMES.koki });
  await target.open('#home');
  await page.locator('#certs [data-c="koki"]').click();
  const img = page.locator('#ci');
  await expect(img).toHaveAttribute('alt', 'Preview of your certificate without a name');
  // stop the clock, so time moves only when the test says
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  await page.locator('#nm').fill('Ari');
  await page.clock.runFor(200);
  await expect(img).toHaveAttribute('alt', 'Preview of your certificate without a name');
  await expect(page.locator('#cp')).toBeDisabled();
  await page.clock.runFor(60);
  await expect(img).toHaveAttribute('alt', 'Certificate for Ari');
  await expect(page.locator('#cp')).toBeEnabled();
});

test('privacy: only the site’s own files are loaded, and the name goes nowhere', async ({ page, target }) => {
  const NAME = 'Zebedee';
  const requests: string[] = [];
  page.on('request', (r) => requests.push(`${r.method()} ${r.url()} ${r.postData() ?? ''}`));
  await target.presetBadges({ tuk: GAMES.tuk });
  for (const hash of ['#home', '#grown-ups', ...ISLANDS.map((i) => `#${i}`)]) {
    await target.open(hash);
    await page.waitForLoadState('networkidle');
  }
  await target.open('#home');
  await page.locator('#certs [data-c="tuk"]').click();
  await page.locator('#nm').fill(NAME);
  await expect(page.locator('#cp')).toBeEnabled();
  await Promise.all([page.waitForEvent('download'), page.locator('#cp').click()]);
  await page.locator('#cx').click();
  await page.waitForLoadState('networkidle');

  expect(requests.filter((r) => r.includes(NAME))).toEqual([]);
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie);
  expect(stored).not.toContain(NAME);
  expect(await page.evaluate(() => location.href)).not.toContain(NAME);

  // Legacy loads its fonts from Google. The new app must load nothing from anywhere else.
  const origin = new URL(page.url()).origin;
  const others = requests.map((r) => r.split(' ')[1]).filter((u) => !u.startsWith(origin) && !/^(data|blob):/.test(u));
  if (TARGET === 'legacy') expect(others.every((u) => /fonts\.(googleapis|gstatic)\.com/.test(u))).toBe(true);
  else expect(others).toEqual([]);
});
