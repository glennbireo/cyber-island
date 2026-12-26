// Tuk's gaming reef: palms, rocks and coral, with a stop for each of his six games.
import {
  BoxGeometry,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  LatheGeometry,
  OctahedronGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from 'three';
import { Tuk } from '../guides/tuk';
import type { IslandPlan } from '../world/island';
import { SHAPE } from '../world/island';
import { COLOURS, palm, rock } from '../world/shapes';

export const TUK: IslandPlan = {
  id: 'tuk',
  x: -15,
  z: -37,
  shape: { ...SHAPE, peak: 2 },
  hill: COLOURS.tukHill,
  guide: (m) => new Tuk(m),
  tall: 9.5,
  scenery(b, at) {
    for (const [x, z, h, lean, turn] of [
      [-3.5, -3, 5.5, 1.2, 2.8],
      [3, 2, 4.8, 1, 0.4],
      [-1, 5, 4.4, 0.9, 1.6],
      [4, -4.5, 5, 1.1, 5.6],
    ])
      palm(b, ...at(x, z), h, lean, turn);
    rock(b, ...at(-13.6, -3), 1.2, 0.3);
    rock(b, ...at(13.8, -6), 1, 1.1);
    rock(b, ...at(-6, 14.6), 0.8, 2.1);
    for (const [x, z, c] of [
      [-4, 17.4, COLOURS.coral],
      [-3.2, 17.8, COLOURS.pink],
      [12, 13.4, COLOURS.sun],
      [12.7, 12.8, COLOURS.coral],
      [-16.6, 6.5, COLOURS.pink],
    ] as const)
      b.add(new SphereGeometry(0.4, 8, 6), c, { p: [this.x + x, 0.12, this.z + z] });
  },
  stops: [
    {
      // A big shell. A speech bubble floats up for each message sorted well.
      game: 'chat',
      build(b) {
        const conch = [
          [0, 0],
          [0.9, 0.15],
          [1.15, 0.6],
          [1, 1.2],
          [0.65, 1.8],
          [0.3, 2.3],
          [0, 2.5],
        ].map(([r, y]) => new Vector2(r, y));
        b.add(new LatheGeometry(conch, 16), COLOURS.pink, { p: [0.8, 0.75, 0], r: [0, 0, 1.15], s: 1.15 });
      },
      pieces: {
        mode: 'grow',
        shape: (b) =>
          b
            .add(new SphereGeometry(1, 14, 10), COLOURS.white, { s: [0.62, 0.44, 0.2] })
            .add(new ConeGeometry(0.14, 0.34, 6), COLOURS.white, { p: [-0.15, -0.48, 0], r: [0, 0, Math.PI + 0.4] }),
        at: [
          { p: [-1.1, 2.5, 0.2] },
          { p: [0.4, 2.8, 0.2] },
          { p: [1.6, 2.4, 0.2], s: 0.8 },
          { p: [-0.5, 3.6, 0.1], s: 0.85 },
          { p: [1, 3.7, 0.1], s: 0.9 },
          { p: [0.2, 4.5, 0], s: 0.75 },
        ],
      },
    },
    {
      // Flagpoles on a little pier. Each fixed name raises a flag.
      game: 'names',
      build(b) {
        for (let i = 0; i < 7; i++)
          b.add(new BoxGeometry(0.62, 0.14, 1.5), i % 2 ? COLOURS.wood : COLOURS.woodDark, { p: [-2 + i * 0.66, 0.2, 0] });
        for (const x of [-1.4, 0, 1.4]) b.add(new CylinderGeometry(0.06, 0.08, 3.4, 7), COLOURS.woodDark, { p: [x, 1.8, 0] });
      },
      pieces: {
        mode: 'grow',
        shape: (b) =>
          b.add(new BoxGeometry(1, 0.62, 0.07), COLOURS.green).add(new SphereGeometry(0.14, 8, 6), COLOURS.sun, { p: [0, 0, 0.06] }),
        at: [{ p: [-0.88, 3.1, 0] }, { p: [0.52, 3.1, 0] }, { p: [1.92, 3.1, 0] }],
      },
    },
    {
      // A cave with a vault door. The wall in front grows block by block.
      game: 'vault',
      build(b) {
        b.add(new CircleGeometry(1.45, 20, 0, Math.PI), COLOURS.cave, { p: [0, 0.1, -0.15] })
          .add(new TorusGeometry(1.5, 0.7, 8, 18, Math.PI), COLOURS.rock, { p: [0, 0.1, 0] })
          .add(new CylinderGeometry(0.85, 0.85, 0.2, 24), COLOURS.steel, { p: [0, 1.15, 0.05], r: [Math.PI / 2, 0, 0] })
          .add(new TorusGeometry(0.3, 0.07, 6, 16), COLOURS.sun, { p: [0, 1.15, 0.18] });
      },
      pieces: {
        mode: 'grow',
        shape: (b) => b.add(new BoxGeometry(0.95, 0.42, 0.42), COLOURS.blocks),
        at: [{ p: [-0.5, 0.25, 1] }, { p: [0.5, 0.25, 1] }, { p: [-0.5, 0.7, 1] }, { p: [0.5, 0.7, 1] }],
      },
    },
    {
      // A treasure chest covered in fake sparkle, which goes out trick by trick
      game: 'trick',
      build(b) {
        b.add(new BoxGeometry(2, 0.95, 1.2), COLOURS.wood, { p: [0, 0.5, 0] })
          .add(new CylinderGeometry(0.6, 0.6, 2, 14, 1, false, 0, Math.PI), COLOURS.woodDark, { p: [0, 0.98, 0], r: [0, 0, Math.PI / 2] })
          .add(new BoxGeometry(2.08, 0.16, 1.28), COLOURS.sun, { p: [0, 0.98, 0] })
          .add(new BoxGeometry(0.36, 0.44, 0.12), COLOURS.sun, { p: [0, 0.86, 0.62] });
      },
      pieces: {
        mode: 'shrink',
        shape: (b) => b.add(new OctahedronGeometry(0.34), '#ff6ad5', { s: [0.8, 1.2, 0.8] }),
        at: [{ p: [-1.2, 2, 0.3] }, { p: [-0.5, 2.7, 0] }, { p: [0.3, 2.2, 0.4] }, { p: [0.9, 2.9, 0] }, { p: [1.4, 2, 0.2] }],
      },
    },
    {
      // A striped lighthouse. A lamp comes on for each switch.
      game: 'switches',
      build(b) {
        for (let i = 0; i < 4; i++)
          b.add(new CylinderGeometry(0.86 - i * 0.1, 0.96 - i * 0.1, 0.8, 16), i % 2 ? COLOURS.hot : COLOURS.white, {
            p: [0, 0.4 + i * 0.8, -0.3],
          });
        b.add(new CylinderGeometry(0.75, 0.75, 0.12, 16), COLOURS.navy, { p: [0, 3.26, -0.3] })
          .add(new CylinderGeometry(0.42, 0.42, 0.6, 12), COLOURS.sky, { p: [0, 3.6, -0.3] })
          .add(new ConeGeometry(0.62, 0.55, 14), COLOURS.hot, { p: [0, 4.15, -0.3] })
          .add(new BoxGeometry(2.5, 0.3, 0.3), COLOURS.navy, { p: [0, 0.6, 1] });
      },
      pieces: {
        mode: 'grow',
        shape: (b) => b.add(new SphereGeometry(0.19, 10, 8), COLOURS.sun),
        at: [-1, -0.6, -0.2, 0.2, 0.6, 1].map((x) => ({ p: [x, 0.9, 1] })),
      },
    },
    {
      // A quiet bench looking out to sea. Calm on purpose: one small light at the end.
      game: 'secret',
      build(b) {
        b.add(new BoxGeometry(2.2, 0.16, 0.7), COLOURS.wood, { p: [0, 0.65, 0] }).add(new BoxGeometry(2.2, 0.5, 0.12), COLOURS.wood, {
          p: [0, 1.15, -0.32],
        });
        for (const x of [-0.95, 0.95])
          for (const z of [-0.25, 0.25]) b.add(new BoxGeometry(0.14, 0.65, 0.14), COLOURS.woodDark, { p: [x, 0.32, z] });
      },
      pieces: {
        mode: 'grow',
        shape: (b) =>
          b
            .add(new CylinderGeometry(0.2, 0.24, 0.12, 10), COLOURS.woodDark, { p: [0, -0.26, 0] })
            .add(new SphereGeometry(0.26, 12, 10), COLOURS.sun)
            .add(new ConeGeometry(0.24, 0.2, 10), COLOURS.woodDark, { p: [0, 0.32, 0] }),
        at: [{ p: [0.7, 1.05, 0.05] }],
      },
    },
  ],
};
