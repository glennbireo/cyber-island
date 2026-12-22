import { test, expect, TARGET } from './support/fixtures';

/**
 * Records every piece of game data from the legacy pages into content.json.
 * That file is the source of truth for src/content (Phase 2 deep-equals against it)
 * and gives the play-through tests their answer keys.
 *
 * The data lives in block-scoped constants inside each page's script, so we add one
 * line at the end of that block as the page is served. The files on disk are not touched.
 */
const VARS: Record<string, string[]> = {
  index: ['I', 'L'],
  tuk: ['G', 'M', 'N', 'V', 'T', 'Z', 'F'],
  koki: ['G', 'Fk', 'S', 'safe', 'K', 'O', 'hues', 'A'],
  lulu: ['G', 'T', 'foot', 'R', 'Q', 'C', 'CN', 'A', 'H', 'help', 'BF'],
};

test('content snapshot from the legacy pages', async ({ page }) => {
  test.skip(TARGET !== 'legacy', 'content is recorded from the legacy site only');
  const all: Record<string, unknown> = {};
  for (const [name, vars] of Object.entries(VARS)) {
    await page.route(`**/${name}.html`, async (route) => {
      const body = (await (await route.fetch()).text()).replace(
        /\}<\/script>(\s*<\/body>)/,
        `;window.__golden={${vars.join(',')}}}</script>$1`,
      );
      expect(body, `export line added to ${name}.html`).toContain('window.__golden=');
      await route.fulfill({ body, contentType: 'text/html; charset=utf-8' });
    });
    await page.goto(`/${name}.html`);
    all[name] = await page.evaluate(() => (window as any).__golden);
    await page.unrouteAll();
  }
  expect(JSON.stringify(all, null, 2) + '\n').toMatchSnapshot('content.json');
});
