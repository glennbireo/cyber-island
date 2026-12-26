import { describe, expect, it } from 'vitest';
import { MeshLambertMaterial } from 'three';
import { ISLANDS, gameIds, type IslandId } from '@/content/islands';
import { progress } from '@/adventure/progress';
import { PLANS, route, type Port } from '@/adventure/world/scene';
import { buildIsland } from '@/adventure/world/island';
import { GAMES, type GameId } from '@/state/app';
import type { GameState } from '@/core/game';

it('every game has a stop on its own island, in the order it is played', () => {
  expect(PLANS.map((p) => p.id)).toEqual(ISLANDS.map((i) => i.id));
  for (const p of PLANS) expect(p.stops.map((s) => s.game)).toEqual(gameIds(p.id));
});

describe('boat trips', () => {
  const ports: Port[] = ['home', 'tuk', 'koki', 'lulu'];
  for (const from of ports)
    for (const to of ports.filter((p) => p !== from))
      it(`${from} to ${to} never crosses an island`, () => {
        // Leaving and landing touch the beach; everywhere between stays on the water
        for (let k = 0.12; k <= 0.88; k += 0.02) {
          const at = route(from, to).getPointAt(k);
          for (const p of PLANS) expect(Math.hypot(at.x - p.x, at.z - p.z), `${p.id} at ${k.toFixed(2)}`).toBeGreaterThan(18.5);
        }
      });
});

it('a walk between any two stops stays on the sand and ends beside the stop', () => {
  for (const plan of PLANS) {
    const isle = buildIsland(plan, new MeshLambertMaterial());
    let from = isle.beach;
    for (const stop of isle.stops) {
      const path = isle.path(from, stop.guide);
      for (const p of path) {
        const r = Math.hypot(p.x - plan.x, p.z - plan.z);
        expect(r).toBeGreaterThan(plan.shape.hill);
        expect(r).toBeLessThan(plan.shape.sand);
      }
      expect(path.at(-1)!.distanceTo(stop.guide)).toBeLessThan(1e-6);
      from = stop.guide;
    }
  }
});

it('progress starts at nothing, except where the game itself starts further on, and ends full on a win', () => {
  for (const { id } of ISLANDS)
    for (const g of gameIds(id as IslandId) as GameId[]) {
      const s = GAMES[g].start() as GameState;
      const p = progress(g, s);
      expect(p, g).toBeGreaterThanOrEqual(0);
      expect(p, g).toBeLessThan(0.5);
      expect(progress(g, { ...s, fx: { cues: ['yay'], won: true } }), g).toBe(1);
    }
});
