import { test, expect, Transcript, card, content } from './support/fixtures';
import { button, quiz } from './support/play';

// Koki's five games, played through and recorded step by step.

test.describe('Real or fake?', () => {
  // Fk: posts [headline, real (1/0), picture, three check answers, explanation]
  for (const [name, wrongCount, playAgain] of [
    ['fake-perfect', 0, true],
    ['fake-threshold-win', 1, false], // 4 of 5 wins
    ['fake-threshold-lose', 2, false], // 3 of 5 does not
  ] as const) {
    test(name, async ({ target }) => {
      const Fk: any[] = content().koki.Fk;
      const root = await target.openGame('koki', 'fake');
      const t = new Transcript(target, 'koki', card(root, 'fake'));
      const checks = root.locator('#checks button');
      await t.snap('start (answers disabled until two checks)');
      await expect(button(root.locator('#fbtn'), "It's real")).toBeDisabled();
      await quiz(t, {
        items: Fk,
        right: (p) => (p[1] ? "It's real" : "It's fake"),
        wrong: (p) => (p[1] ? "It's fake" : "It's real"),
        answers: root.locator('#fbtn'),
        next: 'Next post',
        wrongCount,
        playAgain,
        before: async (i) => {
          await t.click(`post ${i + 1}: check "Who posted it?"`, checks.nth(0));
          await t.click(`post ${i + 1}: check "Do others say so?"`, checks.nth(1));
        },
      });
      expect(await target.badges('koki')).toEqual(wrongCount <= 1 ? ['fake'] : []);
      expect(t.text()).toMatchSnapshot(`${name}.txt`);
    });
  }
});

test('photo detective', async ({ target }) => {
  // S: clues {key: [label, explanation, box]}; dog and sun are safe
  const S: Record<string, any[]> = content().koki.S;
  const root = await target.openGame('koki', 'photo');
  const t = new Transcript(target, 'koki', card(root, 'photo'));
  const spot = (k: string) => root.locator(`#snap [data-k="${k}"]`);
  await t.snap('start');
  await t.click('tap the dog (safe)', spot('dog'));
  await t.click('tap the sun (safe)', spot('sun'));
  const keys = Object.keys(S);
  for (const [i, k] of keys.entries()) {
    if (i === 1) {
      // keyboard: Enter on a focused clue works like a tap
      await spot(k).focus();
      await spot(k).press('Enter');
      await t.snap(`press Enter on "${S[k][0]}"`);
    } else {
      await t.click(`tap "${S[k][0]}"`, spot(k));
    }
    // focus goes back to the clue that was found
    await expect(root.locator(':focus')).toHaveAttribute('data-k', k);
  }
  await t.click(`tap "${S[keys[0]][0]}" again`, spot(keys[0]));
  expect(await target.badges('koki')).toEqual(['photo']);
  await t.click('"Play again"', button(root.locator('#pbtn'), 'Play again'));
  expect(t.text()).toMatchSnapshot('photo.txt');
});

test('kindness crew', async ({ target }) => {
  // K: pairs of [what people say] and [options: text, right (1/0), reply]
  const K: any[] = content().koki.K;
  const root = await target.openGame('koki', 'kind');
  const t = new Transcript(target, 'koki', card(root, 'kind'));
  const btns = root.locator('#kbtn');
  await t.snap('start');
  for (let ki = 0; ki < 4; ki++) {
    const options: any[] = K[ki * 2 + 1];
    const wrong = options.find((o) => !o[1]);
    const right = options.find((o) => o[1]);
    await t.click(`part ${ki + 1}: wrong "${wrong[0]}"`, button(btns, wrong[0]));
    await t.click('"Choose again"', button(btns, 'Choose again'));
    await t.click(`part ${ki + 1}: right "${right[0]}"`, button(btns, right[0]));
    if (ki < 3) await t.click('"What happens next?"', button(btns, 'What happens next?'));
  }
  expect(await target.badges('koki')).toEqual(['kind']);
  await t.click('"Play again"', button(btns, 'Play again'));
  expect(t.text()).toMatchSnapshot('kind.txt');
});

test.describe('Phish pond', () => {
  // O: fish [message, scam (1/0), explanation]
  for (const [name, wrongCount, playAgain] of [
    ['pond-perfect', 0, true],
    ['pond-threshold-win', 2, false], // 5 of 7 wins
    ['pond-threshold-lose', 3, false], // 4 of 7 does not
  ] as const) {
    test(name, async ({ target }) => {
      const O: any[] = content().koki.O;
      const root = await target.openGame('koki', 'pond');
      const t = new Transcript(target, 'koki', card(root, 'pond'));
      await t.snap('start');
      await quiz(t, {
        items: O,
        right: (o) => (o[1] ? 'Hook it, scam!' : 'Let it swim'),
        wrong: (o) => (o[1] ? 'Let it swim' : 'Hook it, scam!'),
        answers: root.locator('#obtn'),
        next: 'Next fish',
        wrongCount,
        playAgain,
      });
      expect(await target.badges('koki')).toEqual(wrongCount <= 2 ? ['pond'] : []);
      expect(t.text()).toMatchSnapshot(`${name}.txt`);
    });
  }
});

test('app gatekeeper', async ({ target }) => {
  // A: apps [name, permissions: [what it wants, allow (1/0), reason]]
  const A: any[] = content().koki.A;
  const root = await target.openGame('koki', 'apps');
  const t = new Transcript(target, 'koki', card(root, 'apps'));
  const sw = root.locator('#asks button');
  const btns = root.locator('#abtn');
  await t.snap('start');
  for (const [ai, [, perms]] of A.entries()) {
    await t.click(`app ${ai + 1}: check with everything blocked`, button(btns, 'Check my choices'));
    for (const [j, p] of (perms as any[]).entries()) {
      if (!p[1]) continue;
      await t.click(`app ${ai + 1}: allow "${p[0]}"`, sw.nth(j));
      // focus stays on the switch that was flipped
      await expect(root.locator(':focus')).toHaveAttribute('role', 'switch');
      await expect(root.locator(':focus')).toContainText(p[0]);
    }
    await t.click(`app ${ai + 1}: check`, button(btns, 'Check my choices'));
    if (ai < A.length - 1) await t.click('"Next app"', button(btns, 'Next app'));
  }
  expect(await target.badges('koki')).toEqual(['apps']);
  await t.click('"Play again"', button(btns, 'Play again'));
  expect(t.text()).toMatchSnapshot('apps.txt');
});
