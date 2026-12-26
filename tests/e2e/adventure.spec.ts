// The adventure test scene at /adventure (docs/ADVENTURE_PLAN.md, Stage 1). It exists only in
// the new app, so these checks skip the legacy site. They are not goldens: nothing is recorded.
import { AxeBuilder } from '@axe-core/playwright';
import zlib from 'node:zlib';
import { test, expect, TARGET } from './support/fixtures';
import type { Page } from '@playwright/test';

test.skip(TARGET !== 'web', 'The adventure exists only in the new app');

/** What a first visit downloads, gzipped as a host serves it, and from where. */
function watchDownloads(page: Page) {
  const files: { path: string; gzip: number }[] = [];
  const otherSites: string[] = [];
  const site = new URL(test.info().project.use.baseURL!).host;
  page.on('response', async (res) => {
    const url = new URL(res.url());
    if (url.host !== site) return void otherSites.push(res.url());
    const body = await res.body().catch(() => null);
    if (body) files.push({ path: url.pathname, gzip: zlib.gzipSync(body).length });
  });
  const total = () => files.reduce((sum, f) => sum + f.gzip, 0);
  return { files, otherSites, total };
}

async function open(page: Page) {
  await page.goto('adventure');
  await expect(page.locator('[data-adventure][data-ready]')).toBeAttached({ timeout: 20_000 });
}

const status = (page: Page) => page.locator('.adv-sr[role=status]');
const focusedName = (page: Page) => page.evaluate(() => document.activeElement?.textContent?.trim());

test('the first visit stays within the 600 KB download budget and loads only from this site', async ({ page }) => {
  const downloads = watchDownloads(page);
  await open(page);
  await page.getByRole('button', { name: 'Start the adventure' }).click();
  await page.waitForLoadState('networkidle');
  const kb = downloads.total() / 1024;
  test.info().annotations.push({ type: 'download', description: `${kb.toFixed(1)} KB gzipped in ${downloads.files.length} files` });
  expect(kb).toBeLessThan(600);
  expect(downloads.otherSites).toEqual([]);
});

test('a child can sail to the reef, visit a stop and come back, by keyboard alone', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Start the adventure' }).focus();
  await page.keyboard.press('Enter');

  await expect(status(page)).toHaveText("You're at the harbour. Tuk is waiting by the boat.");
  expect(await focusedName(page)).toBe("Sail to Tuk's gaming reef");
  await page.keyboard.press('Enter');

  await expect(status(page)).toHaveText("You're on Tuk's gaming reef. Pick a stop.");
  expect(await focusedName(page)).toBe('Chat patrol');
  await page.keyboard.press('Tab');
  expect(await focusedName(page)).toBe('Vault builder');
  await page.keyboard.press('Enter');

  await expect(status(page)).toHaveText("You're at Vault builder.");
  await expect(page.getByRole('heading', { name: 'Vault builder' })).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(status(page)).toHaveText("You're on Tuk's gaming reef. Pick a stop.");
  await expect(page.getByRole('button', { name: 'Vault builder' })).toBeFocused();
  await page.getByRole('button', { name: 'Back to the harbour' }).click();
  await expect(status(page)).toHaveText("You're at the harbour. Tuk is waiting by the boat.");
});

test('with reduced motion, trips happen at once and nothing keeps drawing', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Start the adventure' }).click();
  const started = Date.now();
  await page.getByRole('button', { name: /Sail to/ }).click();
  await expect(page.locator('[data-phase=island]')).toBeAttached();
  expect(Date.now() - started).toBeLessThan(1500);
  await expect(page.getByRole('button', { name: 'Skip' })).toHaveCount(0);
  // No animation frames are requested once the scene is still
  const frames = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let n = 0;
        const original = window.requestAnimationFrame;
        window.requestAnimationFrame = (cb) => {
          n++;
          return original(cb);
        };
        setTimeout(() => resolve(n), 600);
      }),
  );
  expect(frames).toBe(0);
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the boat ride can be skipped', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Start the adventure' }).click();
    await page.getByRole('button', { name: /Sail to/ }).click();
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(page.locator('[data-phase=island]')).toBeAttached({ timeout: 2000 });
  });
});

test('a device without 3D is sent to the simple version, without downloading the 3D engine', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error: a stand-in for a phone with no WebGL 2
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
      return type === 'webgl2' ? null : original.call(this, type as '2d', ...(rest as []));
    };
  });
  const downloads = watchDownloads(page);
  await page.goto('adventure');
  await expect(page.locator('.adv [role=alert]')).toContainText('can’t show the 3D adventure');
  await expect(page.getByRole('link', { name: 'Play the simple version' })).toHaveAttribute('href', '/');
  await page.waitForLoadState('networkidle');
  // The 3D engine alone is about 150 KB, so the page without it stays well under 300 KB
  expect(downloads.total() / 1024).toBeLessThan(300);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe finds no accessibility problems on the start screen, the island and a stop (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page);
    const scan = async () => expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await scan();
    await page.getByRole('button', { name: 'Start the adventure' }).click();
    await page.getByRole('button', { name: /Sail to/ }).click();
    await expect(page.locator('[data-phase=island]')).toBeAttached();
    await scan();
    await page.getByRole('button', { name: 'Vault builder' }).click();
    await expect(page.locator('[data-phase=stop]')).toBeAttached();
    await scan();
  });
}
