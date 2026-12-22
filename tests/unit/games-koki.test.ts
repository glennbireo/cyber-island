import { describe, expect, it } from 'vitest';
import { APPS, FAKE, KINDNESS, PHOTO_CLUES, POND } from '@/content/koki';
import * as fake from '@/core/games/fake';
import * as photo from '@/core/games/photo';
import * as kind from '@/core/games/kind';
import * as pond from '@/core/games/pond';
import * as apps from '@/core/games/apps';
import { golden, goldenRng as rng, replay } from './support/golden';

// The same steps as tests/e2e/games-koki.spec.ts, compared line by line with the legacy game.

describe('Real or fake?', () => {
  for (const [name, wrongCount, playAgain] of [
    ['fake-perfect', 0, true],
    ['fake-threshold-win', 1, false],
    ['fake-threshold-lose', 2, false],
  ] as const) {
    it(name, () => {
      const steps: ((s: fake.FakeState) => fake.FakeState)[] = [];
      FAKE.forEach((p, i) => {
        steps.push((s) => fake.act(s, { type: 'check', index: 0 }, rng));
        steps.push((s) => fake.act(s, { type: 'check', index: 1 }, rng));
        steps.push((s) => fake.act(s, { type: 'answer', real: i < wrongCount ? !p.real : p.real }, rng));
        if (i < FAKE.length - 1) steps.push((s) => fake.act(s, { type: 'next' }, rng));
      });
      if (playAgain) steps.push((s) => fake.act(s, { type: 'next' }, rng));
      replay(golden('games-koki', name), fake.start(rng), steps, 'fake');
    });
  }

  it('the answers stay disabled until two checks', () => {
    let s = fake.start(rng);
    expect(fake.answersDisabled(s)).toBe(true);
    expect(fake.act(s, { type: 'answer', real: true }, rng)).toBe(s);
    s = fake.act(s, { type: 'check', index: 2 }, rng);
    expect(fake.answersDisabled(s)).toBe(true);
    s = fake.act(s, { type: 'check', index: 0 }, rng);
    expect(fake.answersDisabled(s)).toBe(false);
    expect(fake.checks(s).map((c) => c.answer)).toEqual([FAKE[0].checks[0], null, FAKE[0].checks[2]]);
  });
});

it('Photo detective', () => {
  const tap = (key: string) => (s: photo.PhotoState) => photo.act(s, { type: 'tap', key });
  const keys = PHOTO_CLUES.map((c) => c.key);
  const steps = [tap('dog'), tap('sun'), ...keys.map(tap), tap(keys[0]), (s: photo.PhotoState) => photo.act(s, { type: 'again' })];
  replay(golden('games-koki', 'photo'), photo.start(), steps, 'photo');
});

it('Kindness crew', () => {
  const steps: ((s: kind.KindState) => kind.KindState)[] = [];
  KINDNESS.forEach((k, i) => {
    const wrong = k.options.find((o) => !o.kind)!.text;
    const right = k.options.find((o) => o.kind)!.text;
    steps.push((s) => kind.act(s, { type: 'choose', option: wrong }, rng));
    steps.push((s) => kind.act(s, { type: 'again' }, rng));
    steps.push((s) => kind.act(s, { type: 'choose', option: right }, rng));
    if (i < KINDNESS.length - 1) steps.push((s) => kind.act(s, { type: 'next' }, rng));
  });
  steps.push((s) => kind.act(s, { type: 'next' }, rng));
  replay(golden('games-koki', 'kind'), kind.start(rng), steps, 'kind');
});

it("Mia's face follows the story", () => {
  let s = kind.start(rng);
  expect(s.mood).toBe(0);
  s = kind.act(s, { type: 'choose', option: KINDNESS[0].options.find((o) => o.kind)!.text }, rng);
  expect(s.mood).toBe(1);
  s = kind.act(s, { type: 'next' }, rng);
  s = kind.act(s, { type: 'choose', option: KINDNESS[1].options.find((o) => !o.kind)!.text }, rng);
  expect(s.mood).toBe(0);
});

describe('Phish pond', () => {
  for (const [name, wrongCount, playAgain] of [
    ['pond-perfect', 0, true],
    ['pond-threshold-win', 2, false],
    ['pond-threshold-lose', 3, false],
  ] as const) {
    it(name, () => {
      const steps: ((s: pond.PondState) => pond.PondState)[] = [];
      POND.forEach((f, i) => {
        steps.push((s) => pond.act(s, { type: 'answer', scam: i < wrongCount ? !f.scam : f.scam }, rng));
        if (i < POND.length - 1) steps.push((s) => pond.act(s, { type: 'next' }, rng));
      });
      if (playAgain) steps.push((s) => pond.act(s, { type: 'next' }, rng));
      replay(golden('games-koki', name), pond.start(rng), steps, 'pond');
    });
  }
});

it('App gatekeeper', () => {
  const steps: ((s: apps.AppsState) => apps.AppsState)[] = [];
  APPS.forEach((app, ai) => {
    steps.push((s) => apps.act(s, { type: 'check' }));
    app.asks.forEach((p, index) => p.allow && steps.push((s) => apps.act(s, { type: 'flip', index })));
    steps.push((s) => apps.act(s, { type: 'check' }));
    if (ai < APPS.length - 1) steps.push((s) => apps.act(s, { type: 'next' }));
  });
  steps.push((s) => apps.act(s, { type: 'next' }));
  replay(golden('games-koki', 'apps'), apps.start(), steps, 'apps');
});
