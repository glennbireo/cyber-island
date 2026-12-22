// Shield switches (Tuk). Ported from legacy tuk.html zd(), the switch clicks and sreset.
import { SWITCHES } from '@/content/tuk';
import { cue, quiet, winning, type GameState } from '../game';

export type SwitchesAction = { type: 'flip'; index: number } | { type: 'reset' };

export interface SwitchesState extends GameState {
  on: boolean[];
}

export const start = (): SwitchesState => ({
  on: SWITCHES.map(() => false),
  say: "Hmm, strangers can get in here! Let's switch things on.",
  fx: quiet,
});

export const power = (s: SwitchesState) => s.on.filter(Boolean).length;
export const caption = (s: SwitchesState) => `Shield power: ${power(s)} of ${SWITCHES.length}`;
/** The value shown under each setting */
export const value = (s: SwitchesState, i: number) => (s.on[i] ? SWITCHES[i].on : SWITCHES[i].off);

export function act(s: SwitchesState, a: SwitchesAction): SwitchesState {
  if (a.type === 'reset') return { ...start(), say: "Back to the start. Let's switch things on." };
  const on = s.on.map((v, i) => (i === a.index ? !v : v));
  const n = on.filter(Boolean).length;
  const full = n === SWITCHES.length;
  if (!on[a.index]) return { ...s, on, say: 'Careful, that one is open again.', fx: cue('hmm') };
  return { ...s, on, say: SWITCHES[a.index].reply + (full ? ' Full power!' : ''), fx: full ? winning() : cue('tick') };
}
