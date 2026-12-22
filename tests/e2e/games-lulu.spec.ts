import { test, expect, Transcript, card, content, FIXED_DATE } from './support/fixtures';
import { button, quiz } from './support/play';

// Lulu's five games, played through and recorded step by step.

test.describe('Footprint trail', () => {
  // T: ideas [post, what it gives away (0 if nothing), explanation]
  for (const [name, wrongCount, playAgain] of [
    ['trail-perfect', 0, true],
    ['trail-threshold-win', 1, false], // 6 of 7 wins
    ['trail-threshold-lose', 2, false], // 5 of 7 does not
  ] as const) {
    test(name, async ({ target }) => {
      const T: any[] = content().lulu.T;
      const root = await target.openGame('lulu', 'trail');
      const t = new Transcript(target, 'lulu', card(root, 'trail'));
      await t.snap('start');
      await quiz(t, {
        items: T,
        right: (x) => (x[1] ? 'Keep it private' : 'Post it'),
        wrong: (x) => (x[1] ? 'Post it' : 'Keep it private'),
        answers: root.locator('#tbtn'),
        next: 'Next idea',
        wrongCount,
        playAgain,
      });
      expect(await target.badges('lulu')).toEqual(wrongCount <= 1 ? ['trail'] : []);
      expect(t.text()).toMatchSnapshot(`${name}.txt`);
    });
  }
});

test.describe('Rumour stopper', () => {
  // With the fixed random number, the rumour starts at person 4 (index 3, top row).
  test('rumour-win', async ({ target }) => {
    const root = await target.openGame('lulu', 'rumour');
    const t = new Transcript(target, 'lulu', card(root, 'rumour'));
    const town = root.locator('#town button');
    await t.snap('start');
    await t.click('tap person 4, who believes it', town.nth(3));
    await t.click('give person 3 the facts', town.nth(2));
    await t.click('give person 9 the facts (the rumour spreads)', town.nth(8));
    await t.click('tap person 9 again', town.nth(8));
    await t.click('give person 10 the facts (rumour stopped)', town.nth(9));
    await t.click('tap person 1 after the end', town.nth(0));
    expect(await target.badges('lulu')).toEqual(['rumour']);
    await t.click('"New rumour"', root.locator('#rnew'));
    expect(t.text()).toMatchSnapshot('rumour-win.txt');
  });

  test('rumour-lose', async ({ target }) => {
    const root = await target.openGame('lulu', 'rumour');
    const t = new Transcript(target, 'lulu', card(root, 'rumour'));
    const town = root.locator('#town button');
    await t.snap('start');
    // hand out facts far from the rumour, from the last person backwards
    for (let i = 19; i >= 0; i--) {
      if (/stopped/i.test((await root.locator('#rsay').textContent()) ?? '')) break;
      if (!/has not heard/.test((await town.nth(i).getAttribute('aria-label')) ?? '')) continue;
      await t.click(`give person ${i + 1} the facts`, town.nth(i));
    }
    expect(await root.locator('#rsay').textContent()).toContain('It stopped, but');
    expect(await target.badges('lulu')).toEqual([]);
    expect(t.text()).toMatchSnapshot('rumour-lose.txt');
  });
});

test.describe('Trust circles', () => {
  // C: cards [thing, biggest safe circle (0 family, 1 real-life friends, 2 anyone online), explanation]
  for (const [name, wrongCount, playAgain] of [
    ['circles-perfect', 0, true],
    ['circles-threshold-win', 2, false], // 5 of 7 wins
    ['circles-threshold-lose', 3, false], // 4 of 7 does not
  ] as const) {
    test(name, async ({ target }) => {
      const { C, CN } = content().lulu as { C: any[]; CN: string[] };
      const root = await target.openGame('lulu', 'circles');
      const t = new Transcript(target, 'lulu', card(root, 'circles'));
      await t.snap('start');
      await quiz(t, {
        items: C,
        right: (c) => CN[c[1]],
        wrong: (c) => (c[1] === 2 ? CN[0] : CN[2]), // too careful and too far both count as wrong
        answers: root.locator('#cbtn'),
        next: 'Next card',
        wrongCount,
        playAgain,
      });
      expect(await target.badges('lulu')).toEqual(wrongCount <= 2 ? ['circles'] : []);
      expect(t.text()).toMatchSnapshot(`${name}.txt`);
    });
  }
});

test.describe('Balance the day', () => {
  // A: activities [name, colour]; the day has six parts
  const plan = async (t: Transcript, acts: any, names: string[]) => {
    for (const n of names) await t.click(`pick "${n}"`, button(acts, n));
  };

  test('balance-win', async ({ target }) => {
    const A: any[] = content().lulu.A;
    const root = await target.openGame('lulu', 'balance');
    const t = new Transcript(target, 'lulu', card(root, 'balance'));
    const acts = root.locator('#acts');
    await t.snap('start');
    await plan(t, acts, A.map((a) => a[0])); // one of each, gaming first
    await t.click('"Check my day"', button(root.locator('#bbtn'), 'Check my day'));
    expect(await target.badges('lulu')).toEqual(['balance']);
    await t.click('"Plan another day"', button(root.locator('#bbtn'), 'Plan another day'));
    expect(t.text()).toMatchSnapshot('balance-win.txt');
  });

  test('balance-fix', async ({ target }) => {
    const A: any[] = content().lulu.A;
    const root = await target.openGame('lulu', 'balance');
    const t = new Transcript(target, 'lulu', card(root, 'balance'));
    const acts = root.locator('#acts');
    const btns = root.locator('#bbtn');
    await t.snap('start');
    await plan(t, acts, Array(6).fill(A[0][0])); // all gaming
    await t.click('"Check my day"', button(btns, 'Check my day'));
    for (let i = 0; i < 6; i++) await t.click('"Undo"', button(btns, 'Undo'));
    // every kind of thing, but gaming right before bed
    await plan(t, acts, [...A.slice(1).map((a) => a[0]), A[0][0]]);
    await t.click('"Check my day"', button(btns, 'Check my day'));
    expect(await target.badges('lulu')).toEqual([]);
    await t.click('"Undo"', button(btns, 'Undo'));
    await plan(t, acts, [A[5][0]]);
    await t.click('"Check my day"', button(btns, 'Check my day'));
    expect(await target.badges('lulu')).toEqual(['balance']);
    expect(t.text()).toMatchSnapshot('balance-fix.txt');
  });
});

test.describe('Bug squad', () => {
  // A fake clock runs the timed game step by step: 15 bugs and 6 helpers, one every
  // 1500 ms (slow) or 850 ms (fast), each staying for 1.7 times that.
  for (const [name, speed, ms, tapHelpers, tapBugs, wins] of [
    ['bugs-fast-win', 'Start fast', 850, false, true, true],
    ['bugs-slow-win', 'Start slow', 1500, false, true, true],
    ['bugs-helpers', 'Start fast', 850, true, true, false],
    ['bugs-none', 'Start slow', 1500, false, false, false],
  ] as const) {
    test(name, async ({ page, target }) => {
      await page.clock.install({ time: FIXED_DATE });
      const root = await target.openGame('lulu', 'bugs');
      await page.clock.pauseAt(new Date(FIXED_DATE.getTime() + 60_000));
      const t = new Transcript(target, 'lulu', card(root, 'bugs'));
      const screen = root.locator('#screen');
      await t.snap('start');
      await t.click(`"${speed}"`, button(root.locator('.row'), speed));
      for (let step = 1; step <= 21; step++) {
        if (tapBugs) for (const b of await screen.getByRole('button', { name: 'Bug', exact: true }).all()) await t.click(`step ${step}: squash a bug`, b);
        if (tapHelpers) for (const b of await screen.getByRole('button', { name: 'Helper', exact: true }).all()) await t.click(`step ${step}: tap a helper`, b);
        await page.clock.runFor(ms);
        await t.snap(`step ${step}: ${ms} ms later`);
      }
      await page.clock.runFor(Math.ceil(ms * 1.7));
      await t.snap('the end');
      expect(await target.badges('lulu')).toEqual(wins ? ['bugs'] : []);
      expect(t.text()).toMatchSnapshot(`${name}.txt`);
    });
  }
});
