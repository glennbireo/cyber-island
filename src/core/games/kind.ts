// Kindness crew (Koki). Ported from legacy koki.html kind(), kd() and ks().
import { KINDNESS, MIA_THANKS } from '@/content/koki';
import { cue, quiet, winning, type Button, type GameState } from '../game';
import { defaultRng, shuffle, type Rng } from '../random';

export type KindAction = { type: 'choose'; option: string } | { type: 'again' } | { type: 'next' };

export interface KindState extends GameState {
  part: number;
  /** Mia's face, from 0 (very sad) to 4 (happy) */
  mood: number;
  says: { who: string; text: string }[];
  buttons: Button<KindAction>[];
}

/** Shows a part. The choices are shuffled every time, as in legacy. */
const show = (part: number, rng: Rng): KindState => ({
  part,
  mood: part,
  says: KINDNESS[part].says,
  say: `Part ${part + 1} of ${KINDNESS.length}. What could you do?`,
  buttons: shuffle(KINDNESS[part].options, rng).map((o) => ({ label: o.text, action: { type: 'choose', option: o.text } as KindAction })),
  fx: quiet,
});

export const start = (rng: Rng = defaultRng) => show(0, rng);

export function act(s: KindState, a: KindAction, rng: Rng = defaultRng): KindState {
  const last = s.part === KINDNESS.length - 1;
  switch (a.type) {
    case 'again':
      return show(s.part, rng);
    case 'next':
      return show(last ? 0 : s.part + 1, rng);
    case 'choose': {
      const o = KINDNESS[s.part].options.find((x) => x.text === a.option);
      if (!o) return s;
      if (!o.kind)
        return {
          ...s,
          mood: Math.max(0, s.part - 1),
          say: o.reply + ' Try another way.',
          buttons: [{ label: 'Choose again', action: { type: 'again' } }],
          fx: cue('hmm'),
        };
      return {
        ...s,
        mood: s.part + 1,
        says: last ? [MIA_THANKS] : s.says,
        say: o.reply,
        buttons: [{ label: last ? 'Play again' : 'What happens next?', action: { type: 'next' } }],
        fx: last ? winning() : cue('yay'),
      };
    }
  }
}
