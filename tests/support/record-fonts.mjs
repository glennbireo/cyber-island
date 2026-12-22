// Records the Google Fonts the legacy site uses into a HAR file, so the golden
// tests replay them offline and screenshots never depend on the network.
// Run once (needs internet): pnpm golden:fonts
// Phase 2 can take the .woff2 files from tests/fixtures/fonts/ to self-host the exact same fonts.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const HAR = 'tests/fixtures/fonts/fonts.har';
const PORT = 4179;
fs.rmSync('tests/fixtures/fonts', { recursive: true, force: true });
fs.mkdirSync('tests/fixtures/fonts', { recursive: true });

const server = spawn(process.execPath, ['tests/support/static-server.mjs', 'legacy/site', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 500));

const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  await context.routeFromHAR(HAR, { url: /fonts\.(googleapis|gstatic)\.com/, update: true, updateContent: 'attach', updateMode: 'minimal' });
  const page = await context.newPage();
  for (const p of ['index.html', 'tuk.html', 'koki.html', 'lulu.html']) {
    await page.goto(`http://127.0.0.1:${PORT}/${p}`, { waitUntil: 'networkidle' });
    // load every face and every unicode-range subset, not only the ones this text needs
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.fonts].map((f) => f.load().catch(() => null)));
    });
    await page.waitForLoadState('networkidle');
    console.log(`${p}: ${await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length)} font faces loaded`);
  }
  await context.close(); // writes the HAR
} finally {
  await browser.close();
  server.kill();
}
const files = fs.readdirSync('tests/fixtures/fonts');
console.log(`Saved ${HAR} and ${files.length - 1} files`);
