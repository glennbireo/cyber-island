// Tuk the turtle, built from simple shapes. The face copies today's drawing (src/art/symbols.ts):
// a round green head, big eyes with glints, pink cheeks and a smile. Five draw calls in all.
import { ConeGeometry, Group, type MeshLambertMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { Batch, COLOURS } from '../world/shapes';
import { easeInOut, easeOut, type Tweens } from '../world/tween';

export class Tuk {
  /** Stands on the ground; turn it with rotation.y */
  readonly root = new Group();
  private readonly body = new Group();
  private readonly head = new Group();
  private readonly eyes = new Group();
  private readonly left = new Group();
  private readonly right = new Group();
  private waving = false;

  constructor(material: MeshLambertMaterial) {
    const shell = new Batch()
      .add(new SphereGeometry(1, 20, 10), COLOURS.mint, { p: [0, 0.45, 0], s: [1.05, 0.32, 1.2] })
      .add(new SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), COLOURS.grassDark, { p: [0, 0.5, 0], s: [1.15, 0.85, 1.3] })
      .add(new TorusGeometry(1, 0.1, 6, 30), COLOURS.grass, { p: [0, 0.5, 0], r: [Math.PI / 2, 0, 0], s: [1.15, 1.3, 1] })
      .add(new SphereGeometry(1, 10, 6), COLOURS.grassLight, { p: [0, 1.33, 0], s: [0.4, 0.1, 0.45] })
      .add(new ConeGeometry(0.18, 0.45, 8), COLOURS.grass, { p: [0, 0.45, -1.42], r: [-Math.PI / 2, 0, 0] });
    for (const [x, z, a] of [
      [0.62, 0.55, 0.5],
      [-0.62, 0.55, -0.5],
      [0.62, -0.55, 2.6],
      [-0.62, -0.55, -2.6],
    ])
      shell.add(new SphereGeometry(1, 10, 6), COLOURS.grassLight, {
        p: [x, 1.07, z],
        r: [0.45 * Math.cos(a), a, 0.45],
        s: [0.3, 0.08, 0.34],
      });
    for (const x of [-0.85, 0.85])
      shell.add(new SphereGeometry(1, 10, 6), COLOURS.grass, { p: [x, 0.32, -0.9], r: [0, x * 0.6, 0], s: [0.38, 0.11, 0.25] });
    this.body.add(shell.mesh(material));

    const face = new Batch()
      .add(new SphereGeometry(0.72, 24, 16), COLOURS.grass)
      .add(new TorusGeometry(0.2, 0.045, 6, 14, Math.PI), COLOURS.navy, { p: [0, -0.2, 0.68], r: [-0.25, 0, Math.PI] });
    for (const x of [-0.5, 0.5])
      face.add(new SphereGeometry(1, 10, 6), COLOURS.pink, { p: [x, -0.14, 0.5], r: [0, x * 1.4, 0], s: [0.15, 0.1, 0.05] });
    this.head.add(face.mesh(material));

    const eyes = new Batch();
    for (const side of [-1, 1]) {
      eyes
        .add(new SphereGeometry(0.25, 16, 12), COLOURS.white, { p: [side * 0.28, 0, 0.56], s: [1, 1.1, 0.65] })
        .add(new SphereGeometry(0.14, 12, 10), COLOURS.navy, { p: [side * 0.25, -0.02, 0.7] })
        .add(new SphereGeometry(0.05, 8, 6), COLOURS.white, { p: [side * 0.22, 0.05, 0.82] });
    }
    this.eyes.add(eyes.mesh(material));
    this.eyes.position.y = 0.12;
    this.head.add(this.eyes);
    this.head.position.set(0, 1.05, 1.25);
    this.body.add(this.head);

    for (const [pivot, side] of [
      [this.left, -1],
      [this.right, 1],
    ] as const) {
      const flipper = new Batch()
        .add(new SphereGeometry(1, 12, 8), COLOURS.grass, { p: [side * 0.38, 0, 0.1], s: [0.55, 0.13, 0.3] })
        .mesh(material);
      pivot.add(flipper);
      pivot.position.set(side * 0.92, 0.48, 0.7);
      pivot.rotation.z = side * -0.35;
      this.body.add(pivot);
    }
    this.root.add(this.body);
  }

  /** Gentle bobbing, head tilts and a blink every few seconds. */
  idle(t: number) {
    this.body.position.y = 0.04 * Math.sin(t * 2.2);
    this.head.rotation.z = 0.07 * Math.sin(t * 1.1);
    this.head.rotation.x = -0.06 + 0.03 * Math.sin(t * 1.7);
    const blink = t % 4.2;
    this.eyes.scale.y = blink < 0.14 ? 0.15 + Math.abs(blink - 0.07) * 12 : 1;
    if (!this.waving) {
      this.left.rotation.x = 0.08 * Math.sin(t * 2.2);
      this.right.rotation.x = -0.08 * Math.sin(t * 2.2);
    }
  }

  /** Back to the still pose (reduced motion). */
  rest() {
    this.body.position.y = 0;
    this.head.rotation.set(-0.06, 0, 0);
    this.eyes.scale.y = 1;
  }

  wave(tweens: Tweens, seconds = 1.4) {
    this.waving = true;
    return tweens
      .run(
        seconds,
        (k) => {
          const up = Math.sin(Math.PI * k);
          this.right.rotation.z = -0.35 + 1.6 * up;
          this.right.rotation.x = 0.5 * Math.sin(k * Math.PI * 6) * up;
        },
        (k) => k,
      )
      .then(() => {
        this.waving = false;
      });
  }

  /** Turns to face a point, the short way round. */
  face(tweens: Tweens, point: Vector3, seconds = 0.4) {
    const p = this.root.getWorldPosition(new Vector3());
    const target = Math.atan2(point.x - p.x, point.z - p.z);
    const from = this.root.rotation.y;
    const turn = ((((target - from) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return tweens.run(seconds, (k) => (this.root.rotation.y = from + turn * k), easeInOut);
  }

  /** Hops in an arc to a point in its parent's space. */
  hop(tweens: Tweens, to: Vector3, seconds = 0.7, height = 1.2) {
    const from = this.root.position.clone();
    return tweens.run(
      seconds,
      (k) => {
        this.root.position.lerpVectors(from, to, k);
        this.root.position.y += Math.sin(Math.PI * k) * height;
      },
      easeOut,
    );
  }
}
