// What the three guides share: their moves. Each guide adds its own shapes (tuk.ts, koki.ts,
// lulu.ts). A guide is about five draw calls: body, head, eyes and two limbs.
import { Group, type MeshLambertMaterial, type Vector3 } from 'three';
import type { Batch } from '../world/shapes';
import { easeInOut, easeOut, linear, type Tweens } from '../world/tween';

export abstract class Guide {
  /** Stands on the ground; turn it with rotation.y. The guide faces +z. */
  readonly root = new Group();
  protected readonly body = new Group();
  protected readonly head = new Group();
  protected readonly eyes = new Group();
  private readonly mouth = new Group();
  private readonly left = new Group();
  private readonly right = new Group();
  private waving = false;
  /** How far the limbs hang down at rest, and how much the guide fidgets */
  protected hang = 0.35;
  protected pace = 1;

  protected constructor(protected readonly material: MeshLambertMaterial) {
    this.head.add(this.eyes, this.mouth);
    this.mouth.visible = false;
    this.body.add(this.head, this.left, this.right);
    this.root.add(this.body);
  }

  /** A flipper, wing or arm on each side, drawn by `shape` as if pointing straight out sideways. */
  protected limbs(x: number, y: number, z: number, shape: (side: number) => Batch) {
    for (const [pivot, side] of [
      [this.left, -1],
      [this.right, 1],
    ] as const) {
      pivot.add(shape(side).mesh(this.material));
      pivot.position.set(side * x, y, z);
      pivot.rotation.z = -side * this.hang;
    }
  }

  /** An open mouth or lower beak, seen only while talking. Draw it hanging down from its top edge. */
  protected talksWith(shape: Batch, x: number, y: number, z: number) {
    this.mouth.add(shape.mesh(this.material));
    this.mouth.position.set(x, y, z);
  }

  /** Follows the voice: 0 is closed, 1 is wide open. */
  talk(level: number) {
    this.mouth.visible = level > 0.05;
    this.mouth.scale.y = 0.3 + 0.7 * level;
    this.head.rotation.x = -0.09 * level;
  }

  /** Gentle bobbing, head tilts and a blink every few seconds. */
  idle(t: number) {
    const p = t * this.pace;
    this.body.position.y = 0.04 * Math.sin(p * 2.2);
    this.head.rotation.z = 0.07 * Math.sin(p * 1.1);
    const blink = t % 4.2;
    this.eyes.scale.y = blink < 0.14 ? 0.15 + Math.abs(blink - 0.07) * 12 : 1;
    if (!this.waving) {
      this.left.rotation.x = 0.08 * Math.sin(p * 2.2);
      this.right.rotation.x = -0.08 * Math.sin(p * 2.2);
    }
  }

  /** Back to the still pose. */
  rest() {
    this.body.position.y = 0;
    this.body.rotation.set(0, 0, 0);
    this.head.rotation.set(0, 0, 0);
    this.eyes.scale.y = 1;
    this.mouth.visible = false;
  }

  async wave(tweens: Tweens, seconds = 1.4) {
    if (this.waving) return;
    this.waving = true;
    await tweens.run(
      seconds,
      (k) => {
        const up = Math.sin(Math.PI * k);
        this.right.rotation.z = -this.hang + (1.25 + this.hang) * up;
        this.right.rotation.x = 0.5 * Math.sin(k * Math.PI * 6) * up;
      },
      linear,
    );
    this.waving = false;
  }

  /** A happy bounce with both limbs up. */
  cheer(tweens: Tweens, bounces = 2) {
    return tweens.run(
      0.45 * bounces,
      (k) => {
        const jump = Math.abs(Math.sin(Math.PI * bounces * k));
        this.body.position.y = 0.6 * jump;
        this.left.rotation.z = this.hang - (1 + this.hang) * jump;
        this.right.rotation.z = -this.hang + (1 + this.hang) * jump;
      },
      linear,
    );
  }

  /** A kind, thoughtful tilt of the head. Never a cross or sad look. */
  think(tweens: Tweens) {
    return tweens.run(0.9, (k) => (this.head.rotation.z = 0.28 * Math.sin(Math.PI * k)), linear);
  }

  nod(tweens: Tweens) {
    return tweens.run(0.5, (k) => (this.head.rotation.x = 0.2 * Math.sin(Math.PI * k)), linear);
  }

  /** Turns to face a point, the short way round. */
  face(tweens: Tweens, point: Vector3, seconds = 0.4) {
    const target = Math.atan2(point.x - this.root.position.x, point.z - this.root.position.z);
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
      seconds < 0.5 ? linear : easeOut,
    );
  }
}
