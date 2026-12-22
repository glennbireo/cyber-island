import { describe, expect, it } from 'vitest';
import { ACTIVITIES, CIRCLE_CARDS, TRAIL } from '@/content/lulu';
import * as trail from '@/core/games/trail';
import * as rumour from '@/core/games/rumour';
import * as circles from '@/core/games/circles';
import * as balance from '@/core/games/balance';
import * as bugs from '@/core/games/bugs';
import { golden, goldenRng as rng, replay } from './support/golden';

// The same steps as tests/e2e/games-lulu.spec.ts, compared line by line with the legacy game.

describe('Footprint trail', () => {
  for (const [name, wrongCount, playAgain] of [
    ['trail-perfect', 0, true],
    ['trail-threshold-win', 1, false],
    ['trail-threshold-lose', 2, false],
  ] as const) {
    it(name, () => {
      const steps: ((s: trail.TrailState) => trail.TrailState)[] = [];
      TRAIL.forEach((t, i) => {
        const post = i < wrongCount ? !!t.reveals : !t.reveals;
        steps.push((s) => trail.act(s, { type: 'answer', post }, rng));
        if (i < TRAIL.length - 1) steps.push((s) => trail.act(s, { type: 'next' }, rng));
      });
      if (playAgain) steps.push((s) => trail.act(s, { type: 'next' }, rng));
      replay(golden('games-lulu', name), trail.start(rng), steps, 'trail');
    });
  }
});

describe('Rumour stopper', () => {
  const tap = (person: number) => (s: rumour.RumourState) => rumour.act(s, { type: 'tap', person }, rng);

  it('rumour-win', () => {
    const steps = [tap(3), tap(2), tap(8), tap(8), tap(9), tap(0), (s: rumour.RumourState) => rumour.act(s, { type: 'new' }, rng)];
    replay(golden('games-lulu', 'rumour-win'), rumour.start(rng), steps, 'rumour');
  });

  it('rumour-lose', () => {
    // same policy as the e2e spec: facts from the last person backwards, skipping people who have heard
    const g = golden('games-lulu', 'rumour-lose');
    let s = rumour.start(rng);
    const steps: ((s: rumour.RumourState) => rumour.RumourState)[] = [];
    for (let i = 19; i >= 0; i--) {
      if (/stopped/i.test(s.say)) break;
      if (s.town[i] !== 0) continue;
      s = rumour.act(s, { type: 'tap', person: i }, rng);
      steps.push(tap(i));
    }
    replay(g, rumour.start(rng), steps, 'rumour');
    expect(rumour.count(s)).toBe("12 people believe it. 8 don't.");
  });

  it('neighbours on the 5 × 4 grid', () => {
    expect(rumour.neighbours(0)).toEqual([1, 5]);
    expect(rumour.neighbours(4)).toEqual([3, 9]);
    expect(rumour.neighbours(12)).toEqual([11, 13, 7, 17]);
    expect(rumour.neighbours(19)).toEqual([18, 14]);
  });
});

describe('Trust circles', () => {
  for (const [name, wrongCount, playAgain] of [
    ['circles-perfect', 0, true],
    ['circles-threshold-win', 2, false],
    ['circles-threshold-lose', 3, false],
  ] as const) {
    it(name, () => {
      const steps: ((s: circles.CirclesState) => circles.CirclesState)[] = [];
      CIRCLE_CARDS.forEach((c, i) => {
        const circle = i < wrongCount ? (c.circle === 2 ? 0 : 2) : c.circle;
        steps.push((s) => circles.act(s, { type: 'choose', circle }, rng));
        if (i < CIRCLE_CARDS.length - 1) steps.push((s) => circles.act(s, { type: 'next' }, rng));
      });
      if (playAgain) steps.push((s) => circles.act(s, { type: 'next' }, rng));
      replay(golden('games-lulu', name), circles.start(rng), steps, 'circles');
    });
  }
});

describe('Balance the day', () => {
  const pick = (activity: number) => (s: balance.BalanceState) => balance.act(s, { type: 'pick', activity });
  const act = (type: 'undo' | 'check' | 'again') => (s: balance.BalanceState) => balance.act(s, { type });
  const all = ACTIVITIES.map((_, i) => i);

  it('balance-win', () => {
    replay(golden('games-lulu', 'balance-win'), balance.start(), [...all.map(pick), act('check'), act('again')], 'balance');
  });

  it('balance-fix', () => {
    const steps = [
      ...Array(6).fill(0).map(pick),
      act('check'),
      ...Array(6).fill(act('undo')),
      ...[1, 2, 3, 4, 5, 0].map(pick),
      act('check'),
      act('undo'),
      pick(5),
      act('check'),
    ];
    replay(golden('games-lulu', 'balance-fix'), balance.start(), steps, 'balance');
  });

  it('tips', () => {
    expect(balance.tipsFor([0, 0, 0, 0, 0, 0])).toEqual([
      'That is a lot of gaming. Try one or two parts of the day.',
      'Your body wants to move. Add some time outside.',
      'Feed your brain with some reading or learning.',
      'Make time for the people around you.',
      'Gaming right before bed can make it harder to sleep. Pick something calmer.',
    ]);
    expect(balance.tipsFor([1, 2, 3, 4, 5, 5])).toEqual(['There is room for a little gaming too, if you would like it!']);
  });
});

describe('Bug squad', () => {
  type Ev = { at: number; seq: number; run: (s: bugs.BugsState) => bugs.BugsState };

  /** A tiny fake clock like Playwright's: events run in time order, ties in the order scheduled. */
  function clock() {
    let now = 0;
    let seq = 0;
    let events: Ev[] = [];
    const c = {
      at: (at: number, run: Ev['run']) => void events.push({ at, seq: seq++, run }),
      runTo(s: bugs.BugsState, to: number) {
        for (;;) {
          events.sort((a, b) => a.at - b.at || a.seq - b.seq);
          const e = events[0];
          if (!e || e.at > to) break;
          events = events.slice(1);
          now = e.at;
          s = e.run(s);
        }
        now = to;
        return s;
      },
      get now() {
        return now;
      },
    };
    return c;
  }

  // Same steps as the e2e spec: start; then 21 times [tap what is there, let `ms` pass]; then the rest.
  for (const [name, speed, tapBugs, tapHelpers] of [
    ['bugs-fast-win', 'fast', true, false],
    ['bugs-slow-win', 'slow', true, false],
    ['bugs-helpers', 'fast', true, true],
    ['bugs-none', 'slow', false, false],
  ] as const) {
    it(name, () => {
      const g = golden('games-lulu', name);
      const t = bugs.timeline(speed);
      const c = clock();
      // a spawn schedules its thing to leave `stay` ms later, as the legacy setTimeout did
      const spawn = (s: bugs.BugsState) => {
        const next = bugs.act(s, { type: 'spawn' }, rng);
        const cell = next.spawned;
        if (cell !== null) c.at(c.now + t.stay, (x) => bugs.act(x, { type: 'expire', cell }, rng));
        return next;
      };

      let s = bugs.start();
      let i = 0;
      let won = false;
      const check = () => {
        won ||= s.fx.won;
        expect(s.say, `step ${i + 1}: ${g[i]?.action}`).toBe(g[i].say);
        expect(won ? ['bugs'] : [], `badges after step ${i + 1}`).toEqual(g[i].badges);
        i++;
      };

      check(); // before starting
      s = spawn(bugs.act(s, { type: 'start', speed }, rng)); // spawn 0 happens with the click
      for (let k = 1; k < t.things; k++) c.at(t.spawnAt(k), spawn);
      c.at(t.finishAt, (x) => bugs.act(x, { type: 'finish' }, rng));
      check();
      // like the e2e spec: every cell labelled "Bug" or "Helper", including ones already tapped but still on screen
      const cellsWith = (kind: bugs.Thing) =>
        s.cells.map((x, k) => (bugs.cellLabel(x) === (kind === 'bug' ? 'Bug' : 'Helper') ? k : -1)).filter((k) => k >= 0);
      for (let step = 1; step <= 21; step++) {
        const tap = (cell: number) => {
          s = bugs.act(s, { type: 'tap', cell }, rng);
          check();
        };
        if (tapBugs) cellsWith('bug').forEach(tap);
        if (tapHelpers) cellsWith('help').forEach(tap);
        s = c.runTo(s, step * t.ms);
        check();
      }
      s = c.runTo(s, 21 * t.ms + Math.ceil(t.stay));
      check();
      expect(i, 'all golden steps replayed').toBe(g.length);
      expect(s.running).toBe(false);
    });
  }
});
