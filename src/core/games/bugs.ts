// Bug squad (Lulu). Ported from legacy lulu.html start() and the screen clicks.
// The game is timed, but the reducer never sets timers. The app drives it:
//   start → every `speed` ms: spawn (21 times) → each thing leaves STAY × speed ms after it
//   appeared (expire) → STAY × speed ms after the last wait: finish.
// See runTimeline() for the exact order, which the tests use too.
import { BUG_REPLIES } from '@/content/lulu';
import { cue, quiet, winning, type GameState } from '../game';
import { defaultRng, pick, shuffle, type Rng } from '../random';

export const CELLS = 9;
export const BUGS = 15;
export const HELPERS = 6;
export const SPEEDS = { slow: 1500, fast: 850 } as const;
/** Each bug or helper stays for this many times the speed */
export const STAY = 1.7;
export const BUGS_TO_WIN = 10;
export const HELPER_TAPS_ALLOWED = 2;

export type Speed = keyof typeof SPEEDS;
export type Thing = 'bug' | 'help';
export interface Cell {
  thing: Thing | null;
  /** still on screen after a tap until it leaves: 'hit' (bug) or 'oops' (helper) */
  tapped: 'hit' | 'oops' | null;
  /** which drawing: bug colour 0–2, or helper icon 0–1 */
  look: number;
}
export type BugsAction =
  | { type: 'start'; speed: Speed }
  | { type: 'spawn' }
  | { type: 'expire'; cell: number }
  | { type: 'tap'; cell: number }
  | { type: 'finish' };

export interface BugsState extends GameState {
  running: boolean;
  speed: Speed | null;
  queue: Thing[];
  cells: Cell[];
  squashed: number;
  mistakes: number;
  /** the cell the last spawn used, so the app can schedule its expire */
  spawned: number | null;
}

const empty = (): Cell => ({ thing: null, tapped: null, look: 0 });

export const start = (): BugsState => ({
  running: false,
  speed: null,
  queue: [],
  cells: Array.from({ length: CELLS }, empty),
  squashed: 0,
  mistakes: 0,
  spawned: null,
  say: 'Ready to protect my tablet? Pick a speed to start.',
  fx: quiet,
});

export const counter = (s: BugsState) => `Bugs squashed: ${s.squashed} of ${BUGS}`;
export const cellLabel = (c: Cell) => (!c.thing && !c.tapped ? 'Empty' : c.thing === 'bug' || c.tapped === 'hit' ? 'Bug' : 'Helper');

/** A cell is free when nothing is drawn in it (a tapped thing stays drawn until it leaves). */
const free = (c: Cell) => !c.thing && !c.tapped;

export function act(s: BugsState, a: BugsAction, rng: Rng = defaultRng): BugsState {
  switch (a.type) {
    case 'start':
      if (s.running) return s;
      return {
        ...start(),
        running: true,
        speed: a.speed,
        queue: shuffle([...Array(BUGS).fill('bug'), ...Array(HELPERS).fill('help')] as Thing[], rng),
        say: 'Here they come!',
      };
    case 'spawn': {
      if (!s.running || !s.queue.length) return { ...s, spawned: null, fx: quiet };
      const [thing, ...queue] = s.queue;
      const open = s.cells.map((c, i) => (free(c) ? i : -1)).filter((i) => i >= 0);
      const cell = open[pick(open.length, rng)]; // legacy draws a random number even when no cell is free
      if (cell === undefined) return { ...s, queue, spawned: null, fx: quiet };
      const look = thing === 'bug' ? pick(3, rng) : pick(2, rng);
      return { ...s, queue, spawned: cell, cells: s.cells.map((c, i) => (i === cell ? { thing, tapped: null, look } : c)), fx: quiet };
    }
    case 'expire':
      return { ...s, spawned: null, cells: s.cells.map((c, i) => (i === a.cell ? empty() : c)), fx: quiet };
    case 'tap': {
      const c = s.cells[a.cell];
      if (!c.thing) return { ...s, fx: quiet };
      const bug = c.thing === 'bug';
      const squashed = s.squashed + (bug ? 1 : 0);
      const mistakes = s.mistakes + (bug ? 0 : 1);
      return {
        ...s,
        squashed,
        mistakes,
        cells: s.cells.map((x, i) => (i === a.cell ? { ...x, thing: null, tapped: bug ? 'hit' : 'oops' } : x)),
        say: bug ? BUG_REPLIES[squashed % BUG_REPLIES.length] : 'Oops! Locks and updates are helpers. Leave them on.',
        fx: cue(bug ? 'tick' : 'hmm'),
      };
    }
    case 'finish': {
      if (!s.running) return s;
      const ok = s.squashed >= BUGS_TO_WIN && s.mistakes <= HELPER_TAPS_ALLOWED;
      const say = ok
        ? `You squashed ${s.squashed} bugs! My tablet is safe and healthy.`
        : s.mistakes > HELPER_TAPS_ALLOWED
          ? `You squashed ${s.squashed} bugs but tapped ${s.mistakes} helpers. Let them stay next time.`
          : `You squashed ${s.squashed} bugs. Get ${BUGS_TO_WIN} to win the leaf. Try the slow speed!`;
      return { ...s, running: false, say, fx: ok ? winning() : cue('hmm') };
    }
  }
}

/**
 * When things happen after "start", in ms, as the legacy page ran them:
 * - spawn number k (0 to 20) at k × ms. Spawn 0 happens straight away, with "start".
 * - each spawned thing expires `stay` ms after its spawn.
 * - the game finishes at `finishAt`, which is after the last thing has gone.
 */
export function timeline(speed: Speed) {
  const ms = SPEEDS[speed];
  const things = BUGS + HELPERS;
  return { ms, things, stay: ms * STAY, spawnAt: (k: number) => k * ms, finishAt: things * ms + ms * STAY };
}
