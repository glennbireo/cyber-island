import { describe, expect, it } from 'vitest';
import { CHAT, NAMES, SECRET, TRICK, VAULT } from '@/content/tuk';
import * as chat from '@/core/games/chat';
import * as names from '@/core/games/names';
import * as vault from '@/core/games/vault';
import * as trick from '@/core/games/trick';
import * as switches from '@/core/games/switches';
import * as secret from '@/core/games/secret';
import { golden, goldenRng as rng, replay } from './support/golden';

// Each test takes the same steps as tests/e2e/games-tuk.spec.ts and must say exactly
// what the legacy game said at every step, with the same badges.

describe('Chat patrol', () => {
  for (const [name, wrongCount, playAgain] of [
    ['chat-perfect', 0, true],
    ['chat-threshold-win', 2, false],
    ['chat-threshold-lose', 3, false],
    ['chat-all-wrong', 8, true],
  ] as const) {
    it(name, () => {
      const steps: ((s: chat.ChatState) => chat.ChatState)[] = [];
      CHAT.forEach((m, i) => {
        const fine = i < wrongCount ? !m.fine : m.fine;
        steps.push((s) => chat.act(s, { type: 'answer', fine }, rng));
        if (i < CHAT.length - 1) steps.push((s) => chat.act(s, { type: 'next' }, rng));
      });
      if (playAgain) steps.push((s) => chat.act(s, { type: 'next' }, rng));
      replay(golden('games-tuk', name), chat.start(rng), steps, 'chat');
    });
  }

  it('shows the previous message, blocked if it was unsafe', () => {
    let s = chat.start(rng);
    expect(chat.log(s)).toEqual([{ player: 'BlockyBen', text: CHAT[0].text, current: true }]);
    for (let i = 0; i < 4; i++) s = chat.act(chat.act(s, { type: 'answer', fine: CHAT[i].fine }, rng), { type: 'next' }, rng);
    expect(chat.log(s)[0]).toEqual({ player: 'CoolKid10', text: 'Player blocked', current: false });
  });
});

it('Name fixer', () => {
  const steps: ((s: names.NamesState) => names.NamesState)[] = [];
  NAMES.forEach((name, n) => {
    const safe = name.findIndex((p) => !p.leak);
    if (safe >= 0) steps.push((s) => names.act(s, { type: 'tap', part: safe }));
    name.forEach((p, i) => p.leak && steps.push((s) => names.act(s, { type: 'tap', part: i })));
    const fixed = name.findIndex((p) => p.leak);
    steps.push((s) => names.act(s, { type: 'tap', part: fixed }));
    if (n < NAMES.length - 1) steps.push((s) => names.act(s, { type: 'next' }));
  });
  steps.push((s) => names.act(s, { type: 'next' }));
  const end = replay(golden('games-tuk', 'names'), names.start(), steps, 'names');
  expect(names.leaks(end)).toBe('2 secrets still showing'); // back to name 1: Sam and 2016
});

it('Vault builder', () => {
  const strong = VAULT.filter((v) => !v.weak).map((v) => v.word);
  const weak = VAULT.filter((v) => v.weak).map((v) => v.word);
  const pick = (word: string) => (s: vault.VaultState) => vault.act(s, { type: 'pick', word }, rng);
  const steps = [
    pick(strong[0]),
    (s: vault.VaultState) => vault.act(s, { type: 'undo' }, rng),
    ...[weak[0], strong[0], strong[1], strong[2]].map(pick),
    (s: vault.VaultState) => vault.act(s, { type: 'smash' }, rng),
    (s: vault.VaultState) => vault.act(s, { type: 'fix' }, rng),
    pick(strong[3]),
    (s: vault.VaultState) => vault.act(s, { type: 'smash' }, rng),
    (s: vault.VaultState) => vault.act(s, { type: 'again' }, rng),
  ];
  replay(golden('games-tuk', 'vault'), vault.start(rng), steps, 'vault');
});

it('Trick spotter', () => {
  const order = [TRICK.findIndex((t) => !t.clue), ...TRICK.map((_, i) => i).filter((i) => TRICK[i].clue)];
  const steps = [...order, order[1]].map((part) => (s: trick.TrickState) => trick.act(s, { type: 'tap', part }));
  steps.push((s) => trick.act(s, { type: 'again' }));
  replay(golden('games-tuk', 'trick'), trick.start(), steps, 'trick');
});

it('Shield switches', () => {
  const flip = (index: number) => (s: switches.SwitchesState) => switches.act(s, { type: 'flip', index });
  const steps = [flip(0), flip(0), (s: switches.SwitchesState) => switches.act(s, { type: 'reset' }), ...[0, 1, 2, 3, 4, 5].map(flip)];
  const end = replay(golden('games-tuk', 'switches'), switches.start(), steps, 'switches');
  expect(switches.caption(end)).toBe('Shield power: 6 of 6');
});

it('The secret friend', () => {
  const steps: ((s: secret.SecretState) => secret.SecretState)[] = [];
  SECRET.forEach((_, i) => {
    steps.push((s) => secret.act(s, { type: 'choose', right: false }, rng));
    steps.push((s) => secret.act(s, { type: 'again' }, rng));
    steps.push((s) => secret.act(s, { type: 'choose', right: true }, rng));
    if (i < SECRET.length - 1) steps.push((s) => secret.act(s, { type: 'next' }, rng));
  });
  steps.push((s) => secret.act(s, { type: 'next' }, rng));
  replay(golden('games-tuk', 'secret'), secret.start(rng), steps, 'secret');
});
