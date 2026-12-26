// The 3D adventure at /adventure (docs/ADVENTURE_PLAN.md). It exists only in the new app, so
// these checks skip the legacy site. They are not goldens: nothing is recorded.
import { AxeBuilder } from '@axe-core/playwright';
import zlib from 'node:zlib';
import { test, expect, TARGET, KEYS, GAMES, ISLANDS, type Island } from './support/fixtures';
import { CHAT } from '../../src/content/tuk';
import { INTROS } from '../../src/content/intros';
import { island as info } from '../../src/content/islands';
import { SCRIPT } from '../../src/content/script/en';
import { sentences, voiceFile, VOICES } from '../../src/adventure/voice/files';
import type { BrowserContext, Page } from '@playwright/test';

test.skip(TARGET !== 'web', 'The adventure exists only in the new app');
// Test machines often draw 3D without a graphics chip, so a smaller window keeps them quick
test.use({ viewport: { width: 960, height: 600 } });
test.describe.configure({ timeout: 60_000 });

/** What a first visit downloads, gzipped as a host serves it, and from where. Offline saving included. */
function watchDownloads(context: BrowserContext) {
  const files = new Map<string, number>();
  const otherSites: string[] = [];
  const site = new URL(test.info().project.use.baseURL!).host;
  context.on('response', async (res) => {
    const url = new URL(res.url());
    if (!url.protocol.startsWith('http')) return;
    if (url.host !== site) return void otherSites.push(res.url());
    const body = await res.body().catch(() => null);
    // The browser keeps what it has already fetched, so each file counts once
    if (body) files.set(url.pathname, zlib.gzipSync(body).length);
  });
  const sum = (voices: boolean) => [...files].reduce((n, [path, size]) => (path.startsWith(VOICES) === voices ? n + size : n), 0);
  // Voices come a sentence at a time while a child plays, so they are not part of the first download
  return { files, otherSites, total: () => sum(false), voices: () => sum(true) };
}

type Won = Partial<Record<Island, string[]>>;
const ALL: Won = GAMES;
const without = (k: Island, game: string): Won => ({ ...ALL, [k]: GAMES[k].filter((g) => g !== game) });
const title = (k: Island, game: string) => info(k).games.find((g) => g.id === game)!.title;

/** Opens the adventure with some badges already won, up to the harbour. */
async function begin(page: Page, won: Won = {}) {
  if (Object.keys(won).length) {
    await page.goto('sw.js'); // a small file on the same site, to reach its storage
    const saved = Object.entries(won).map(([k, v]) => [KEYS[k as Island], JSON.stringify(v)]);
    await page.evaluate((all) => all.forEach(([k, v]) => localStorage.setItem(k, v)), saved);
  }
  await page.goto('adventure');
  await expect(page.locator('[data-adventure][data-ready]')).toBeAttached({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Start the adventure' }).click();
}
const badges = (page: Page, k: Island) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]'), KEYS[k]);
const sailTo = (page: Page, k: Island) =>
  page
    .locator('.adv-pins')
    .getByRole('button', { name: info(k).title })
    .click();
const card = (page: Page) => page.locator('.adv-card');
const heading = (page: Page, name: string) => card(page).getByRole('heading', { level: 2, name, exact: true });
const status = (page: Page) => page.locator('.adv > div > p[role=status]');
const focusedName = (page: Page) => page.evaluate(() => document.activeElement?.textContent?.trim());
const flipSwitches = async (page: Page) => {
  await expect(page.locator('#sw button')).toHaveCount(6);
  for (const b of await page.locator('#sw button').all()) await b.click();
};

test('the first visit stays within the 600 KB download budget and loads only from this site', async ({ page, context }) => {
  const downloads = watchDownloads(context);
  await begin(page);
  await sailTo(page, 'tuk');
  await expect(heading(page, 'Chat patrol')).toBeVisible();
  await expect(page.locator('html[data-offline-ready]')).toBeAttached();
  await page.waitForLoadState('networkidle');
  const kb = downloads.total() / 1024;
  test.info().annotations.push({ type: 'download', description: `${kb.toFixed(1)} KB gzipped in ${downloads.files.size} files` });
  console.log(
    `first visit: ${kb.toFixed(1)} KB gzipped, and ${(downloads.voices() / 1024).toFixed(1)} KB of voices so far (${downloads.files.size} files)`,
  );
  expect(kb).toBeLessThan(600);
  expect(downloads.otherSites).toEqual([]);
});

test('one tap on an island leads straight to its first challenge, by keyboard alone', async ({ page }) => {
  await begin(page);
  expect(await focusedName(page)).toContain("Tuk's gaming reef");
  await expect(status(page)).toContainText('Tap an island');
  await page.keyboard.press('Enter');

  await expect(heading(page, 'Chat patrol')).toBeFocused();
  await expect(card(page)).toContainText('Challenge 1 of 6');
  await page.keyboard.press('Escape');

  // Back on the island: only the next challenge is offered, and Enter opens it again
  await expect(page.locator('.adv-pins button:visible')).toHaveText(['Chat patrol']);
  await expect(page.locator('.adv-pins').getByRole('button', { name: 'Chat patrol' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(heading(page, 'Chat patrol')).toBeFocused();

  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await expect(page.locator('[data-phase=home]')).toBeAttached();
  await expect(page.locator('.adv-pins button:visible')).toHaveCount(3);
});

test('any island can come first', async ({ page }) => {
  await begin(page);
  await sailTo(page, 'lulu');
  await expect(heading(page, 'Footprint trail')).toBeVisible();
});

test('playing and winning a game adds its badge, and the guide leads on to the next one', async ({ page }) => {
  await begin(page);
  await sailTo(page, 'tuk');
  for (let i = 0; i < CHAT.length; i++) {
    const text = await page.locator('#log .new').evaluate((el) => el.lastChild!.textContent);
    await page
      .locator('#cbtn')
      .getByRole('button', { name: CHAT.find((m) => m.text === text)!.fine ? 'Fine to answer' : 'Stop and tell' })
      .click();
    if (i < CHAT.length - 1) await page.locator('#cbtn').getByRole('button', { name: 'Next message' }).click();
  }
  expect(await badges(page, 'tuk')).toEqual(['chat']);
  await expect(status(page)).toHaveText('You won a shield!');
  await expect(page.getByRole('img', { name: '1 of 16 badges won' })).toBeVisible();

  await page.getByRole('button', { name: 'Next challenge: Name fixer' }).click();
  await expect(heading(page, 'Name fixer')).toBeFocused();

  // The simple version has the same badge
  await page.goto('/#tuk');
  await expect(page.locator('#got')).toHaveAttribute('aria-label', '1 of 6 shields');
});

for (const k of ISLANDS)
  test(`${k}: each challenge follows the one before, with its own words and game`, async ({ page }) => {
    for (const [i, game] of GAMES[k].entries()) {
      await begin(page, { tuk: [], koki: [], lulu: [], [k]: GAMES[k].slice(0, i) });
      await sailTo(page, k);
      await expect(heading(page, title(k, game))).toBeVisible();
      await expect(card(page)).toContainText(INTROS[game as keyof typeof INTROS].intro);
      await expect(card(page)).toContainText(INTROS[game as keyof typeof INTROS].idea);
      await expect(card(page).locator('.talk p')).not.toBeEmpty();
    }
  });

test('finishing an island brings its certificate, then the way to the next island', async ({ page }) => {
  await begin(page, { tuk: GAMES.tuk.filter((g) => g !== 'switches') });
  await sailTo(page, 'tuk');
  await flipSwitches(page);
  await page.getByRole('button', { name: 'See the whole island' }).click();

  const dialog = page.locator('#cd');
  await expect(dialog).toBeVisible();
  await dialog.locator('#nm').fill('Ari');
  await expect(dialog.getByRole('button', { name: 'Save as PDF' })).toBeEnabled();
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain('Ari');
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();

  // A finished challenge can be played again, and ends the same way
  await page.getByRole('button', { name: 'Play Shield switches again' }).click();
  await flipSwitches(page);
  await page.getByRole('button', { name: 'See the whole island' }).click();
  await expect(page.locator('[data-phase=finished]')).toBeAttached();

  await page.getByRole('button', { name: "Sail to Koki's lookout" }).click();
  await expect(heading(page, 'Real or fake?')).toBeVisible();
});

test('the 16th badge, on any island, leads to Cyber Hero at the harbour', async ({ page }) => {
  await begin(page, without('tuk', 'switches'));
  await sailTo(page, 'tuk');
  await flipSwitches(page);
  await page.getByRole('button', { name: 'See the whole island' }).click();
  await page.locator('#cd').getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('#cd')).toBeHidden(); // Cyber Hero waits for the harbour
  await page.getByRole('button', { name: 'Sail home to celebrate' }).click();
  await expect(status(page)).toContainText('You are a Cyber Hero');
  await expect(page.locator('#cd')).toContainText('Cyber Hero');
});

test('"Start again" asks first, then clears every badge', async ({ page }) => {
  await begin(page, { tuk: ['chat'], lulu: ['trail'] });
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.getByRole('button', { name: 'Keep them' }).click();
  expect(await badges(page, 'tuk')).toEqual(['chat']);
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.getByRole('button', { name: 'Clear the badges' }).click();
  expect([await badges(page, 'tuk'), await badges(page, 'lulu')]).toEqual([[], []]);
  await sailTo(page, 'tuk');
  await expect(heading(page, 'Chat patrol')).toBeVisible();
});

test('leaving Bug squad stops its round', async ({ page }) => {
  await begin(page, { lulu: GAMES.lulu.slice(0, 4) });
  await sailTo(page, 'lulu');
  await page.getByRole('button', { name: 'Start fast' }).click();
  await expect(page.locator('#screen button[aria-label=Bug], #screen button[aria-label=Helper]').first()).toBeAttached();
  await page.getByRole('button', { name: 'Back to the island' }).click();
  await page.locator('.adv-pins').getByRole('button', { name: 'Bug squad' }).click();
  await expect(page.getByRole('button', { name: 'Start fast' })).toBeEnabled();
  await page.waitForTimeout(1200); // longer than one spawn of the old round
  await expect(page.locator('#screen button:not([aria-label=Empty])')).toHaveCount(0);
});

/** Animation frames asked for in 600 ms: none when nothing moves. */
const frames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let n = 0;
        const original = window.requestAnimationFrame;
        window.requestAnimationFrame = (cb) => {
          n++;
          return original(cb);
        };
        setTimeout(() => {
          window.requestAnimationFrame = original;
          resolve(n);
        }, 600);
      }),
  );

test('with reduced motion there is no ride to skip, and nothing keeps drawing', async ({ page }) => {
  await begin(page);
  expect(await frames(page)).toBe(0);
  await sailTo(page, 'koki');
  await expect(page.locator('[data-phase=travel]')).toBeAttached();
  await expect(page.getByRole('button', { name: 'Skip' })).toHaveCount(0);
  await expect(heading(page, 'Real or fake?')).toBeVisible();
  await expect.poll(() => frames(page)).toBe(0);
});

/** Notes every voice file asked for, and how many sounds really started. */
async function listen(page: Page) {
  const asked: string[] = [];
  page.on('request', (r) => {
    const { pathname } = new URL(r.url());
    if (pathname.startsWith(VOICES)) asked.push(pathname);
  });
  await page.addInitScript(() => {
    const w = window as unknown as { played: number };
    w.played = 0;
    const original = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) {
      w.played++;
      return original.apply(this, a);
    };
  });
  return { asked, played: () => page.evaluate(() => (window as unknown as { played: number }).played) };
}
const files = (who: Island, text: string) => sentences(text).map((s) => VOICES + voiceFile(who, s));

test('the guide speaks each line and the card, reads again when asked, and stops when sound is off', async ({ page }) => {
  const { asked, played } = await listen(page);
  await begin(page);
  const welcome = files('tuk', SCRIPT.welcome().text);
  await expect.poll(played, { timeout: 20_000 }).toBe(welcome.length);
  // Any order: a sentence and the one after it are fetched side by side
  expect([...asked].sort()).toEqual([...welcome].sort());
  await page.getByRole('button', { name: 'Hear it again' }).click();
  await expect.poll(played).toBeGreaterThan(welcome.length);

  await sailTo(page, 'tuk');
  await expect(heading(page, 'Chat patrol')).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => asked).toContain(files('tuk', INTROS.chat.intro)[0]);
  await page.getByRole('button', { name: 'Read what to remember' }).click();
  await expect.poll(() => asked).toContain(files('tuk', INTROS.chat.remember)[0]);
  await page.locator('#cbtn').getByRole('button', { name: 'Stop and tell' }).click();
  await page.getByRole('button', { name: 'Read it to me' }).click();
  await expect.poll(() => asked).toContain(files('tuk', 'Next message')[0]);

  await page.getByRole('button', { name: 'Sound on' }).click();
  await expect(page.getByRole('button', { name: 'Read it to me' })).toHaveCount(0);
  await page.waitForTimeout(300); // anything already on its way
  const [n, sounds] = [asked.length, await played()];
  await page.locator('#cbtn').getByRole('button', { name: 'Next message' }).click();
  await page.getByRole('button', { name: 'Back to the island' }).click();
  await expect(page.locator('[data-phase=island]')).toBeAttached();
  await page.waitForTimeout(1000);
  expect([asked.length, await played()]).toEqual([n, sounds]);
});

test('with the data saver on, voices wait until they are turned on', async ({ page }) => {
  const { asked } = await listen(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  await begin(page);
  await page.waitForTimeout(1000);
  expect(asked).toEqual([]);
  await page.getByRole('button', { name: 'Sound off' }).click();
  await expect.poll(() => asked.length).toBeGreaterThan(0);
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('"Skip" goes straight to the challenge, and the scene rests while a card is open', async ({ page }) => {
    await begin(page);
    // By keyboard: the suggested island's label pulses, and Playwright waits for things to hold still
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(heading(page, 'Chat patrol')).toBeVisible({ timeout: 4000 });
    // The guide's mouth moves while they read the card, and only then
    await expect.poll(() => frames(page)).toBeGreaterThan(5);
    await page.getByRole('button', { name: 'Sound on' }).click();
    await expect.poll(() => frames(page)).toBe(0);
  });
});

test('after the first visit, the adventure opens and plays without internet', async ({ page, context }) => {
  await begin(page);
  await expect(page.locator('html[data-offline-ready]')).toBeAttached();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('[data-adventure][data-ready]')).toBeAttached({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Start the adventure' }).click();
  await sailTo(page, 'koki');
  await expect(heading(page, 'Real or fake?')).toBeVisible();
  expect(await page.evaluate(() => document.fonts.load("20px 'Luckiest Guy'").then((f) => f.length))).toBeGreaterThan(0);
});

test('a device without 3D is sent to the simple version, without downloading the 3D engine', async ({ page, context }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error: a stand-in for a phone with no WebGL 2
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
      return type === 'webgl2' ? null : original.call(this, type as '2d', ...(rest as []));
    };
  });
  const downloads = watchDownloads(context);
  await page.goto('adventure');
  await expect(page.locator('.adv [role=alert]')).toContainText('can’t show the 3D adventure');
  await expect(page.getByRole('link', { name: 'Play the simple version' })).toHaveAttribute('href', '/');
  await page.waitForLoadState('networkidle');
  // The 3D engine alone is about 150 KB, so the page without it stays well under the full visit
  expect(downloads.total() / 1024).toBeLessThan(350);
});

test('at 360 px wide the page and every card fit without scrolling sideways', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const k of ISLANDS) {
    await begin(page);
    for (const b of await page.locator('.adv-pins button:visible').all()) {
      const box = (await b.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(360);
    }
    await sailTo(page, k);
    await expect(card(page)).toBeVisible();
    expect(await page.locator('.adv-card-body').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  }
});

for (const scheme of ['light', 'dark'] as const)
  test(`axe finds no accessibility problems on any kind of screen (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    const scan = async (where: string) => expect((await new AxeBuilder({ page }).analyze()).violations, where).toEqual([]);
    await page.goto('adventure');
    await expect(page.locator('[data-ready]')).toBeAttached({ timeout: 20_000 });
    await scan('start');
    await begin(page, { tuk: GAMES.tuk.filter((g) => g !== 'switches'), koki: ['fake'], lulu: [] });
    await scan('home');
    for (const k of ISLANDS) {
      await sailTo(page, k);
      await expect(card(page)).toBeVisible();
      await scan(`${k} card`);
      if (k === 'tuk') {
        await flipSwitches(page);
        await scan('won');
      }
      await page.getByRole('button', { name: 'Back to the island' }).click();
      await expect(page.locator('[data-phase=island], [data-phase=finished]')).toBeAttached();
      await scan(`${k} island`);
      await page.getByRole('button', { name: 'Home', exact: true }).click();
      await expect(page.locator('[data-phase=home]')).toBeAttached();
    }
  });
