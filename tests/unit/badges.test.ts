import { describe, expect, it } from 'vitest';
import { addBadge, clearAllBadges, isComplete, readAllBadges, readBadges, tally, writeBadges } from '@/core/badges';
import { memoryStore, type KeyValueStore } from '@/core/storage';
import { pick, shuffle } from '@/core/random';

describe('badges', () => {
  it('uses the legacy storage keys and JSON arrays', () => {
    const store = memoryStore();
    addBadge(store, 'tuk', 'vault');
    addBadge(store, 'tuk', 'chat');
    addBadge(store, 'tuk', 'vault');
    addBadge(store, 'koki', 'pond');
    addBadge(store, 'lulu', 'bugs');
    expect(store.data).toEqual({ 'tuk-shields': '["vault","chat"]', 'koki-feathers': '["pond"]', 'lulu-leaves': '["bugs"]' });
  });

  it('drops unknown ids and ignores broken data, as legacy did', () => {
    const store = memoryStore({
      'tuk-shields': '["chat","not-a-game","vault"]',
      'koki-feathers': '{broken json',
      'lulu-leaves': '["chat"]',
    });
    expect(readAllBadges(store)).toEqual({ tuk: ['chat', 'vault'], koki: [], lulu: [] });
    expect(readBadges(memoryStore({ 'tuk-shields': '"chat"' }), 'tuk')).toEqual([]);
    expect(readBadges(memoryStore({ 'tuk-shields': 'null' }), 'tuk')).toEqual([]);
  });

  it('"Clear all badges" removes the keys; "Clear my shields" saves an empty list', () => {
    const store = memoryStore({ 'tuk-shields': '["chat"]', 'koki-feathers': '["fake"]', other: 'kept' });
    writeBadges(store, 'tuk', []);
    expect(store.data['tuk-shields']).toBe('[]');
    clearAllBadges(store);
    expect(store.data).toEqual({ other: 'kept' });
  });

  it('carries on when storage throws', () => {
    const broken: KeyValueStore = {
      get: () => {
        throw new Error('blocked');
      },
      set: () => {
        throw new Error('blocked');
      },
      remove: () => {
        throw new Error('blocked');
      },
    };
    expect(readBadges(broken, 'tuk')).toEqual([]);
    expect(() => addBadge(broken, 'tuk', 'chat')).not.toThrow();
    expect(() => clearAllBadges(broken)).not.toThrow();
  });

  it('tallies islands and the Cyber Hero certificate', () => {
    const won = { tuk: ['chat', 'names', 'vault', 'trick', 'switches', 'secret'], koki: ['fake'], lulu: [] };
    expect(tally(won, 'tuk')).toEqual([6, 6]);
    expect(tally(won, 'koki')).toEqual([1, 5]);
    expect(tally(won, 'all')).toEqual([7, 16]);
    expect(isComplete(won, 'tuk')).toBe(true);
    expect(isComplete(won, 'all')).toBe(false);
  });
});

describe('random', () => {
  it('shuffles like the legacy mix()', () => {
    // the legacy mix(), copied from tuk.html
    const mix = <T>(a: T[], r: () => number) => {
      a = [...a];
      for (let i = a.length; i > 1;) {
        const j = (r() * i--) | 0;
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    const seeded = () => {
      let x = 42;
      return () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
    };
    const list = [...'abcdefghij'];
    expect(shuffle(list, seeded())).toEqual(mix(list, seeded()));
    expect(shuffle(list, () => 0.999999)).toEqual(list); // the golden tests rely on this
    expect(list).toEqual([...'abcdefghij']); // the input is not changed
  });

  it('picks like Math.random()*n|0', () => {
    expect(pick(3, () => 0.999999)).toBe(2);
    expect(pick(4, () => 0)).toBe(0);
  });

  it('uses Math.random when no source is given', () => {
    const real = Math.random;
    Math.random = () => 0.999999;
    try {
      expect(shuffle([1, 2, 3])).toEqual([1, 2, 3]);
    } finally {
      Math.random = real;
    }
  });
});
