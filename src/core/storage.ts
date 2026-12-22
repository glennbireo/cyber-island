/**
 * Somewhere to keep small strings. The web app passes a localStorage adapter (src/lib/storage.ts);
 * tests use memoryStore(). Every method may throw (private browsing, full storage): callers catch.
 */
export interface KeyValueStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export function memoryStore(initial: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    get: (k) => (k in data ? data[k] : null),
    set: (k, v) => void (data[k] = v),
    remove: (k) => void delete data[k],
  };
}
