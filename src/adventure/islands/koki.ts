// Koki's lookout: a tall watchtower on a pink hill, with a stop for each of Koki's five games.
import { BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { Koki } from '../guides/koki';
import type { IslandPlan } from '../world/island';
import { SHAPE } from '../world/island';
import { COLOURS, palm, person, rock } from '../world/shapes';

export const KOKI: IslandPlan = {
  id: 'koki',
  x: 19,
  z: -75,
  shape: { ...SHAPE, peak: 3.5 },
  hill: COLOURS.kokiHill,
  guide: (m) => new Koki(m),
  tall: 17,
  scenery(b, at) {
    const [x, y, z] = at(0, 0);
    for (const [dx, dz] of [
      [-1.3, -1.3],
      [1.3, -1.3],
      [-1.3, 1.3],
      [1.3, 1.3],
    ])
      b.add(new CylinderGeometry(0.16, 0.2, 6.5, 7), COLOURS.woodDark, { p: [x + dx, y + 3, z + dz] });
    b.add(new BoxGeometry(4, 0.3, 4), COLOURS.wood, { p: [x, y + 6.2, z] })
      .add(new BoxGeometry(2.8, 1.5, 2.8), COLOURS.cream, { p: [x, y + 7.1, z] })
      .add(new BoxGeometry(1.7, 0.7, 0.1), COLOURS.navy, { p: [x, y + 7.3, z + 1.42] })
      .add(new ConeGeometry(2.9, 1.8, 4), COLOURS.kokiDark, { p: [x, y + 8.8, z], r: [0, Math.PI / 4, 0] })
      .add(new SphereGeometry(0.3, 10, 8), COLOURS.sun, { p: [x, y + 9.8, z] });
    palm(b, ...at(-6, 2.5), 4.6, 1, 2.6);
    palm(b, ...at(5.6, -4), 5, 1.1, 0.2);
    palm(b, ...at(5, 4.6), 4.2, 0.9, 0.9);
    rock(b, ...at(-13.4, 5), 1.1, 0.5);
    rock(b, ...at(8, -12), 1.2, 1.4);
    rock(b, ...at(-5, 14.4), 0.7, 0.2);
  },
  stops: [
    {
      // A telescope. A green light comes on for each good spot.
      game: 'fake',
      build(b) {
        for (const a of [0, 2.1, 4.2])
          b.add(new CylinderGeometry(0.06, 0.08, 1.8, 6), COLOURS.woodDark, {
            p: [Math.sin(a) * 0.4, 0.8, Math.cos(a) * 0.4],
            r: [-Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45],
          });
        b.add(new CylinderGeometry(0.34, 0.24, 2.3, 14), COLOURS.kokiDark, { p: [0, 2, 0.2], r: [1.2, 0, 0] })
          .add(new CylinderGeometry(0.38, 0.38, 0.2, 14), COLOURS.sun, { p: [0, 2.42, 1.3], r: [1.2, 0, 0] })
          .add(new BoxGeometry(2.5, 0.24, 0.24), COLOURS.woodDark, { p: [0, 0.3, 1.1] });
      },
      pieces: {
        mode: 'grow',
        shape: (b) =>
          b
            .add(new SphereGeometry(0.24, 12, 8), COLOURS.green)
            .add(new SphereGeometry(0.09, 8, 6), COLOURS.white, { p: [-0.07, 0.09, 0.18] }),
        at: [-0.9, -0.3, 0.3, 0.9].map((x) => ({ p: [x, 0.66, 1.1] })),
      },
    },
    {
      // A photo on an easel. The red clue pins come off one by one.
      game: 'photo',
      build(b) {
        b.add(new BoxGeometry(2.9, 2.1, 0.12), COLOURS.white, { p: [0, 2, 0] })
          .add(new BoxGeometry(2.6, 1.8, 0.05), COLOURS.sky, { p: [0, 2, 0.06] })
          .add(new CircleGeometry(0.75, 16, 0, Math.PI), COLOURS.grass, { p: [-0.5, 1.12, 0.1], s: [1.4, 0.8, 1] })
          .add(new BoxGeometry(0.9, 0.75, 0.04), COLOURS.cream, { p: [0.65, 1.5, 0.1] })
          .add(new ConeGeometry(0.72, 0.5, 4), COLOURS.hot, { p: [0.65, 2.1, 0.1], s: [1, 1, 0.06], r: [0, 0, 0] });
        for (const x of [-1, 1])
          b.add(new CylinderGeometry(0.07, 0.09, 3, 6), COLOURS.woodDark, { p: [x, 1.4, -0.15], r: [-0.08, 0, x * 0.06] });
      },
      pieces: {
        mode: 'shrink',
        shape: (b) => b.add(new SphereGeometry(0.17, 10, 8), COLOURS.hot),
        at: [{ p: [-1, 2.5, 0.16] }, { p: [-0.5, 1.6, 0.16] }, { p: [0.1, 2.6, 0.16] }, { p: [0.65, 1.6, 0.18] }, { p: [1.05, 2.4, 0.16] }],
      },
    },
    {
      // Mia on a village bench. Friends come and stand with her.
      game: 'kind',
      build(b) {
        b.add(new CylinderGeometry(2.1, 2.2, 0.12, 24), COLOURS.path, { p: [0, 0.06, 0] })
          .add(new BoxGeometry(1.5, 0.14, 0.5), COLOURS.wood, { p: [0, 0.4, -0.7] })
          .add(new CylinderGeometry(0.09, 0.12, 3, 7), COLOURS.trunk, { p: [0, 1.5, -1.5] })
          .add(new SphereGeometry(1.25, 14, 10), COLOURS.leaf, { p: [0, 3.5, -1.5] });
        person(b, 0, 0, COLOURS.luluHill, 1.05);
      },
      pieces: {
        mode: 'grow',
        shape: (b) => person(b, 0, 0, COLOURS.sun, 0.95),
        at: [{ p: [-0.95, 0.1, 0.25] }, { p: [0.95, 0.1, 0.25] }, { p: [-1.6, 0.1, -0.5] }, { p: [1.6, 0.1, -0.5] }],
      },
    },
    {
      // A round pond. The scam fish swim away.
      game: 'pond',
      build(b) {
        b.add(new TorusGeometry(1.9, 0.26, 7, 26), COLOURS.rock, { p: [0, 0.14, 0], r: [Math.PI / 2, 0, 0] })
          .add(new CircleGeometry(1.85, 26), COLOURS.water, { p: [0, 0.2, 0], r: [-Math.PI / 2, 0, 0] })
          .add(new CircleGeometry(0.42, 12, 0.4, 5.5), COLOURS.grassDark, { p: [-1, 0.24, -0.9], r: [-Math.PI / 2, 0, 0] })
          .add(new CylinderGeometry(0.05, 0.07, 3.2, 6), COLOURS.trunk, { p: [1.9, 1.5, -0.9], r: [0, 0, 0.35] });
      },
      pieces: {
        mode: 'shrink',
        shape: (b) =>
          b
            .add(new SphereGeometry(0.34, 12, 8), COLOURS.hot, { s: [1.3, 0.8, 0.5] })
            .add(new ConeGeometry(0.26, 0.4, 6), COLOURS.coral, { p: [-0.55, 0, 0], r: [0, 0, -Math.PI / 2], s: [1, 1, 0.4] }),
        at: [
          { p: [-1, 0.6, 0.5], r: [0, 0.4, 0.2] },
          { p: [0, 0.85, 1], r: [0, 0, 0.3] },
          { p: [1, 0.6, 0.4], r: [0, 2.7, 0.2] },
          { p: [-0.3, 0.7, -0.6], r: [0, 0.2, 0.2] },
          { p: [0.9, 0.75, -0.7], r: [0, 2.9, 0.3] },
        ],
      },
    },
    {
      // A gate between two posts. Its bars go as each app is checked.
      game: 'apps',
      build(b) {
        for (const x of [-1.5, 1.5])
          b.add(new BoxGeometry(0.6, 2.7, 0.6), COLOURS.rock, { p: [x, 1.35, 0] }).add(new SphereGeometry(0.36, 12, 8), COLOURS.sun, {
            p: [x, 2.95, 0],
          });
        b.add(new BoxGeometry(3.6, 0.36, 0.45), COLOURS.kokiDark, { p: [0, 2.6, 0] });
        // Three app creatures waiting behind the gate
        for (const [x, c] of [
          [-0.8, COLOURS.blue],
          [0, COLOURS.green],
          [0.8, COLOURS.luluDark],
        ] as const)
          b.add(new BoxGeometry(0.6, 0.6, 0.3), c, { p: [x, 0.42, -1] })
            .add(new SphereGeometry(0.08, 8, 6), COLOURS.white, { p: [x - 0.13, 0.5, -0.84] })
            .add(new SphereGeometry(0.08, 8, 6), COLOURS.white, { p: [x + 0.13, 0.5, -0.84] });
      },
      pieces: {
        mode: 'shrink',
        shape: (b) => b.add(new CylinderGeometry(0.09, 0.09, 2.2, 8), COLOURS.woodDark),
        at: [-0.95, -0.32, 0.32, 0.95].map((x) => ({ p: [x, 1.2, 0] })),
      },
    },
  ],
};
