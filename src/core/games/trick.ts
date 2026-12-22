// Trick spotter (Tuk). Ported from legacy tuk.html trick() and td().
import { TRICK } from '@/content/tuk';
import { cue, quiet, winning, type Button, type GameState } from '../game';

export type TrickAction = { type: 'tap'; part: number } | { type: 'again' };

export interface TrickState extends GameState {
  found: number[];
  buttons: Button<TrickAction>[];
}

const CLUES = TRICK.filter((t) => t.clue).length;

export const start = (): TrickState => ({ found: [], say: 'Something smells fishy. Can you find five clues?', buttons: [], fx: quiet });

export function act(s: TrickState, a: TrickAction): TrickState {
  if (a.type === 'again') return start();
  const t = TRICK[a.part];
  if (!t.clue) return { ...s, say: "It's just a pretty picture. Look at the words.", fx: cue('hmm') };
  if (s.found.includes(a.part)) return { ...s, fx: quiet };
  const found = [...s.found, a.part];
  const done = found.length === CLUES;
  return {
    ...s,
    found,
    say: t.clue + (done ? ' You found all five! Close it and tell a grown-up.' : ` That's ${found.length} of ${CLUES}.`),
    buttons: done ? [{ label: 'Play again', action: { type: 'again' } }] : s.buttons,
    fx: done ? winning(cue('tick')) : cue('tick'),
  };
}
