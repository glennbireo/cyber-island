// Chat patrol (Tuk). Ported from legacy tuk.html chat(), msg() and a().
import { CHAT } from '@/content/tuk';
import { cue, quiet, winning, type Button, type GameState } from '../game';
import { defaultRng, shuffle, type Rng } from '../random';

type Message = (typeof CHAT)[number];
export type ChatAction = { type: 'answer'; fine: boolean } | { type: 'next' } | { type: 'restart' };

export interface ChatState extends GameState {
  order: Message[];
  index: number;
  score: number;
  answered: boolean;
  buttons: Button<ChatAction>[];
}

const ask: Button<ChatAction>[] = [
  { label: 'Fine to answer', action: { type: 'answer', fine: true } },
  { label: 'Stop and tell', action: { type: 'answer', fine: false } },
];

export const start = (rng: Rng = defaultRng): ChatState => ({
  order: shuffle(CHAT, rng),
  index: 0,
  score: 0,
  answered: false,
  say: 'Chat patrol is on! Read the message, then choose.',
  buttons: ask,
  fx: quiet,
});

/** The chat log: the previous message (blocked if it was unsafe), then the new one. */
export const log = (s: ChatState) => [
  ...s.order
    .slice(Math.max(0, s.index - 1), s.index)
    .map((m) => ({ player: m.player, text: m.fine ? m.text : 'Player blocked', current: false })),
  { player: s.order[s.index].player, text: s.order[s.index].text, current: true },
];

export function act(s: ChatState, a: ChatAction, rng: Rng = defaultRng): ChatState {
  const total = s.order.length;
  const last = s.index === total - 1;
  if (a.type === 'restart') return start(rng);
  if (a.type === 'next') {
    if (!s.answered) return s;
    if (last) return start(rng);
    const index = s.index + 1;
    return { ...s, index, answered: false, say: `Message ${index + 1} of ${total}. You have ${s.score} right.`, buttons: ask, fx: quiet };
  }
  if (s.answered) return s;
  const m = s.order[s.index];
  const right = a.fine === m.fine;
  const score = s.score + (right ? 1 : 0);
  const sound = cue(right ? 'yay' : 'hmm');
  return {
    ...s,
    score,
    answered: true,
    say: (right ? 'Good call! ' : m.fine ? 'This one was fine. ' : 'Careful! ') + m.why,
    buttons: [{ label: last ? `${score} out of ${total}. Play again` : 'Next message', action: { type: 'next' } }],
    fx: last && score >= 6 ? winning(sound) : sound,
  };
}
