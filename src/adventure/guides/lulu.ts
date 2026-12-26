// Lulu the cuscus, from simple shapes, after today's drawing: orange fur, very big eyes, round
// ears, a cream muzzle and a pink nose, with a cuscus's curled tail. Slow and gentle.
import { type MeshLambertMaterial, SphereGeometry, TorusGeometry } from 'three';
import { Batch, COLOURS } from '../world/shapes';
import { Guide } from './guide';

export class Lulu extends Guide {
  constructor(material: MeshLambertMaterial) {
    super(material);
    this.hang = 0.95;
    this.pace = 0.8;
    const body = new Batch()
      .add(new SphereGeometry(1, 20, 14), COLOURS.fur, { p: [0, 0.85, 0], s: [0.78, 0.82, 0.7] })
      .add(new SphereGeometry(1, 16, 12), COLOURS.cream, { p: [0, 0.8, 0.22], s: [0.52, 0.6, 0.54] })
      .add(new TorusGeometry(0.42, 0.13, 8, 20, 4.6), COLOURS.furDark, { p: [0.1, 0.75, -0.85], r: [0, Math.PI / 2, 0.6] });
    for (const x of [-0.42, 0.42]) body.add(new SphereGeometry(1, 10, 8), COLOURS.furDark, { p: [x, 0.16, 0.42], s: [0.26, 0.17, 0.36] });
    this.body.add(body.mesh(material));

    const head = new Batch()
      .add(new SphereGeometry(1, 22, 16), COLOURS.fur, { s: [0.82, 0.74, 0.7] })
      .add(new SphereGeometry(1, 8, 8), COLOURS.furDark, { p: [0, 0.48, 0.3], r: [0.9, 0, 0], s: [0.1, 0.06, 0.4] })
      .add(new SphereGeometry(1, 14, 10), COLOURS.cream, { p: [0, -0.28, 0.5], s: [0.4, 0.28, 0.26] })
      .add(new SphereGeometry(1, 10, 8), COLOURS.nose, { p: [0, -0.16, 0.76], s: [0.12, 0.09, 0.07] })
      .add(new TorusGeometry(0.13, 0.03, 6, 12, Math.PI), COLOURS.navy, { p: [0, -0.3, 0.75], r: [0, 0, Math.PI] });
    for (const side of [-1, 1])
      head
        .add(new SphereGeometry(0.27, 12, 10), COLOURS.furDark, { p: [side * 0.62, 0.52, -0.05], s: [1, 1, 0.6] })
        .add(new SphereGeometry(0.15, 10, 8), COLOURS.pink, { p: [side * 0.62, 0.52, 0.1], s: [1, 1, 0.5] });
    this.head.add(head.mesh(material));

    this.talksWith(new Batch().add(new SphereGeometry(1, 12, 8), COLOURS.navy, { p: [0, -0.09, 0], s: [0.1, 0.09, 0.05] }), 0, -0.32, 0.73);

    const eyes = new Batch();
    for (const side of [-1, 1])
      eyes
        .add(new SphereGeometry(0.28, 16, 12), COLOURS.white, { p: [side * 0.34, 0, 0.5], s: [1, 1, 0.6] })
        .add(new SphereGeometry(0.19, 14, 10), COLOURS.navy, { p: [side * 0.32, -0.01, 0.58], s: [1, 1, 0.7] })
        .add(new SphereGeometry(0.06, 8, 6), COLOURS.white, { p: [side * 0.27, 0.08, 0.71] });
    this.eyes.add(eyes.mesh(material));
    this.eyes.position.y = 0.08;
    this.head.position.set(0, 1.95, 0.12);

    this.limbs(0.62, 1.2, 0.15, (side) =>
      new Batch()
        .add(new SphereGeometry(1, 12, 8), COLOURS.fur, { p: [side * 0.32, 0, 0], s: [0.42, 0.15, 0.17] })
        .add(new SphereGeometry(0.16, 8, 6), COLOURS.furDark, { p: [side * 0.68, 0, 0] }),
    );
  }
}
