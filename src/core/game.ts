/**
 * Shared shape of the 16 games. Each game in src/core/games/ is a pure reducer:
 *   start(rng?) → state, and act(state, action, rng?) → new state.
 * A state holds everything its screen shows, plus the effects of the last action:
 * the sounds to play and whether the game was just won (so the app adds the badge).
 * The reducers never touch the page, storage, timers or sound themselves.
 */

/** The three legacy sounds: a happy chord, a low "hmm" and a short tick. */
export type Cue = 'yay' | 'hmm' | 'tick';

export interface Effects {
  cues: Cue[];
  /** True when this action won the game. The app then calls addBadge. */
  won: boolean;
}

export const quiet: Effects = { cues: [], won: false };
export const cue = (...cues: Cue[]): Effects => ({ cues, won: false });
/** Legacy win() played "yay" itself, after any sound the game had already played. */
export const winning = (e: Effects = quiet): Effects => ({ cues: [...e.cues, 'yay'], won: true });

/** A button the game offers. `two` is the legacy secondary style (used for Undo). */
export interface Button<A> {
  label: string;
  action: A;
  two?: boolean;
}

export interface GameState {
  /** What the island character says (the aria-live line) */
  say: string;
  fx: Effects;
}
