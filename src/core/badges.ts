import { ISLANDS, gameIds, island, type CertificateId, type IslandId } from '@/content/islands';
import type { KeyValueStore } from './storage';

/** Badges won on each island, as game ids in the order they were won. */
export type Badges = Record<IslandId, string[]>;

/**
 * Reads an island's badges as the legacy pages did: a JSON array of game ids under the
 * island's storage key. Unknown ids are dropped, and broken or missing data means none.
 */
export function readBadges(store: KeyValueStore, id: IslandId): string[] {
  const known = gameIds(id);
  try {
    const raw = JSON.parse(store.get(island(id).storageKey) ?? 'null');
    return Array.isArray(raw) ? raw.filter((g) => known.includes(g)) : [];
  } catch {
    return [];
  }
}

export const readAllBadges = (store: KeyValueStore): Badges =>
  Object.fromEntries(ISLANDS.map((i) => [i.id, readBadges(store, i.id)])) as Badges;

/** Saves an island's badges. Errors are ignored, as in legacy: the game goes on. */
export function writeBadges(store: KeyValueStore, id: IslandId, won: string[]) {
  try {
    store.set(island(id).storageKey, JSON.stringify(won));
  } catch {
    // storage may be full or blocked
  }
}

/** Adds a badge if it is new. Returns the island's badges afterwards. */
export function addBadge(store: KeyValueStore, id: IslandId, game: string): string[] {
  const won = readBadges(store, id);
  if (!won.includes(game)) {
    won.push(game);
    writeBadges(store, id, won);
  }
  return won;
}

/** "Clear all badges" on the grown-ups page: removes every island's key. */
export function clearAllBadges(store: KeyValueStore) {
  for (const i of ISLANDS) {
    try {
      store.remove(i.storageKey);
    } catch {
      // ignore
    }
  }
}

/** [games won, games in total] for one island or for all of them ("all"). */
export function tally(badges: Badges, k: CertificateId): [number, number] {
  if (k === 'all') return [Object.values(badges).flat().length, ISLANDS.reduce((n, i) => n + i.games.length, 0)];
  return [badges[k].length, island(k).games.length];
}

export const isComplete = (badges: Badges, k: CertificateId) => {
  const [won, total] = tally(badges, k);
  return won >= total;
};
