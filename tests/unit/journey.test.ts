import { describe, expect, it } from 'vitest';
import { ISLANDS, gameIds } from '@/content/islands';
import { INTROS } from '@/content/intros';
import type { Badges } from '@/core/badges';
import { nextIsland, nextStop, stopStates, suggestedIsland } from '@/core/journey';

const none: Badges = { tuk: [], koki: [], lulu: [] };
const all: Badges = { tuk: gameIds('tuk'), koki: gameIds('koki'), lulu: gameIds('lulu') };

describe('nextStop', () => {
  it("leads through each island's games in order", () => {
    for (const { id } of ISLANDS) {
      const badges = { ...none, [id]: [] as string[] };
      const order: string[] = [];
      for (let g = nextStop(badges, id); g; g = nextStop(badges, id)) {
        order.push(g);
        badges[id] = [...badges[id], g];
      }
      expect(order).toEqual(gameIds(id));
    }
  });
  it('fills the gaps left by badges won in the simple version, in any order', () => {
    expect(nextStop({ ...none, tuk: ['vault', 'chat'] }, 'tuk')).toBe('names');
  });
});

it('stopStates marks one next stop, and none on a finished island', () => {
  expect(stopStates({ ...none, tuk: ['chat', 'trick'] }, 'tuk').map((s) => s.state)).toEqual([
    'done',
    'next',
    'later',
    'done',
    'later',
    'later',
  ]);
  expect(stopStates(all, 'koki').every((s) => s.state === 'done')).toBe(true);
});

it('nextIsland goes round to unfinished islands, and ends when all are finished', () => {
  expect(nextIsland({ ...none, tuk: all.tuk }, 'tuk')).toBe('koki');
  expect(nextIsland({ ...none, lulu: all.lulu }, 'lulu')).toBe('tuk');
  expect(nextIsland({ ...all, koki: [] }, 'lulu')).toBe('koki');
  expect(nextIsland(all, 'lulu')).toBeNull();
});

it('suggestedIsland prefers one already begun', () => {
  expect(suggestedIsland(none)).toBe('tuk');
  expect(suggestedIsland({ ...none, lulu: ['trail'] })).toBe('lulu');
  expect(suggestedIsland(all)).toBeNull();
});

it('every game has an introduction', () => {
  expect(Object.keys(INTROS)).toEqual(ISLANDS.flatMap((i) => gameIds(i.id)));
});
