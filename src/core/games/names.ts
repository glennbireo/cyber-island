// Name fixer (Tuk). Ported from legacy tuk.html names() and nd().
import { NAMES } from '@/content/tuk';
import { cue, quiet, winning, type Button, type GameState } from '../game';

export type NamesAction = { type: 'tap'; part: number } | { type: 'next' };

export interface NamesState extends GameState {
  name: number;
  /** indexes of the parts that have been swapped */
  fixed: number[];
  buttons: Button<NamesAction>[];
}

const begin = (name: number): NamesState => ({
  name,
  fixed: [],
  say: `Name ${name + 1} of ${NAMES.length}. Which parts give away something real?`,
  buttons: [],
  fx: quiet,
});

export const start = (): NamesState => begin(0);

/** The name's parts as shown: swapped parts show their safe word. */
export const parts = (s: NamesState) =>
  NAMES[s.name].map((p, i) => ({ label: s.fixed.includes(i) ? p.swap! : p.word, fixed: s.fixed.includes(i) }));

/** The "What a stranger can learn" line */
export const leaks = (s: NamesState) => {
  const left = NAMES[s.name].filter((p, i) => p.leak && !s.fixed.includes(i)).length;
  return left ? `${left} ${left === 1 ? 'secret' : 'secrets'} still showing` : 'Nothing at all. Great name!';
};

export function act(s: NamesState, a: NamesAction): NamesState {
  const last = s.name === NAMES.length - 1;
  if (a.type === 'next') return s.buttons.length ? begin(last ? 0 : s.name + 1) : s;
  const p = NAMES[s.name][a.part];
  if (s.fixed.includes(a.part)) return { ...s, fx: quiet };
  if (!p.leak) return { ...s, say: `"${p.word}" is just a fun word. It's safe.`, fx: cue('hmm') };
  const fixed = [...s.fixed, a.part];
  const say = `Yes! "${p.word}" gives away ${p.leak}. I swapped it for "${p.swap}".`;
  const done = NAMES[s.name].every((q, i) => !q.leak || fixed.includes(i));
  if (!done) return { ...s, fixed, say, fx: cue('tick') };
  return {
    ...s,
    fixed,
    say,
    buttons: [{ label: last ? 'Play again' : 'Next name', action: { type: 'next' } }],
    fx: last ? winning(cue('tick')) : cue('tick', 'yay'),
  };
}
