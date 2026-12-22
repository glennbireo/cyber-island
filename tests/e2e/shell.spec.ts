import { test, expect, GAMES, ISLANDS, KEYS, card, type Island } from './support/fixtures';

// How the shell behaves around the games: routes, badges, certificates, clearing.

const all = Object.fromEntries(ISLANDS.map((i) => [i, GAMES[i]])) as Record<Island, string[]>;
const nav = (page: import('@playwright/test').Page, name: string) => page.getByRole('link', { name, exact: true });

test.describe('routes', () => {
  test('home, islands and grown-ups by hash', async ({ page, target }) => {
    await target.open('#home');
    await expect(page.getByRole('heading', { level: 1, name: 'Explore the islands. Become a cyber hero.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Cyber Islands home' })).toHaveAttribute('aria-current', 'page');

    for (const [island, label] of [['tuk', 'Tuk'], ['koki', 'Koki'], ['lulu', 'Lulu']] as const) {
      await target.open(`#${island}`);
      await expect(target.island(island).locator('#top')).toBeVisible();
      await expect(nav(page, label)).toHaveAttribute('aria-current', 'page');
      await expect(page.getByRole('heading', { level: 1, name: 'Explore the islands. Become a cyber hero.' })).toBeHidden();
    }

    await target.open('#grown-ups');
    await expect(page.getByRole('heading', { level: 1, name: 'For teachers and parents' })).toBeVisible();
    await expect(nav(page, 'Grown-ups')).toHaveAttribute('aria-current', 'page');

    await target.open('#no-such-page');
    await expect(page.getByRole('heading', { level: 1, name: 'Explore the islands. Become a cyber hero.' })).toBeVisible();
  });

  test('a game link scrolls to that game', async ({ target }) => {
    for (const island of ISLANDS) {
      for (const game of GAMES[island]) {
        const root = await target.openGame(island, game);
        await expect(root.locator(`#${game}`), `${island}-${game}`).toBeInViewport();
      }
    }
  });

  test('the same game link again scrolls to it again', async ({ page, target }) => {
    await target.open('#home');
    await page.locator('.links a[href="#tuk-vault"]').click();
    const root = target.island('tuk');
    await expect(root.locator('#vault')).toBeInViewport();
    await root.locator('html').evaluate(() => window.scrollTo(0, 0));
    await expect(root.locator('#vault')).not.toBeInViewport();
    await nav(page, 'Cyber Islands home').click();
    await page.locator('.links a[href="#tuk-vault"]').click();
    await expect(root.locator('#vault')).toBeInViewport();
  });
});

test.describe('badges', () => {
  test('home shows progress, island links and locked certificates', async ({ page, target }) => {
    await target.open('#home');
    expect(await page.locator('#home').ariaSnapshot()).toMatchSnapshot('home-no-badges.txt');
    await expect(page.locator('#certs button')).toHaveText(['Locked', 'Locked', 'Locked', 'Locked']);
    for (const b of await page.locator('#certs button').all()) await expect(b).toBeDisabled();
  });

  test('home with some badges', async ({ page, target }) => {
    await target.presetBadges({ tuk: GAMES.tuk, koki: ['fake', 'pond'], lulu: ['bugs'] });
    await target.open('#home');
    expect(await page.locator('#home').ariaSnapshot()).toMatchSnapshot('home-some-badges.txt');
    await expect(page.locator('.links a.done')).toHaveCount(9);
    await expect(page.locator('#certs [data-c="tuk"]')).toBeEnabled();
    await expect(page.locator('#certs [data-c="all"]')).toBeDisabled();
  });

  test('home with all badges', async ({ page, target }) => {
    await target.presetBadges(all);
    await target.open('#home');
    await expect(page.locator('#count')).toHaveText('You won all 16 games. Amazing! You can now get your Cyber Hero certificate too.');
    expect(await page.locator('#award').ariaSnapshot()).toMatchSnapshot('award-all-badges.txt');
  });

  test('unknown ids and broken data are ignored', async ({ page, target }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem('golden-preset')) return;
      sessionStorage.setItem('golden-preset', '1');
      localStorage.setItem('tuk-shields', JSON.stringify(['chat', 'not-a-game', 'vault']));
      localStorage.setItem('koki-feathers', '{broken json');
      localStorage.setItem('lulu-leaves', JSON.stringify(['chat']));
    });
    await target.open('#home');
    await expect(page.locator('#count')).toHaveText(
      'You have won 2 of 16 games. Finish an island to unlock its certificate. Finish all three to become a Cyber Hero.',
    );
    const root = await target.openGame('tuk');
    await expect(root.locator('#got')).toHaveAttribute('aria-label', '2 of 6 shields');
  });

  test('island header and certificate band follow the badges', async ({ target }) => {
    await target.presetBadges({ tuk: ['chat'], koki: GAMES.koki, lulu: ['trail', 'rumour', 'circles', 'balance'] });
    for (const island of ISLANDS) {
      const root = await target.openGame(island);
      const header = await root.locator('header').first().ariaSnapshot();
      const band = await root.locator('#certificate').ariaSnapshot();
      expect(`${header}\n${band}\n`).toMatchSnapshot(`island-progress-${island}.txt`);
    }
  });

  test('half-played games survive moving between islands', async ({ page, target }) => {
    const root = await target.openGame('tuk', 'chat');
    await root.locator('#cbtn').getByRole('button', { name: 'Fine to answer' }).click();
    const before = await card(root, 'chat').ariaSnapshot();
    await nav(page, 'Koki').click();
    await expect(target.island('koki').locator('#top')).toBeVisible();
    await nav(page, 'Tuk').click();
    expect(await card(target.island('tuk'), 'chat').ariaSnapshot()).toBe(before);
  });

  test('"Clear all badges" on the grown-ups page', async ({ page, target }) => {
    await target.presetBadges(all);
    const root = await target.openGame('tuk', 'chat');
    await root.locator('#cbtn').getByRole('button', { name: 'Fine to answer' }).click();
    await target.open('#grown-ups');
    await page.getByRole('button', { name: 'Clear all badges' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'All badges cleared.' })).toBeVisible();
    for (const k of Object.values(KEYS)) expect(await page.evaluate((k) => localStorage.getItem(k), k)).toBeNull();
    await nav(page, 'Cyber Islands home').click();
    await expect(page.locator('#count')).toHaveText(
      'You have won 0 of 16 games. Finish an island to unlock its certificate. Finish all three to become a Cyber Hero.',
    );
    // the game that was part-way through starts again
    const again = await target.openGame('tuk', 'chat');
    await expect(again.locator('#csay')).toHaveText('Chat patrol is on! Read the message, then choose.');
    await expect(again.locator('#got')).toHaveAttribute('aria-label', '0 of 6 shields');
  });

  test('"Clear my shields" in the Tuk footer', async ({ page, target }) => {
    await target.presetBadges({ tuk: GAMES.tuk, koki: ['fake'] });
    const root = await target.openGame('tuk');
    await root.getByRole('button', { name: 'Clear my shields' }).click();
    await expect(root.locator('#got')).toHaveAttribute('aria-label', '0 of 6 shields');
    expect(await target.badges('tuk')).toEqual([]);
    expect(await target.badges('koki')).toEqual(['fake']);
    await nav(page, 'Cyber Islands home').click();
    await expect(page.locator('#count')).toContainText('You have won 1 of 16 games.');
  });

  test('sound toggle', async ({ target }) => {
    const root = await target.openGame('tuk');
    const snd = root.locator('#snd');
    await expect(snd).toHaveText('Sound off');
    await expect(snd).toHaveAttribute('aria-pressed', 'false');
    await snd.click();
    await expect(snd).toHaveText('Sound on');
    await expect(snd).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('certificate dialog flows', () => {
  const finishTuk = async (target: import('./support/fixtures').Target) => {
    await target.presetBadges({ tuk: GAMES.tuk.filter((g) => g !== 'switches') });
    const root = await target.openGame('tuk', 'switches');
    for (let i = 0; i < 6; i++) await root.locator('#sw button').nth(i).click();
  };

  test('finishing an island opens its certificate after 2.6 s', async ({ page, target }) => {
    await finishTuk(target);
    const started = Date.now();
    await page.waitForTimeout(1500);
    await expect(page.locator('#cd')).toBeHidden();
    await expect(page.locator('#cd')).toBeVisible({ timeout: 5000 });
    expect(Date.now() - started).toBeGreaterThanOrEqual(2400);
    await expect(page.locator('#ct')).toHaveText("You finished Tuk's gaming reef!");
  });

  test('…but not if the child has left the island', async ({ page, target }) => {
    await finishTuk(target);
    await nav(page, 'Cyber Islands home').click();
    await page.waitForTimeout(3500);
    await expect(page.locator('#cd')).toBeHidden();
  });

  test('the island page button asks the shell for the certificate', async ({ page, target }) => {
    await target.presetBadges({ koki: GAMES.koki });
    const root = await target.openGame('koki');
    await root.locator('#certbtn').click();
    await expect(page.locator('#ct')).toHaveText("You finished Koki's lookout!");
  });

  test('closing an island certificate with all 16 won opens Cyber Hero, once', async ({ page, target }) => {
    await target.presetBadges(all);
    await target.open('#home');
    await page.locator('#certs [data-c="tuk"]').click();
    await expect(page.locator('#ct')).toHaveText("You finished Tuk's gaming reef!");
    await page.locator('#cx').click();
    await expect(page.locator('#ct')).toHaveText('You are a Cyber Hero!');
    await expect(page.locator('#cd')).toBeVisible();
    await page.locator('#cx').click();
    await expect(page.locator('#cd')).toBeHidden();
    await page.locator('#certs [data-c="koki"]').click();
    await page.locator('#cx').click();
    await page.waitForTimeout(300);
    await expect(page.locator('#cd')).toBeHidden();
  });

  test('Escape closes the dialog', async ({ page, target }) => {
    await target.presetBadges({ lulu: GAMES.lulu });
    await target.open('#home');
    await page.locator('#certs [data-c="lulu"]').click();
    await expect(page.locator('#cd')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#cd')).toBeHidden();
  });
});

test.describe('page text', () => {
  test('grown-ups page', async ({ page, target }) => {
    await target.open('#grown-ups');
    expect(await page.locator('#adults').ariaSnapshot()).toMatchSnapshot('grown-ups.txt');
  });

  test('shell header', async ({ page, target }) => {
    await target.open('#home');
    expect(await page.getByRole('banner').ariaSnapshot()).toMatchSnapshot('shell-header.txt');
  });

  for (const island of ISLANDS) {
    test(`${island} page`, async ({ page, target }) => {
      await target.openIslandPage(island);
      const parts = [await page.locator('main').ariaSnapshot()];
      if (await page.locator('footer').count()) parts.push(await page.locator('footer').ariaSnapshot());
      expect(parts.join('\n') + '\n').toMatchSnapshot(`${island}-page.txt`);
    });
  }
});
