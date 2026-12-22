// Vault builder (Tuk). Ported from legacy tuk.html vault(), vd(), undo() and smash().
import { VAULT } from '@/content/tuk';
import { cue, quiet, winning, type Button, type GameState } from '../game';
import { defaultRng, shuffle, type Rng } from '../random';

type Block = (typeof VAULT)[number];
export type VaultAction = { type: 'pick'; word: string } | { type: 'undo' } | { type: 'smash' } | { type: 'fix' } | { type: 'again' };

export interface VaultState extends GameState {
  tiles: Block[];
  wall: Block[];
  /** after the Guess-o-bot: the wall shows which blocks broke */
  smashed: boolean;
  buttons: Button<VaultAction>[];
}

const buttons = (tiles: Block[], wall: Block[]): Button<VaultAction>[] => {
  const undo: Button<VaultAction> = { label: 'Undo', action: { type: 'undo' }, two: true };
  if (wall.length === 4) return [{ label: 'Send in the Guess-o-bot', action: { type: 'smash' } }, undo];
  return [
    ...tiles.filter((t) => !wall.includes(t)).map((t) => ({ label: t.word, action: { type: 'pick', word: t.word } as VaultAction })),
    ...(wall.length ? [undo] : []),
  ];
};

export const start = (rng: Rng = defaultRng): VaultState => {
  const tiles = shuffle(VAULT, rng);
  return {
    tiles,
    wall: [],
    smashed: false,
    say: 'Pick four blocks for your wall. Which ones are hard to guess?',
    buttons: buttons(tiles, []),
    fx: quiet,
  };
};

/** The four places in the wall */
export const wall = (s: VaultState) =>
  [0, 1, 2, 3].map((i) => {
    const b = s.wall[i];
    if (s.smashed) return b ? { label: b.word, look: b.weak ? ('weak' as const) : ('strong' as const) } : null;
    return b ? { label: b.word, look: 'in' as const } : { label: 'Empty', look: 'empty' as const };
  });

export function act(s: VaultState, a: VaultAction, rng: Rng = defaultRng): VaultState {
  switch (a.type) {
    case 'pick': {
      const t = s.tiles.find((x) => x.word === a.word);
      if (s.smashed || !t || s.wall.includes(t) || s.wall.length >= 4) return s;
      const w = [...s.wall, t];
      return { ...s, wall: w, buttons: buttons(s.tiles, w), fx: cue('tick') };
    }
    case 'undo': {
      if (s.smashed || !s.wall.length) return s;
      const w = s.wall.slice(0, -1);
      return { ...s, wall: w, buttons: buttons(s.tiles, w), fx: quiet };
    }
    case 'smash': {
      if (s.smashed || s.wall.length !== 4) return s;
      const bad = s.wall.filter((t) => t.weak);
      if (bad.length)
        return {
          ...s,
          smashed: true,
          say: `Crunch! "${bad[0].word}" broke because ${bad[0].weak}. Swap the orange blocks for random words.`,
          buttons: [{ label: 'Fix my wall', action: { type: 'fix' } }],
          fx: cue('hmm'),
        };
      return {
        ...s,
        smashed: true,
        say: "Clang! The wall held. Don't use this exact one, though. Invent your own secret words.",
        buttons: [{ label: 'Build another', action: { type: 'again' } }],
        fx: winning(),
      };
    }
    case 'fix': {
      const w = s.wall.filter((t) => !t.weak);
      return { ...s, wall: w, smashed: false, buttons: buttons(s.tiles, w), fx: quiet };
    }
    case 'again':
      return start(rng);
  }
}
