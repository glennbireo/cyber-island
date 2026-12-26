// Koki the cockatoo, from simple shapes, after today's drawing: white feathers, a yellow crest,
// pale blue rings round the eyes and a dark curved beak. Quick to move.
import { ConeGeometry, CylinderGeometry, type MeshLambertMaterial, SphereGeometry } from 'three';
import { Batch, COLOURS } from '../world/shapes';
import { Guide } from './guide';

export class Koki extends Guide {
  constructor(material: MeshLambertMaterial) {
    super(material);
    this.hang = 1.15;
    this.pace = 1.6;
    const body = new Batch()
      .add(new SphereGeometry(1, 20, 14), COLOURS.white, { p: [0, 1.05, 0], s: [0.72, 0.88, 0.66] })
      .add(new SphereGeometry(1, 14, 10), COLOURS.lilac, { p: [0, 0.85, 0.12], s: [0.56, 0.6, 0.6] })
      .add(new SphereGeometry(1, 12, 8), COLOURS.white, { p: [0, 0.6, -0.75], r: [0.6, 0, 0], s: [0.36, 0.12, 0.62] })
      .add(new SphereGeometry(1, 10, 8), COLOURS.sun, { p: [0, 0.52, -0.95], r: [0.6, 0, 0], s: [0.24, 0.08, 0.5] });
    for (const x of [-0.28, 0.28])
      body
        .add(new CylinderGeometry(0.07, 0.07, 0.3, 6), COLOURS.beak, { p: [x, 0.15, 0.05] })
        .add(new SphereGeometry(1, 8, 6), COLOURS.beak, { p: [x, 0.05, 0.2], s: [0.17, 0.06, 0.26] });
    this.body.add(body.mesh(material));

    const head = new Batch()
      .add(new SphereGeometry(0.64, 22, 16), COLOURS.white)
      .add(new ConeGeometry(0.21, 0.5, 10), COLOURS.beak, { p: [0, -0.16, 0.72], r: [2.5, 0, 0] })
      .add(new SphereGeometry(0.2, 10, 8), COLOURS.beak, { p: [0, -0.02, 0.6] });
    // The crest: five yellow feathers in a fan, leaning back
    for (const i of [-2, -1, 0, 1, 2])
      head.add(new ConeGeometry(0.13, 0.85 - 0.1 * Math.abs(i), 6), i % 2 ? COLOURS.gold : COLOURS.sun, {
        p: [i * 0.13, 0.82 - 0.05 * Math.abs(i), -0.12 - 0.06 * Math.abs(i)],
        r: [-0.35, 0, -i * 0.24],
      });
    this.head.add(head.mesh(material));

    this.talksWith(new Batch().add(new SphereGeometry(1, 10, 8), COLOURS.beak, { p: [0, -0.16, 0], s: [0.12, 0.16, 0.12] }), 0, -0.2, 0.62);

    const eyes = new Batch();
    for (const side of [-1, 1])
      eyes
        .add(new SphereGeometry(0.2, 14, 10), COLOURS.sky, { p: [side * 0.32, 0, 0.45], s: [1, 1, 0.7] })
        .add(new SphereGeometry(0.13, 12, 10), COLOURS.navy, { p: [side * 0.31, -0.01, 0.54] })
        .add(new SphereGeometry(0.045, 8, 6), COLOURS.white, { p: [side * 0.27, 0.05, 0.65] });
    this.eyes.add(eyes.mesh(material));
    this.eyes.position.y = 0.1;
    this.head.position.set(0, 2.15, 0.12);

    this.limbs(0.62, 1.4, 0, (side) =>
      new Batch()
        .add(new SphereGeometry(1, 12, 8), COLOURS.white, { p: [side * 0.45, 0, 0], s: [0.6, 0.1, 0.36] })
        .add(new SphereGeometry(1, 10, 6), COLOURS.lilac, { p: [side * 0.75, -0.02, -0.06], s: [0.36, 0.08, 0.26] }),
    );
  }
}
