// The secret friend (Tuk). Ported from legacy tuk.html story().
// Keep it gentle: "it's never your fault" and "tell a grown-up" (CLAUDE.md).
import { SECRET, SECRET_ENDING } from '@/content/tuk';
import { cue, quiet, winning, type Button, type GameState } from '../game';
import { defaultRng, shuffle, type Rng } from '../random';

export type SecretAction = { type: 'choose'; right: boolean } | { type: 'again' } | { type: 'next' };

export interface SecretState extends GameState {
  part: number;
  /** the scene: what happens and what Nova says, or the ending */
  scene: { happens: string; nova: string } | { ending: string[] };
  buttons: Button<SecretAction>[];
}

/** Shows a part of the story. The two choices are shuffled every time, as in legacy. */
const show = (part: number, rng: Rng): SecretState => {
  const f = SECRET[part];
  return {
    part,
    say: `Part ${part + 1} of ${SECRET.length}. What would you do?`,
    scene: { happens: f.happens, nova: f.nova },
    buttons: shuffle(
      [
        { label: f.right, action: { type: 'choose', right: true } as SecretAction },
        { label: f.wrong, action: { type: 'choose', right: false } as SecretAction },
      ],
      rng,
    ),
    fx: quiet,
  };
};

export const start = (rng: Rng = defaultRng) => show(0, rng);

export function act(s: SecretState, a: SecretAction, rng: Rng = defaultRng): SecretState {
  const f = SECRET[s.part];
  const last = s.part === SECRET.length - 1;
  switch (a.type) {
    case 'again':
      return show(s.part, rng);
    case 'next':
      return show(last ? 0 : s.part + 1, rng);
    case 'choose':
      if (!a.right)
        return {
          ...s,
          say: f.wrongReply + " It's not too late to choose again.",
          buttons: [{ label: 'Go back and choose again', action: { type: 'again' } }],
          fx: cue('hmm'),
        };
      return {
        ...s,
        say: f.rightReply,
        scene: last ? { ending: SECRET_ENDING } : s.scene,
        buttons: [{ label: last ? 'Play again' : 'What happens next?', action: { type: 'next' } }],
        fx: last ? winning() : cue('yay'),
      };
  }
}
