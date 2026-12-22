import fs from 'node:fs';
import { expect } from 'vitest';
import type { Effects } from '@/core/game';

export interface GoldenStep {
  action: string;
  badges: string[];
  /** The character's line: the first paragraph on the game card */
  say: string;
}

/** Unquotes a value from Playwright's aria snapshot YAML. */
const unquote = (v: string) => (v.startsWith('"') ? JSON.parse(v) : v);

/** Reads a Phase 1 play-through, e.g. golden('games-tuk', 'chat-perfect'). */
export function golden(spec: string, name: string): GoldenStep[] {
  const text = fs.readFileSync(`tests/golden/${spec}.spec.ts/${name}.txt`, 'utf8');
  return text.split(/\n(?=## \d+\. )/).map((block) => {
    const [title, badgeLine, ...aria] = block.trim().split('\n');
    const say = aria.find((l) => l.startsWith('- paragraph: '));
    return {
      action: title.replace(/^## \d+\. /, ''),
      badges: badgeLine.replace('badges: ', '') === 'none' ? [] : badgeLine.replace('badges: ', '').split(', '),
      say: say ? unquote(say.slice('- paragraph: '.length)) : '',
    };
  });
}

/**
 * Replays a game against a golden play-through. `steps` are the same actions the
 * Playwright spec took, in order, after "start". Badges are tracked from fx.won.
 */
export function replay<S extends { say: string; fx: Effects }>(
  goldenSteps: GoldenStep[],
  first: S,
  steps: ((s: S) => S)[],
  game: string,
  badgesBefore: string[] = [],
) {
  expect(steps.length + 1, 'number of steps').toBe(goldenSteps.length);
  let s = first;
  let badges = [...badgesBefore];
  const check = (i: number) => {
    expect(s.say, `step ${i + 1}: ${goldenSteps[i].action}`).toBe(goldenSteps[i].say);
    expect(badges, `badges after step ${i + 1}: ${goldenSteps[i].action}`).toEqual(goldenSteps[i].badges);
  };
  check(0);
  steps.forEach((step, i) => {
    s = step(s);
    if (s.fx.won && !badges.includes(game)) badges = [...badges, game];
    check(i + 1);
  });
  return s;
}

/** A random number source that keeps every shuffle in order, like the golden runs. */
export const goldenRng = () => 0.999999;
