// The adventure's order of play, worked out from the badges alone, so badges won in the simple
// version count too. Any island can be visited first; the games on an island go in order.
import { ISLANDS, gameIds, type IslandId } from '@/content/islands';
import { isComplete, type Badges } from './badges';

/** done: its badge is won. next: the one to play now. later: waits its turn. */
export type StopState = 'done' | 'next' | 'later';

/** The first game on an island without a badge, or null when the island is finished. */
export const nextStop = (badges: Badges, id: IslandId): string | null => gameIds(id).find((g) => !badges[id].includes(g)) ?? null;

export function stopStates(badges: Badges, id: IslandId): { game: string; state: StopState }[] {
  const next = nextStop(badges, id);
  return gameIds(id).map((game) => ({ game, state: badges[id].includes(game) ? 'done' : game === next ? 'next' : 'later' }));
}

/** The next unfinished island after `from`, going round to the start, or null when all are finished. */
export function nextIsland(badges: Badges, from: IslandId): IslandId | null {
  const ids = ISLANDS.map((i) => i.id);
  const at = ids.indexOf(from);
  return [...ids.slice(at + 1), ...ids.slice(0, at)].find((id) => !isComplete(badges, id)) ?? null;
}

/** The island to point a child to at the harbour: one already begun, else the first unfinished one. */
export function suggestedIsland(badges: Badges): IslandId | null {
  const open = ISLANDS.map((i) => i.id).filter((id) => !isComplete(badges, id));
  return open.find((id) => badges[id].length > 0) ?? open[0] ?? null;
}
