// Trust circles (Lulu). Ported from legacy lulu.html circles() and cn().
import { CIRCLES, CIRCLE_CARDS } from '@/content/lulu';
import { cue, quiet, winning, type Button, type GameState } from '../game';
import { defaultRng, shuffle, type Rng } from '../random';

type Card = (typeof CIRCLE_CARDS)[number];
export type CirclesAction = { type: 'choose'; circle: number } | { type: 'next' };

export interface CirclesState extends GameState {
  order: Card[];
  index: number;
  score: number;
  /** the circle lit up on the drawing (the right answer, after choosing), or null */
  lit: number | null;
  buttons: Button<CirclesAction>[];
}

const choices: Button<CirclesAction>[] = CIRCLES.map((label, circle) => ({ label, action: { type: 'choose', circle } }));

const show = (order: Card[], index: number, score: number): CirclesState => ({
  order,
  index,
  score,
  lit: null,
  say: `Card ${index + 1} of ${order.length}. What is the biggest circle that is safe?`,
  buttons: choices,
  fx: quiet,
});

export const start = (rng: Rng = defaultRng) => show(shuffle(CIRCLE_CARDS, rng), 0, 0);

export const card = (s: CirclesState) => s.order[s.index].thing;

export function act(s: CirclesState, a: CirclesAction, rng: Rng = defaultRng): CirclesState {
  const total = s.order.length;
  const last = s.index === total - 1;
  if (a.type === 'next') {
    if (s.lit === null) return s;
    return last ? start(rng) : show(s.order, s.index + 1, s.score);
  }
  if (s.lit !== null) return s;
  const { circle, why } = s.order[s.index];
  const right = a.circle === circle;
  const score = s.score + (right ? 1 : 0);
  const sound = cue(right ? 'yay' : 'hmm');
  return {
    ...s,
    score,
    lit: circle,
    say:
      (right ? 'Spot on! ' : a.circle < circle ? "That's extra careful, and that's fine. It can go a bit further. " : "That's too far. ") +
      why,
    buttons: [{ label: last ? `${score} out of ${total}. Play again` : 'Next card', action: { type: 'next' } }],
    fx: last && score >= 5 ? winning(sound) : sound,
  };
}
