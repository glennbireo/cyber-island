// The app's state, outside React, so it lives as long as the page does. It does the jobs
// the legacy shell and its hidden island iframes did:
// - badges (localStorage), and the certificate that opens 2.6 s after an island is finished
// - each island's game states and sound switch, kept while the child visits other islands
// - the Bug squad timers, which keep running on another page, as they did in a hidden iframe
// Components read it with useApp() and change it only through the functions below.
import { useSyncExternalStore } from 'react';
import { ISLANDS, island, type CertificateId, type IslandId } from '@/content/islands';
import { isComplete, readAllBadges, writeBadges, clearAllBadges, type Badges } from '@/core/badges';
import type { GameState } from '@/core/game';
import { parseHash, type Route } from '@/core/route';
import * as chat from '@/core/games/chat';
import * as names from '@/core/games/names';
import * as vault from '@/core/games/vault';
import * as trick from '@/core/games/trick';
import * as switches from '@/core/games/switches';
import * as secret from '@/core/games/secret';
import * as fake from '@/core/games/fake';
import * as photo from '@/core/games/photo';
import * as kind from '@/core/games/kind';
import * as pond from '@/core/games/pond';
import * as apps from '@/core/games/apps';
import * as trail from '@/core/games/trail';
import * as rumour from '@/core/games/rumour';
import * as circles from '@/core/games/circles';
import * as balance from '@/core/games/balance';
import * as bugs from '@/core/games/bugs';
import { localStore } from '@/lib/storage';
import { play as playCue, startAudio } from '@/lib/sound';

export const GAMES = { chat, names, vault, trick, switches, secret, fake, photo, kind, pond, apps, trail, rumour, circles, balance, bugs };
export type GameId = keyof typeof GAMES;
type AnyGame = { start: () => GameState; act: (s: GameState, a: unknown) => GameState };

const ISLAND_OF = Object.fromEntries(ISLANDS.flatMap((i) => i.games.map((g) => [g.id, i.id]))) as Record<GameId, IslandId>;

/** What a legacy island iframe held while it was loaded */
interface IslandRun {
  sound: boolean;
  games: Record<string, GameState>;
}

export interface AppState {
  /** false until the hash and badges have been read in the browser */
  ready: boolean;
  route: Route;
  /** goes up on every route change, so the same link again scrolls again */
  visit: number;
  /** where to scroll after this visit: a game id, a saved position, or null to stay */
  scroll: string | number | null;
  badges: Badges;
  islands: Partial<Record<IslandId, IslandRun>>;
  /** the open certificate dialog; n changes every time it opens */
  cert: { id: CertificateId; n: number } | null;
  /** "All badges cleared." on the grown-ups page */
  wiped: boolean;
}

const initial: AppState = {
  ready: false,
  route: { view: 'home' },
  visit: 0,
  scroll: null,
  badges: { tuk: [], koki: [], lulu: [] },
  islands: {},
  cert: null,
  wiped: false,
};

let state = initial;
const listeners = new Set<() => void>();
const set = (patch: Partial<AppState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const getState = () => state;

export function useApp<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(initial),
  );
}

// ---- routes -------------------------------------------------------------------------

const scrolls: Partial<Record<IslandId, number>> = {};

const newIsland = (k: IslandId): IslandRun => ({
  sound: false,
  games: Object.fromEntries(island(k).games.map((g) => [g.id, (GAMES[g.id as GameId] as unknown as AnyGame).start()])),
});

/** Shows the page for the current hash, as the legacy route() did. */
export function route() {
  const r = parseHash(location.hash);
  const prev = state.route;
  const sameIsland = prev.view === 'island' && r.view === 'island' && prev.island === r.island;
  if (prev.view === 'island' && !sameIsland) scrolls[prev.island] = window.scrollY;
  let islands = state.islands;
  let scroll: AppState['scroll'] = null;
  if (r.view === 'island') {
    if (!islands[r.island]) islands = { ...islands, [r.island]: newIsland(r.island) };
    scroll = r.game ?? (sameIsland ? null : (scrolls[r.island] ?? 0));
  }
  set({ route: r, visit: state.visit + 1, scroll, islands });
}

let started = false;
/** Reads the badges and the hash, then follows hash changes. Safe to call twice. */
export function startApp() {
  if (started) {
    // back from the adventure, which leaves the route as it was
    if (adventure) route();
    adventure = null;
    return;
  }
  adventure = null;
  started = true;
  set({ badges: readAllBadges(localStore), ready: true });
  route();
  // the back and forward buttons, and hashes typed or set from outside
  addEventListener('hashchange', route);
  // Each island remembers where the child was, as its iframe did, so the browser mustn't
  // put the scroll back itself.
  history.scrollRestoration = 'manual';
  // Shell links (#tuk, #home …) change the hash without the browser's jump to an element
  // with that id, which would lose the island's place before route() could save it. A tap on
  // the same link again still routes, so a game link scrolls to its game again.
  // Island links (#chat, #top) are handled by the island.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a || a.closest('[data-island]')) return;
    e.preventDefault();
    if (a.hash !== location.hash) history.pushState(null, '', a.hash);
    route();
  });
}

// ---- games, sound and badges ----------------------------------------------------------

export function useGame<K extends GameId>(game: K) {
  type G = (typeof GAMES)[K];
  const s = useApp((st) => st.islands[ISLAND_OF[game]]?.games[game]) as ReturnType<G['start']>;
  const dispatch = (a: Parameters<G['act']>[1]) => act(game, a);
  return [s, dispatch] as const;
}

/** Runs a game action: new state, its sounds, and the badge if it was won. */
export function act(game: GameId, action: unknown) {
  const k = ISLAND_OF[game];
  const run = state.islands[k];
  if (!run) return;
  const prev = run.games[game];
  const next = (GAMES[game] as unknown as AnyGame).act(prev, action);
  if (next === prev) return;
  set({ islands: { ...state.islands, [k]: { ...run, games: { ...run.games, [game]: next } } } });
  if (run.sound) next.fx.cues.forEach(playCue);
  if (next.fx.won) win(k, game);
  adventure?.(game, next);
}

function win(k: IslandId, game: string) {
  const won = state.badges[k];
  if (won.includes(game)) return;
  const was = isComplete(state.badges, k);
  const badges = { ...state.badges, [k]: [...won, game] };
  writeBadges(localStore, k, badges[k]);
  set({ badges });
  // finishing the last game asks for a name, after a moment to read the result
  if (!adventure && !was && isComplete(badges, k))
    setTimeout(() => {
      const r = state.route;
      if (r.view === 'island' && r.island === k) openCert(k);
    }, 2600);
}

export function toggleSound(k: IslandId) {
  const run = state.islands[k];
  if (!run) return;
  let on = !run.sound;
  if (!startAudio()) on = false;
  set({ islands: { ...state.islands, [k]: { ...run, sound: on } } });
  if (on) playCue('yay');
}

/** "Clear my shields" in Tuk's footer: that island's badges only. */
export function clearIsland(k: IslandId) {
  writeBadges(localStore, k, []);
  set({ badges: { ...state.badges, [k]: [] } });
}

/** "Clear all badges" on the grown-ups page: every badge, and every half-played game. */
export function clearAll() {
  clearAllBadges(localStore);
  bugsRun++;
  for (const k of Object.keys(scrolls)) delete scrolls[k as IslandId];
  set({ badges: { tuk: [], koki: [], lulu: [] }, islands: {}, wiped: true });
}

// ---- Bug squad ------------------------------------------------------------------------

let bugsRun = 0;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const bugsState = () => state.islands.lulu?.games.bugs as bugs.BugsState | undefined;

/** Starts a round: spawns every `ms`, each thing leaves after 1.7 × ms, as the legacy start() did. */
export async function startBugs(speed: bugs.Speed) {
  if (!bugsState() || bugsState()!.running) return;
  const me = ++bugsRun;
  const t = bugs.timeline(speed);
  act('bugs', { type: 'start', speed });
  for (let k = 0; k < t.things; k++) {
    if (me !== bugsRun) return;
    act('bugs', { type: 'spawn' });
    const cell = bugsState()?.spawned;
    if (cell != null) setTimeout(() => me === bugsRun && act('bugs', { type: 'expire', cell }), t.stay);
    await wait(t.ms);
  }
  await wait(t.stay);
  if (me === bugsRun) act('bugs', { type: 'finish' });
}

// ---- the adventure ----------------------------------------------------------------------
// The 3D adventure (src/adventure) uses the same games and badges, but it has its own way
// around: no hash routes, one game open at a time, and certificates opened by the guides.

type Watcher = (game: GameId, state: GameState) => void;
let adventure: Watcher | null = null;

/** Starts the adventure. `watch` hears every move a child makes in a game. */
export function startAdventure(watch: Watcher) {
  adventure = watch;
  set({ badges: readAllBadges(localStore) });
}

/** Opens a game from its beginning, with or without its sounds. */
export function openGame(game: GameId, sound: boolean) {
  closeGame(game);
  const k = ISLAND_OF[game];
  set({ islands: { ...state.islands, [k]: { ...newIsland(k), sound } } });
}

/** Leaving a game: a Bug squad round mustn't play on where nobody can see it. */
export function closeGame(game: GameId) {
  if (game === 'bugs') bugsRun++;
}

export function setSound(k: IslandId, sound: boolean) {
  const run = state.islands[k];
  if (run) set({ islands: { ...state.islands, [k]: { ...run, sound } } });
}

// ---- certificates ---------------------------------------------------------------------

let certs = 0;
let heroShown = false;

export function openCert(k: CertificateId) {
  if (!isComplete(state.badges, k) || state.cert) return;
  set({ cert: { id: k, n: ++certs } });
}

/** The dialog closed (Close, Escape). With all 16 won, Cyber Hero opens once after an island. */
export function certClosed() {
  const k = state.cert?.id;
  set({ cert: null });
  if (!adventure && k && k !== 'all' && isComplete(state.badges, 'all') && !heroShown) {
    heroShown = true;
    openCert('all');
  }
}
