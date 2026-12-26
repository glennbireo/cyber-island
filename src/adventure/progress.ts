// How far a child has got in the open game, from 0 to 1, read from the game's own state. The
// scene shows it: blocks stack up, lights come on, scam fish swim away. It changes no rules.
import { APPS } from '@/content/koki';
import { NAMES, SECRET, TRICK, VAULT } from '@/content/tuk';
import type { GameState } from '@/core/game';
import type { AppsState } from '@/core/games/apps';
import type { BalanceState } from '@/core/games/balance';
import { BUGS_TO_WIN, type BugsState } from '@/core/games/bugs';
import type { FakeState } from '@/core/games/fake';
import type { KindState } from '@/core/games/kind';
import type { NamesState } from '@/core/games/names';
import type { PhotoState } from '@/core/games/photo';
import type { RumourState } from '@/core/games/rumour';
import type { SecretState } from '@/core/games/secret';
import type { SwitchesState } from '@/core/games/switches';
import type { TrickState } from '@/core/games/trick';
import type { VaultState } from '@/core/games/vault';
import { PHOTO_CLUES } from '@/content/koki';
import type { GameId } from '@/state/app';

/** A quiz fills up as right answers come in; `enough` is the score that wins it. */
const quiz = (enough: number) => (s: GameState) => (s as FakeState).score / enough;

const PROGRESS: Record<GameId, (s: GameState) => number> = {
  chat: quiz(6),
  names: (s) => {
    const { name, fixed } = s as NamesState;
    return (name + fixed.length / NAMES[name].filter((p) => p.leak).length) / NAMES.length;
  },
  vault: (s) => {
    // Only blocks that would hold: weak ones never go up in the scene
    const strong = (s as VaultState).wall.filter((b) => VAULT.some((v) => v.word === b.word && !v.weak));
    return strong.length / 4;
  },
  trick: (s) => (s as TrickState).found.length / TRICK.filter((t) => t.clue).length,
  switches: (s) => (s as SwitchesState).on.filter(Boolean).length / (s as SwitchesState).on.length,
  secret: (s) => ((s as SecretState).part / SECRET.length) * 0.9,
  fake: quiz(4),
  photo: (s) => (s as PhotoState).found.length / PHOTO_CLUES.length,
  kind: (s) => (s as KindState).mood / 4,
  pond: quiz(5),
  apps: (s) => ((s as AppsState).app + ((s as AppsState).locked ? 1 : 0)) / APPS.length,
  trail: quiz(6),
  rumour: (s) => Math.min(0.9, (s as RumourState).town.filter((p) => p === 2).length / 8),
  circles: quiz(5),
  balance: (s) => ((s as BalanceState).day.length / 6) * 0.9,
  bugs: (s) => (s as BugsState).squashed / BUGS_TO_WIN,
};

export const progress = (game: GameId, s: GameState) => (s.fx.won ? 1 : Math.min(1, Math.max(0, PROGRESS[game](s))));
