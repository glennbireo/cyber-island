// Lulu's treehouse: a great tree with a house in it, on a purple hill, with five stops.
import { BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, RingGeometry, SphereGeometry, TorusGeometry } from 'three';
import { Lulu } from '../guides/lulu';
import type { IslandPlan } from '../world/island';
import { SHAPE } from '../world/island';
import { COLOURS, person, rock, tree } from '../world/shapes';

export const LULU: IslandPlan = {
  id: 'lulu',
  x: -21,
  z: -115,
  shape: { ...SHAPE, peak: 3 },
  hill: COLOURS.luluHill,
  guide: (m) => new Lulu(m),
  tall: 19,
  scenery(b, at) {
    const [x, y, z] = at(0, 0);
    b.add(new CylinderGeometry(0.9, 1.5, 8, 12), COLOURS.trunk, { p: [x, y + 3.6, z] })
      .add(new SphereGeometry(3.4, 16, 12), COLOURS.leaf, { p: [x, y + 10.2, z - 0.6] })
      .add(new SphereGeometry(2.4, 14, 10), COLOURS.grassDark, { p: [x - 2.8, y + 8.7, z - 0.6] })
      .add(new SphereGeometry(2.4, 14, 10), COLOURS.grassDark, { p: [x + 2.8, y + 8.7, z - 0.6] })
      .add(new CylinderGeometry(2.5, 2.5, 0.3, 14), COLOURS.woodDark, { p: [x, y + 4.6, z + 0.8] })
      .add(new BoxGeometry(2.5, 1.9, 2), COLOURS.wood, { p: [x, y + 5.7, z + 1.3] })
      .add(new ConeGeometry(2.2, 1.3, 4), COLOURS.luluDark, { p: [x, y + 7.2, z + 1.3], r: [0, Math.PI / 4, 0] })
      .add(new CircleGeometry(0.42, 14), COLOURS.sun, { p: [x, y + 5.8, z + 2.32] });
    for (let i = 0; i < 6; i++) b.add(new BoxGeometry(0.9, 0.1, 0.12), COLOURS.cream, { p: [x, y + 0.6 + i * 0.7, z + 1.75 - i * 0.06] });
    tree(b, ...at(-6, 1.5), 2.6);
    tree(b, ...at(5.8, -3), 3, COLOURS.grassDark);
    tree(b, ...at(-3.5, -6), 2.8, COLOURS.grassDark);
    tree(b, ...at(5, 5), 2.2);
    rock(b, ...at(13.5, 5.5), 0.9, 0.9);
    rock(b, ...at(-9, -11.5), 1.2, 0.2);
  },
  stops: [
    {
      // A sandy trail. The red footprints wash away.
      game: 'trail',
      build(b) {
        b.add(new CircleGeometry(1, 24), COLOURS.path, { p: [0, 0.04, 0.2], r: [-Math.PI / 2, 0, 0], s: [2.3, 1.7, 1] })
          .add(new CylinderGeometry(0.07, 0.09, 1.9, 6), COLOURS.woodDark, { p: [0.2, 0.95, -1.2] })
          .add(new BoxGeometry(1.7, 0.7, 0.14), COLOURS.wood, { p: [0.2, 1.8, -1.15] })
          .add(new SphereGeometry(1, 8, 6), COLOURS.navy, { p: [0, 1.75, -1.06], s: [0.16, 0.22, 0.05] })
          .add(new SphereGeometry(1, 8, 6), COLOURS.navy, { p: [0.42, 1.87, -1.06], s: [0.16, 0.22, 0.05] });
      },
      pieces: {
        mode: 'shrink',
        shape: (b) =>
          b
            .add(new SphereGeometry(1, 10, 6), COLOURS.hot, { s: [0.2, 0.07, 0.31] })
            .add(new SphereGeometry(1, 8, 6), COLOURS.hot, { p: [0, 0, -0.36], s: [0.13, 0.06, 0.12] }),
        at: [-1.6, -1, -0.4, 0.2, 0.8, 1.4].map((x, i) => ({ p: [x, 0.1, i % 2 ? 0.55 : -0.05], r: [0, -1.4, 0] })),
      },
    },
    {
      // A rope bridge. Careful people stand on it, and the rumour can't cross.
      game: 'rumour',
      build(b) {
        b.add(new BoxGeometry(5, 0.05, 1.5), COLOURS.water, { p: [0, 0.05, 0] });
        for (let i = 0; i < 9; i++)
          b.add(new BoxGeometry(0.44, 0.1, 1.1), i % 2 ? COLOURS.wood : COLOURS.woodDark, {
            p: [-2 + i * 0.5, 0.62 - 0.35 * Math.cos((i - 4) * 0.36), 0],
          });
        for (const x of [-2.2, 2.2])
          for (const z of [-0.6, 0.6]) b.add(new CylinderGeometry(0.09, 0.11, 1.5, 7), COLOURS.trunk, { p: [x, 0.75, z] });
      },
      pieces: {
        mode: 'grow',
        shape: (b) => person(b, 0, 0, COLOURS.green, 0.95),
        at: [{ p: [-1.2, 0.35, 0] }, { p: [-0.4, 0.3, 0] }, { p: [0.4, 0.3, 0] }, { p: [1.2, 0.35, 0] }],
      },
    },
    {
      // Three rings of stepping stones. People find the right ring.
      game: 'circles',
      build(b) {
        for (const [inner, outer, c, y] of [
          [0, 0.75, COLOURS.mint, 0.12],
          [0.85, 1.5, COLOURS.sun, 0.08],
          [1.6, 2.25, COLOURS.pink, 0.05],
        ] as const)
          b.add(new RingGeometry(inner, outer, 28), c, { p: [0, y, 0], r: [-Math.PI / 2, 0, 0] });
      },
      pieces: {
        mode: 'grow',
        shape: (b) => person(b, 0, 0, COLOURS.blue, 0.85),
        at: [
          { p: [-0.25, 0.12, 0] },
          { p: [0.4, 0.12, 0.1] },
          { p: [-1.15, 0.08, 0.3] },
          { p: [1.1, 0.08, -0.5] },
          { p: [0.4, 0.05, -1.9] },
        ],
      },
    },
    {
      // A sun-and-moon wheel. Its lamps come on round the rim as the day fills up.
      game: 'balance',
      build(b) {
        b.add(new CylinderGeometry(0.1, 0.16, 2.6, 8), COLOURS.woodDark, { p: [0, 1.2, -0.2] })
          .add(new TorusGeometry(1.35, 0.1, 8, 28), COLOURS.luluDark, { p: [0, 2.3, 0] })
          .add(new CircleGeometry(1.3, 24, 0, Math.PI), COLOURS.sky, { p: [0, 2.3, -0.02] })
          .add(new CircleGeometry(1.3, 24, Math.PI, Math.PI), COLOURS.navy, { p: [0, 2.3, -0.02] })
          .add(new SphereGeometry(0.34, 12, 10), COLOURS.sun, { p: [0, 2.95, 0.05], s: [1, 1, 0.4] })
          .add(new SphereGeometry(0.3, 12, 10), COLOURS.cream, { p: [0, 1.65, 0.05], s: [1, 1, 0.4] });
      },
      pieces: {
        mode: 'grow',
        shape: (b) => b.add(new SphereGeometry(0.21, 10, 8), COLOURS.sun),
        at: [0, 1, 2, 3, 4, 5].map((i) => ({ p: [Math.sin((i * Math.PI) / 3) * 1.35, 2.3 + Math.cos((i * Math.PI) / 3) * 1.35, 0.1] })),
      },
    },
    {
      // Lulu's big tablet. The bugs scurry off it.
      game: 'bugs',
      build(b) {
        b.add(new BoxGeometry(3, 2.2, 0.2), COLOURS.navy, { p: [0, 1.6, 0], r: [-0.12, 0, 0] })
          .add(new BoxGeometry(2.7, 1.9, 0.06), COLOURS.sky, { p: [0, 1.61, 0.1], r: [-0.12, 0, 0] })
          .add(new BoxGeometry(3.3, 0.5, 0.9), COLOURS.wood, { p: [0, 0.25, -0.05] });
      },
      pieces: {
        mode: 'shrink',
        shape: (b) => {
          b.add(new SphereGeometry(0.24, 10, 8), COLOURS.hot, { s: [1, 1.2, 0.6] }).add(new SphereGeometry(0.13, 8, 6), COLOURS.navy, {
            p: [0, 0.3, 0.02],
          });
          for (const y of [-0.12, 0.08]) b.add(new BoxGeometry(0.72, 0.05, 0.05), COLOURS.navy, { p: [0, y, 0] });
        },
        at: [
          { p: [-0.95, 2.1, 0.12], r: [0, 0, 0.5] },
          { p: [0.1, 2.15, 0.12], r: [0, 0, -0.3] },
          { p: [1, 1.9, 0.14], r: [0, 0, 1] },
          { p: [-0.5, 1.3, 0.24], r: [0, 0, -0.8] },
          { p: [0.6, 1.2, 0.26], r: [0, 0, 0.3] },
        ],
      },
    },
  ],
};
