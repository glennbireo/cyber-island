// Footprint trail (Lulu). Ported from legacy lulu.html trail(), tp() and tn().
import { TRAIL } from '@/content/lulu';
import { cue, quiet, winning, type Button, type GameState } from '../game';
import { defaultRng, shuffle, type Rng } from '../random';

type Idea = (typeof TRAIL)[number];
export type TrailAction = { type: 'answer'; post: boolean } | { type: 'next' };

export interface TrailState extends GameState {
  order: Idea[];
  index: number;
  score: number;
  answered: boolean;
  /** one footprint per post; true when it gave something away */
  footprints: boolean[];
  /** what Snoop has learned */
  snoop: string[];
  buttons: Button<TrailAction>[];
}

const ask: Button<TrailAction>[] = [
  { label: 'Post it', action: { type: 'answer', post: true } },
  { label: 'Keep it private', action: { type: 'answer', post: false } },
];

const ideaSay = (i: number, total: number) => `Idea ${i + 1} of ${total}. Will you post it for everyone to see?`;

export const start = (rng: Rng = defaultRng): TrailState => {
  const order = shuffle(TRAIL, rng);
  return { order, index: 0, score: 0, answered: false, footprints: [], snoop: [], say: ideaSay(0, order.length), buttons: ask, fx: quiet };
};

export const idea = (s: TrailState) => s.order[s.index].post;

export function act(s: TrailState, a: TrailAction, rng: Rng = defaultRng): TrailState {
  const total = s.order.length;
  const last = s.index === total - 1;
  if (a.type === 'next') {
    if (!s.answered) return s;
    if (last) return start(rng);
    return { ...s, index: s.index + 1, answered: false, say: ideaSay(s.index + 1, total), buttons: ask, fx: quiet };
  }
  if (s.answered) return s;
  const { reveals, why } = s.order[s.index];
  const right = a.post === !reveals;
  const score = s.score + (right ? 1 : 0);
  const sound = cue(right ? 'yay' : 'hmm');
  return {
    ...s,
    score,
    answered: true,
    footprints: a.post ? [...s.footprints, !!reveals] : s.footprints,
    snoop: a.post && reveals ? [...s.snoop, reveals] : s.snoop,
    say: (right ? 'Good thinking! ' : reveals ? 'Snoop picked up a clue. ' : 'You could have shared that one. ') + why,
    buttons: [{ label: last ? `${score} out of ${total}. Play again` : 'Next idea', action: { type: 'next' } }],
    fx: last && score >= 6 ? winning(sound) : sound,
  };
}
