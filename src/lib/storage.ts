import type { KeyValueStore } from '@/core/storage';

/**
 * The browser's localStorage, behind the KeyValueStore interface. Badges are the only
 * thing kept here. Never store a child's name (CLAUDE.md). Calls may throw in private
 * browsing or when storage is blocked; src/core/badges.ts catches them.
 */
export const localStore: KeyValueStore = {
  get: (key) => window.localStorage.getItem(key),
  set: (key, value) => window.localStorage.setItem(key, value),
  remove: (key) => window.localStorage.removeItem(key),
};
