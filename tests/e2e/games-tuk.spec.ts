import { test, expect, Transcript, card, content } from './support/fixtures';
import { button, quiz } from './support/play';

// Tuk's six games, played through and recorded step by step.
// Each recording is compared with tests/golden/games-tuk.spec.ts/<name>.txt

test.describe('Chat patrol', () => {
  // M: [player, message, fine to answer (1/0), explanation]
  for (const [name, wrongCount, playAgain] of [
    ['chat-perfect', 0, true],
    ['chat-threshold-win', 2, false], // 6 of 8 wins
    ['chat-threshold-lose', 3, false], // 5 of 8 does not
    ['chat-all-wrong', 8, true],
  ] as const) {
    test(name, async ({ target }) => {
      const M: any[] = content().tuk.M;
      const root = await target.openGame('tuk', 'chat');
      const t = new Transcript(target, 'tuk', card(root, 'chat'));
      await t.snap('start');
      await quiz(t, {
        items: M,
        right: (m) => (m[2] ? 'Fine to answer' : 'Stop and tell'),
        wrong: (m) => (m[2] ? 'Stop and tell' : 'Fine to answer'),
        answers: root.locator('#cbtn'),
        next: 'Next message',
        wrongCount,
        playAgain,
      });
      expect(await target.badges('tuk')).toEqual(wrongCount <= 2 ? ['chat'] : []);
      expect(t.text()).toMatchSnapshot(`${name}.txt`);
    });
  }
});

test('names', async ({ target }) => {
  // N: names made of parts [word, what it gives away (if anything), safe swap]
  const N: any[][][] = content().tuk.N;
  const root = await target.openGame('tuk', 'names');
  const t = new Transcript(target, 'tuk', card(root, 'names'));
  const parts = root.locator('#parts');
  await t.snap('start');
  for (const [n, name] of N.entries()) {
    const safe = name.find((p) => !p[1]); // name 3 has no safe part
    if (safe) await t.click(`name ${n + 1}: tap safe part "${safe[0]}"`, button(parts, safe[0]));
    for (const p of name.filter((p) => p[1])) await t.click(`name ${n + 1}: tap leak "${p[0]}"`, button(parts, p[0]));
    // tapping a part that was already swapped does nothing
    const fixed = name.find((p) => p[1])!;
    await t.click(`name ${n + 1}: tap swapped part "${fixed[2]}" again`, button(parts, fixed[2]));
    if (n < N.length - 1) await t.click('"Next name"', button(root.locator('#nbtn'), 'Next name'));
  }
  expect(await target.badges('tuk')).toEqual(['names']);
  await t.click('"Play again"', button(root.locator('#nbtn'), 'Play again'));
  expect(t.text()).toMatchSnapshot('names.txt');
});

test('vault', async ({ target }) => {
  // V: blocks [word, why it is weak (if it is)]
  const V: any[] = content().tuk.V;
  const strong = V.filter((v) => !v[1]).map((v) => v[0]);
  const weak = V.filter((v) => v[1]).map((v) => v[0]);
  const root = await target.openGame('tuk', 'vault');
  const t = new Transcript(target, 'tuk', card(root, 'vault'));
  const btns = root.locator('#vbtn');
  await t.snap('start');
  await t.click(`pick "${strong[0]}"`, button(btns, strong[0]));
  await t.click('"Undo"', button(btns, 'Undo'));
  // a weak wall breaks
  for (const w of [weak[0], strong[0], strong[1], strong[2]]) await t.click(`pick "${w}"`, button(btns, w));
  await t.click('"Send in the Guess-o-bot"', button(btns, 'Send in the Guess-o-bot'));
  expect(await target.badges('tuk')).toEqual([]);
  await t.click('"Fix my wall"', button(btns, 'Fix my wall'));
  await t.click(`pick "${strong[3]}"`, button(btns, strong[3]));
  await t.click('"Send in the Guess-o-bot"', button(btns, 'Send in the Guess-o-bot'));
  expect(await target.badges('tuk')).toEqual(['vault']);
  await t.click('"Build another"', button(btns, 'Build another'));
  expect(t.text()).toMatchSnapshot('vault.txt');
});

test('trick', async ({ target }) => {
  // T: advert parts [text, style, why it is a clue (0 for the gem picture)]
  const T: any[] = content().tuk.T;
  const root = await target.openGame('tuk', 'trick');
  const t = new Transcript(target, 'tuk', card(root, 'trick'));
  const ad = root.locator('#ad button');
  await t.snap('start');
  const order = [T.findIndex((x) => !x[2]), ...T.map((_, i) => i).filter((i) => T[i][2])];
  for (const i of order) await t.click(`tap "${T[i][2] ? T[i][0] : 'gem picture'}"`, ad.nth(i));
  await t.click('tap the first clue again', ad.nth(order[1]));
  expect(await target.badges('tuk')).toEqual(['trick']);
  await t.click('"Play again"', button(root.locator('#tbtn'), 'Play again'));
  expect(t.text()).toMatchSnapshot('trick.txt');
});

test('switches', async ({ target }) => {
  const root = await target.openGame('tuk', 'switches');
  const t = new Transcript(target, 'tuk', card(root, 'switches'));
  const sw = root.locator('#sw button');
  await t.snap('start');
  await t.click('switch 1 on', sw.nth(0));
  await t.click('switch 1 off again', sw.nth(0));
  await t.click('"Start again"', root.locator('#sreset'));
  for (let i = 0; i < 6; i++) await t.click(`switch ${i + 1} on`, sw.nth(i));
  expect(await target.badges('tuk')).toEqual(['switches']);
  await expect(sw.nth(5)).toHaveAttribute('role', 'switch');
  await expect(sw.nth(5)).toHaveAttribute('aria-checked', 'true');
  expect(t.text()).toMatchSnapshot('switches.txt');
});

test('secret friend', async ({ target }) => {
  // F: parts [what happens, what Nova says, right choice, wrong choice, right reply, wrong reply]
  const F: any[] = content().tuk.F;
  const root = await target.openGame('tuk', 'secret');
  const t = new Transcript(target, 'tuk', card(root, 'secret'));
  const btns = root.locator('#sbtn');
  await t.snap('start');
  for (const [i, f] of F.entries()) {
    await t.click(`part ${i + 1}: wrong "${f[3]}"`, button(btns, f[3]));
    await t.click('"Go back and choose again"', button(btns, 'Go back and choose again'));
    await t.click(`part ${i + 1}: right "${f[2]}"`, button(btns, f[2]));
    if (i < F.length - 1) await t.click('"What happens next?"', button(btns, 'What happens next?'));
  }
  expect(await target.badges('tuk')).toEqual(['secret']);
  await t.click('"Play again"', button(btns, 'Play again'));
  expect(t.text()).toMatchSnapshot('secret.txt');
});
