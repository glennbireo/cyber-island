// Photo detective (Koki). Ported from legacy koki.html photo() and tap().
import { PHOTO_CLUES, PHOTO_SAFE } from '@/content/koki';
import { cue, quiet, winning, type Button, type GameState } from '../game';

export type PhotoAction = { type: 'tap'; key: string } | { type: 'again' };

export interface PhotoState extends GameState {
  found: string[];
  buttons: Button<PhotoAction>[];
}

export const start = (): PhotoState => ({
  found: [],
  say: 'Zoom in with your detective eyes. Can you find five clues?',
  buttons: [],
  fx: quiet,
});

export function act(s: PhotoState, a: PhotoAction): PhotoState {
  if (a.type === 'again') return start();
  if (a.key in PHOTO_SAFE) return { ...s, say: PHOTO_SAFE[a.key], fx: cue('hmm') };
  const clue = PHOTO_CLUES.find((c) => c.key === a.key);
  if (!clue || s.found.includes(a.key)) return { ...s, fx: quiet };
  const found = [...s.found, a.key];
  const done = found.length === PHOTO_CLUES.length;
  return {
    ...s,
    found,
    say:
      clue.explanation +
      (done ? ' All five covered! Now ask a grown-up before posting.' : ` That's ${found.length} of ${PHOTO_CLUES.length}.`),
    buttons: done ? [{ label: 'Play again', action: { type: 'again' } }] : s.buttons,
    fx: done ? winning(cue('tick')) : cue('tick'),
  };
}
