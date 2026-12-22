// Rumour stopper (Lulu). Ported from legacy lulu.html rumour(), rd() and the town clicks.
// A 5 × 4 town. Each turn the child gives two people the facts, then the rumour spreads to
// every neighbour (left, right, up, down) of someone who believes it.
import { FACT_REPLIES, RUMOURS } from '@/content/lulu';
import { cue, quiet, winning, type GameState } from '../game';
import { defaultRng, pick, type Rng } from '../random';

export const COLUMNS = 5;
export const PEOPLE = 20;
/** The rumour is stopped with this many believers or fewer */
export const MAX_BELIEVERS = 6;

/** 0 has not heard it, 1 believes the rumour, 2 knows the facts */
export type Person = 0 | 1 | 2;
export type RumourAction = { type: 'tap'; person: number } | { type: 'new' };

export interface RumourState extends GameState {
  town: Person[];
  /** facts left to give this turn */
  left: number;
  over: boolean;
}

export const neighbours = (i: number) =>
  [i % COLUMNS > 0 && i - 1, i % COLUMNS < COLUMNS - 1 && i + 1, i >= COLUMNS && i - COLUMNS, i < PEOPLE - COLUMNS && i + COLUMNS].filter(
    (x): x is number => x !== false,
  );

export const start = (rng: Rng = defaultRng): RumourState => {
  const town: Person[] = Array(PEOPLE).fill(0);
  town[1 + pick(3, rng)] = 1; // the rumour starts in the top row
  return { town, left: 2, over: false, say: `"${RUMOURS[pick(3, rng)]}" That isn't true! Give two people the facts.`, fx: quiet };
};

export const believers = (s: RumourState) => s.town.filter((p) => p === 1).length;
/** The count under the town */
export const count = (s: RumourState) => {
  const n = believers(s);
  return `${n} ${n === 1 ? 'person believes' : 'people believe'} it. ${PEOPLE - n} don't.`;
};
export const label = (s: RumourState, i: number) =>
  `Person ${i + 1}, ${['has not heard the rumour', 'believes the rumour', 'knows the facts'][s.town[i]]}`;

export function act(s: RumourState, a: RumourAction, rng: Rng = defaultRng): RumourState {
  if (a.type === 'new') return start(rng);
  if (s.over) return { ...s, fx: quiet };
  const me = s.town[a.person];
  if (me)
    return {
      ...s,
      say: me === 1 ? 'They already believe it. Reach people before the rumour does.' : 'They already know the facts.',
      fx: cue('hmm'),
    };

  let town = s.town.map((p, i) => (i === a.person ? 2 : p)) as Person[];
  let left = s.left - 1;
  let say = FACT_REPLIES[pick(4, rng)] + (left ? ' One more person this turn.' : '');
  let fx = cue('tick');
  if (!left) {
    const reached = new Set<number>();
    town.forEach((p, k) => p === 1 && neighbours(k).forEach((x) => !town[x] && reached.add(x)));
    town = town.map((p, i) => (reached.has(i) ? 1 : p)) as Person[];
    left = 2;
    if (reached.size) say += ` The rumour reached ${reached.size} more. Your turn!`;
  }
  const live = town.some((p, k) => p === 1 && neighbours(k).some((x) => !town[x]));
  if (live) return { ...s, town, left, say, fx };

  const n = town.filter((p) => p === 1).length;
  const ok = n <= MAX_BELIEVERS;
  say = ok
    ? `Rumour stopped! Only ${n} ${n === 1 ? 'person' : 'people'} believed it.`
    : `It stopped, but ${n} people believed it. Try to get in front of it next time.`;
  fx = ok ? winning(fx) : cue(...fx.cues, 'hmm');
  return { ...s, town, left, over: true, say, fx };
}
