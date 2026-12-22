import fs from 'node:fs';
import { test, expect, GAMES, ISLANDS } from './support/fixtures';

// Port of legacy/tests/smoke.py: links, badges and a certificate PDF.

test('smoke: links, badges and a certificate PDF', async ({ page, target }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // Tuk's first five games are won; switches is left to play
  await target.presetBadges({ tuk: ['chat', 'names', 'vault', 'trick', 'secret'] });
  await target.open('#home');

  // every game link leads to a game that exists
  const links = await page.locator('.links a').evaluateAll((a) => a.map((x) => x.getAttribute('href')!.slice(1)));
  expect(links).toEqual(ISLANDS.flatMap((i) => GAMES[i].map((g) => `${i}-${g}`)));
  for (const link of links) {
    const [island, game] = link.split(/-(.*)/) as [(typeof ISLANDS)[number], string];
    const root = await target.openGame(island, game);
    await expect(root.locator(`#${game}`)).toBeAttached();
  }

  // win Tuk's last game, then make the certificate
  await target.open('#home');
  await page.locator('.links a[href="#tuk-switches"]').click();
  const root = target.island('tuk');
  for (let i = 0; i < 6; i++) await root.locator('#sw button').nth(i).click();
  await expect(page.locator('#cd')).toBeVisible({ timeout: 15_000 });
  await page.locator('#nm').fill('Ari');
  await expect(page.locator('#cp')).toBeEnabled({ timeout: 15_000 });
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#cp').click()]);
  expect(fs.readFileSync((await download.path())!).subarray(0, 4).toString()).toBe('%PDF');
  expect(errors).toEqual([]);
});
