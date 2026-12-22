// Phish pond (Koki). Ported from legacy koki.html pond(), of() and a().
import { FISH_COLOURS, POND } from '@/content/koki';
import { cue, quiet, winning, type Button, type GameState } from '../game';
import { defaultRng, shuffle, type Rng } from '../random';

type Fish = (typeof POND)[number];
export type PondAction = { type: 'answer'; scam: boolean } | { type: 'next' };

export interface PondState extends GameState {
  order: Fish[];
  index: number;
  score: number;
  answered: boolean;
  buttons: Button<PondAction>[];
}

const ask: Button<PondAction>[] = [
  { label: 'Hook it, scam!', action: { type: 'answer', scam: true } },
  { label: 'Let it swim', action: { type: 'answer', scam: false } },
];

const show = (order: Fish[], index: number, score: number): PondState => ({
  order,
  index,
  score,
  answered: false,
  say: `Fish ${index + 1} of ${order.length}. Is it a scam?`,
  buttons: ask,
  fx: quiet,
});

export const start = (rng: Rng = defaultRng) => show(shuffle(POND, rng), 0, 0);

export const fish = (s: PondState) => ({ text: s.order[s.index].text, colour: FISH_COLOURS[s.index % FISH_COLOURS.length] });

export function act(s: PondState, a: PondAction, rng: Rng = defaultRng): PondState {
  const total = s.order.length;
  const last = s.index === total - 1;
  if (a.type === 'next') {
    if (!s.answered) return s;
    return last ? start(rng) : show(s.order, s.index + 1, s.score);
  }
  if (s.answered) return s;
  const f = s.order[s.index];
  const right = a.scam === f.scam;
  const score = s.score + (right ? 1 : 0);
  const sound = cue(right ? 'yay' : 'hmm');
  return {
    ...s,
    score,
    answered: true,
    say: (right ? (a.scam ? 'Hooked! ' : 'Splash, off it goes! ') : f.scam ? 'That one was a scam. ' : 'That one was safe. ') + f.why,
    buttons: [{ label: last ? `${score} out of ${total}. Play again` : 'Next fish', action: { type: 'next' } }],
    fx: last && score >= 5 ? winning(sound) : sound,
  };
}
