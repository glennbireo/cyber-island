import type { Locator, Page } from '@playwright/test';
import { test, expect, type Island, type Target } from './support/fixtures';

// Screenshots of every section, at three widths, in light and dark, with reduced motion.
// Names are shared by both targets: the new app must match the legacy pictures.

const WIDTHS = [360, 768, 1280];
const SCHEMES = ['light', 'dark'] as const;

/** Each page and its sections, as [name, how to find it]. */
const PAGES: [string, (t: Target) => Promise<void>, [string, (p: Page) => Locator][]][] = [
  [
    'home',
    (t) => t.open('#home'),
    [
      ['header', (p) => p.getByRole('banner')],
      ['map', (p) => p.locator('#map')],
      ['promise', (p) => p.locator('#promise')],
      ['award', (p) => p.locator('#award')],
    ],
  ],
  ['grown-ups', (t) => t.open('#grown-ups'), [['page', (p) => p.locator('#adults .in')]]],
  ...(
    [
      ['tuk', ['top', 'chat', 'names', 'vault', 'trick', 'switches', 'secret', 'certificate', 'rules']],
      ['koki', ['top', 'fake', 'photo', 'kind', 'pond', 'apps', 'certificate']],
      ['lulu', ['top', 'trail', 'rumour', 'circles', 'balance', 'bugs', 'certificate']],
    ] as [Island, string[]][]
  ).map(
    ([island, ids]) =>
      [
        island,
        (t: Target) => t.openIslandPage(island),
        [
          ['header', (p: Page) => p.locator('header').first()],
          ...ids.map((id) => [id, (p: Page) => p.locator(`#${id}`)] as [string, (p: Page) => Locator]),
          ...(island === 'tuk' ? [['footer', (p: Page) => p.locator('footer')] as [string, (p: Page) => Locator]] : []),
        ],
      ] as [string, (t: Target) => Promise<void>, [string, (p: Page) => Locator][]],
  ),
];

/**
 * Chromium paints only what is inside the viewport, so a section that runs past the
 * bottom comes out cut off. Make the viewport tall enough for the whole section first.
 * Width stays the same, and nothing in the site's layout depends on the viewport height.
 */
async function shoot(page: Page, el: Locator, name: string) {
  const width = page.viewportSize()!.width;
  await page.setViewportSize({ width, height: 900 });
  await el.scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.querySelectorAll('.view').forEach((v) => (v.scrollTop = 0));
  });
  const box = (await el.boundingBox())!;
  const needed = Math.ceil(box.y + box.height) + 2;
  if (needed > 900) await page.setViewportSize({ width, height: needed });
  await expect.soft(el).toHaveScreenshot(name);
  await page.setViewportSize({ width, height: 900 });
}

for (const scheme of SCHEMES) {
  for (const width of WIDTHS) {
    test.describe(`${width}px ${scheme}`, () => {
      test.use({ viewport: { width, height: 900 }, colorScheme: scheme });
      for (const [name, open, sections] of PAGES) {
        test(name, async ({ page, target }) => {
          await open(target);
          await target.fontsReady();
          for (const [section, find] of sections) await shoot(page, find(page), `${name}-${section}-${width}-${scheme}.png`);
        });
      }
    });
  }
}

test.describe('the data-theme override wins over the system theme', () => {
  for (const [system, forced] of [['light', 'dark'], ['dark', 'light']] as const) {
    test.describe(`system ${system}, data-theme=${forced}`, () => {
      test.use({ colorScheme: system });
      test('home and an island', async ({ page, target }) => {
        await target.open('#home');
        await page.evaluate((f) => (document.documentElement.dataset.theme = f), forced);
        await target.fontsReady();
        await shoot(page, page.locator('#promise'), `home-promise-1280-${forced}.png`);
        await target.openIslandPage('tuk');
        await page.evaluate((f) => (document.documentElement.dataset.theme = f), forced);
        await target.fontsReady();
        await shoot(page, page.locator('#chat'), `tuk-chat-1280-${forced}.png`);
      });
    });
  }
});
