import fs from 'node:fs';
import { test, expect, GAMES, FIXED_DATE, type Island } from './support/fixtures';

// The four certificates: preview without a name, with the name "Ari", and the PDF.
// The JPEG and PDF goldens also feed the Phase 2 unit test of the PDF wrapper.

const LABEL: Record<string, string> = { tuk: 'Tuk', koki: 'Koki', lulu: 'Lulu', all: 'Cyber Hero' };
const jpeg = async (src: string | null) => Buffer.from(src!.split(',')[1], 'base64');

for (const k of ['tuk', 'koki', 'lulu', 'all'] as const) {
  test(`certificate ${k}`, async ({ page, target }) => {
    await page.clock.setFixedTime(FIXED_DATE);
    const islands: Island[] = k === 'all' ? ['tuk', 'koki', 'lulu'] : [k];
    await target.presetBadges(Object.fromEntries(islands.map((i) => [i, GAMES[i]])));
    await target.open('#home');
    await page.locator(`#certs [data-c="${k}"]`).click();

    const dialog = page.locator('#cd');
    const img = page.locator('#ci');
    const save = page.locator('#cp');
    await expect(dialog).toBeVisible();
    await expect(img).toHaveAttribute('src', /^data:image\/jpeg/);
    await expect(img).toHaveAttribute('alt', 'Preview of your certificate without a name');
    await expect(save).toBeDisabled();
    await expect(page.locator('#nm')).toBeFocused();
    expect(await dialog.ariaSnapshot()).toMatchSnapshot(`${k}-dialog.txt`);
    expect(await jpeg(await img.getAttribute('src'))).toMatchSnapshot(`${k}-no-name.jpg`);

    // spaces are trimmed and collapsed before drawing
    await page.locator('#nm').fill('  Ari  ');
    await expect(img).toHaveAttribute('alt', 'Certificate for Ari');
    await expect(save).toBeEnabled();
    expect(await jpeg(await img.getAttribute('src'))).toMatchSnapshot(`${k}-ari.jpg`);
    await expect(dialog).toHaveScreenshot(`${k}-dialog-ari.png`);

    const [download] = await Promise.all([page.waitForEvent('download'), save.click()]);
    expect(download.suggestedFilename()).toBe(`Cyber Islands certificate - ${LABEL[k]}.pdf`);
    const pdf = fs.readFileSync((await download.path())!);
    expect(pdf.subarray(0, 8).toString()).toBe('%PDF-1.4');
    expect(pdf).toMatchSnapshot(`${k}-ari.pdf`);
    await expect(page.locator('#cs')).toHaveText('Your PDF is in your downloads. Open it to print.');

    await page.locator('#cx').click();
    await expect(dialog).toBeHidden();
    // the name is never stored
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie);
    expect(stored).not.toContain('Ari');
  });
}

test('certificate name rules', async ({ page, target }) => {
  await target.presetBadges({ tuk: GAMES.tuk });
  await target.open('#home');
  await page.locator('#certs [data-c="tuk"]').click();
  const nm = page.locator('#nm');
  await expect(nm).toHaveAttribute('maxlength', '28');
  await nm.fill('  Ari   Kopi  ');
  await expect(page.locator('#ci')).toHaveAttribute('alt', 'Certificate for Ari Kopi');
  await nm.pressSequentially('x'.repeat(40));
  expect((await nm.inputValue()).length).toBe(28);
  await nm.fill('');
  await expect(page.locator('#ci')).toHaveAttribute('alt', 'Preview of your certificate without a name');
  await expect(page.locator('#cp')).toBeDisabled();
});
