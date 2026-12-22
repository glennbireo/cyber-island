// Real or fake? (Koki). Ported from legacy koki.html fake(), post() and chk().
import { FAKE, FAKE_CHECKS } from '@/content/koki';
import { cue, quiet, winning, type Button, type GameState } from '../game';
import { defaultRng, shuffle, type Rng } from '../random';

type Post = (typeof FAKE)[number];
export type FakeAction = { type: 'check'; index: number } | { type: 'answer'; real: boolean } | { type: 'next' };

export interface FakeState extends GameState {
  order: Post[];
  index: number;
  score: number;
  /** checks tapped on this post */
  checked: number[];
  answered: boolean;
  buttons: Button<FakeAction>[];
}

/** Two checks are needed before the answer buttons work. */
export const NEEDED_CHECKS = 2;

const answers: Button<FakeAction>[] = [
  { label: "It's real", action: { type: 'answer', real: true } },
  { label: "It's fake", action: { type: 'answer', real: false } },
];

const show = (order: Post[], index: number, score: number): FakeState => ({
  order,
  index,
  score,
  checked: [],
  answered: false,
  say: `Post ${index + 1} of ${order.length}. Tap at least two checks before you decide.`,
  buttons: answers,
  fx: quiet,
});

export const start = (rng: Rng = defaultRng) => show(shuffle(FAKE, rng), 0, 0);

export const post = (s: FakeState) => s.order[s.index];
/** The three checks, with the answer once tapped */
export const checks = (s: FakeState) =>
  FAKE_CHECKS.map((question, i) => ({ question, answer: s.checked.includes(i) ? post(s).checks[i] : null }));
/** The answer buttons are disabled until enough checks are tapped */
export const answersDisabled = (s: FakeState) => !s.answered && s.checked.length < NEEDED_CHECKS;

export function act(s: FakeState, a: FakeAction, rng: Rng = defaultRng): FakeState {
  const total = s.order.length;
  const last = s.index === total - 1;
  switch (a.type) {
    case 'check':
      // legacy: a tap always ticks, even on a check already open
      return { ...s, checked: s.checked.includes(a.index) ? s.checked : [...s.checked, a.index], fx: cue('tick') };
    case 'answer': {
      if (s.answered || answersDisabled(s)) return s;
      const p = post(s);
      const right = a.real === p.real;
      const score = s.score + (right ? 1 : 0);
      const sound = cue(right ? 'yay' : 'hmm');
      return {
        ...s,
        score,
        answered: true,
        checked: [0, 1, 2],
        say: (right ? 'Sharp eyes! ' : 'Look again. ') + p.explanation,
        buttons: [{ label: last ? `${score} out of ${total}. Play again` : 'Next post', action: { type: 'next' } }],
        fx: last && score >= 4 ? winning(sound) : sound,
      };
    }
    case 'next':
      if (!s.answered) return s;
      return last ? start(rng) : show(s.order, s.index + 1, s.score);
  }
}
