import { defineConfig } from '@playwright/test';

// TARGET=legacy (default) tests the original site in legacy/site.
// TARGET=web, or "pnpm golden:web", tests the Next.js static export in out/ (from Phase 3).
// The script name check avoids "TARGET=web cmd", which Windows shells don't understand.
const target = process.env.TARGET === 'web' || process.env.npm_lifecycle_event === 'golden:web' ? 'web' : 'legacy';
process.env.TARGET = target; // test workers read it in support/fixtures.ts
const port = target === 'web' ? 4174 : 4173;
const folder = target === 'web' ? 'out' : 'legacy/site';

export default defineConfig({
  testDir: 'tests/e2e',
  // One golden file per name, shared by both targets: that is how parity is checked.
  snapshotDir: 'tests/golden',
  snapshotPathTemplate: '{snapshotDir}/{testFileName}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://127.0.0.1:${port}/`,
    browserName: 'chromium',
    viewport: { width: 1280, height: 900 },
    locale: 'en-GB',
    timezoneId: 'UTC',
    colorScheme: 'light',
    reducedMotion: 'reduce',
    acceptDownloads: true,
    trace: 'retain-on-failure',
  },
  projects: [
    // content.json is recorded first, because the play-throughs read their answers from it
    { name: 'content', testMatch: /content\.spec\.ts/ },
    { name: 'golden', testIgnore: /content\.spec\.ts/, dependencies: ['content'] },
  ],
  webServer: {
    command: `node tests/support/static-server.mjs ${folder} ${port}`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: !process.env.CI,
  },
});
