// Turns an island's description (src/adventure/islands) into meshes: one merged mesh for all
// that stands still, one instanced mesh for each stop's moving pieces, and one for the lanterns.
import {
  Color,
  CylinderGeometry,
  CircleGeometry,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  type MeshLambertMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import type { IslandId } from '@/content/islands';
import type { StopState } from '@/core/journey';
import type { GameId } from '@/state/app';
import type { Guide } from '../guides/guide';
import { type At, Batch, COLOURS, groundHeight, island as landscape, type IslandShape, matrix } from './shapes';

/** A camera position, as a point to look at and an offset from it (stretched on tall screens). */
export interface View {
  target: Vector3;
  offset: Vector3;
}

/** Pieces that appear, or leave, one by one as the child gets things right. */
export interface Pieces {
  /** One piece, drawn round its own middle, so it grows and shrinks in place */
  shape: (b: Batch) => void;
  at: At[];
  /** grow: right answers bring them in. shrink: right answers send them away. */
  mode: 'grow' | 'shrink';
}

/** A stop's objects, in its own frame: x across, y up from the ground, z towards the child. */
export interface StopPlan {
  game: GameId;
  build: (b: Batch) => void;
  pieces: Pieces;
}

export interface IslandPlan {
  id: IslandId;
  x: number;
  z: number;
  shape: IslandShape;
  hill: string;
  guide: (material: MeshLambertMaterial) => Guide;
  /** Height of the island's name on the harbour view */
  tall: number;
  /** Trees, rocks and the landmark. `at` gives a point on the ground from the island's middle. */
  scenery: (b: Batch, at: (x: number, z: number) => [number, number, number]) => void;
  /** In the order they are played, walking round the island from the beach */
  stops: StopPlan[];
}

/** Every island has the same footprint, so the walk round it works the same way. */
export const SHAPE = { sand: 14.5, shore: 19, hill: 9.5 };
const STOP_RADIUS = 10.8;
/** Where guides walk */
const PATH_RADIUS = 12.9;
const BEACH = { angle: -0.12, radius: 13 };

export interface Stop {
  game: GameId;
  label: Vector3;
  ring: Vector3;
  /** Where the guide stands */
  guide: Vector3;
  view: View;
  /** 0 to 1: how much of the stop has come alive */
  shown: number;
  show(progress: number): void;
}

export interface Island {
  id: IslandId;
  centre: Vector3;
  group: Group;
  guide: Guide;
  label: Vector3;
  stops: Stop[];
  beach: Vector3;
  arrival: View;
  overview: View;
  lanterns(states: StopState[]): void;
  night(on: boolean): void;
  /** Points to walk through between two places on the island, following the path */
  path(from: Vector3, to: Vector3): Vector3[];
}

const LANTERN: Record<StopState, string> = { done: '#ffd23f', next: '#ffffff', later: '#8fa3b8' };

export function buildIsland(plan: IslandPlan, material: MeshLambertMaterial): Island {
  const { x: cx, z: cz } = plan;
  const centre = new Vector3(cx, 0, cz);
  const group = new Group();
  const ground = (x: number, z: number) => new Vector3(cx + x, groundHeight(Math.hypot(x, z), plan.shape), cz + z);
  const polar = (angle: number, r: number) => ground(Math.sin(angle) * r, Math.cos(angle) * r);

  const still = new Batch();
  landscape(still, cx, cz, plan.shape, { sand: COLOURS.sand, hill: plan.hill });
  for (let i = 0; i < 40; i++) {
    const p = polar((i / 40) * Math.PI * 2, PATH_RADIUS);
    still.add(new CircleGeometry(0.42, 8), COLOURS.path, { p: [p.x, p.y + 0.03, p.z], r: [-Math.PI / 2, 0, 0] });
  }
  plan.scenery(still, (x, z) => ground(x, z).toArray());

  // The first stop is a short walk from the beach, and the rest are spread evenly from there
  const first = plan.stops.length === 6 ? 40 : 45;
  const step = (360 - 2 * first) / (plan.stops.length - 1);
  const lanternAt: Vector3[] = [];
  const stops = plan.stops.map((s, i): Stop => {
    const angle = ((first + i * step) * Math.PI) / 180;
    const origin = polar(angle, STOP_RADIUS);
    const frame = matrix({ p: origin.toArray(), r: [0, angle, 0] });
    const local = (x: number, y: number, z: number) => new Vector3(x, y, z).applyMatrix4(frame);

    const parts = new Batch();
    s.build(parts);
    // A lantern post beside every stop, so finished stops light up the island
    parts.add(new CylinderGeometry(0.07, 0.09, 2, 7), COLOURS.woodDark, { p: [-2.5, 1, 0.9] });
    still.addBatch(parts, { p: origin.toArray(), r: [0, angle, 0] });
    lanternAt.push(local(-2.5, 2.15, 0.9));

    const { pieces } = s;
    const shape = new Batch();
    pieces.shape(shape);
    const n = pieces.at.length;
    const mesh = new InstancedMesh(shape.take(), material, n);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    const homes = pieces.at.map((at) => frame.clone().multiply(matrix(at)));
    const set = (scale: (i: number) => number) => {
      homes.forEach((home, j) => {
        const k = Math.max(0.0001, scale(j));
        mesh.setMatrixAt(j, home.clone().multiply(new Matrix4().makeScale(k, k, k)));
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    // Measure the pieces at full size, so the camera never skips them while they are small
    set(() => 1);
    mesh.computeBoundingSphere();
    group.add(mesh);

    const ring = polar(angle, PATH_RADIUS + 0.4);
    const guide = local(2.5, 0, 1.9);
    guide.y = ground(guide.x - cx, guide.z - cz).y;
    const stop: Stop = {
      game: s.game,
      label: local(0, 4.4, 0),
      ring,
      guide,
      view: {
        target: ring.clone().add(guide).multiplyScalar(0.5).setY(2.5),
        offset: new Vector3(Math.sin(angle) * 9, 4, Math.cos(angle) * 9),
      },
      shown: 0,
      show(progress) {
        stop.shown = progress;
        const grown = (j: number) => Math.min(1, Math.max(0, progress * n - j));
        set((j) => (pieces.mode === 'grow' ? grown(j) : 1 - grown(j)));
      },
    };
    stop.show(0);
    return stop;
  });
  group.add(still.mesh(material));

  const lights = new InstancedMesh(new SphereGeometry(0.28, 12, 8), new MeshBasicMaterial(), stops.length);
  lanternAt.forEach((p, i) => lights.setMatrixAt(i, new Matrix4().setPosition(p)));
  const lanterns = (states: StopState[]) => {
    states.forEach((s, i) => lights.setColorAt(i, new Color(LANTERN[s])));
    lights.instanceColor!.needsUpdate = true;
  };
  lanterns(stops.map(() => 'later'));
  lights.computeBoundingSphere();
  group.add(lights);

  const guide = plan.guide(material);
  const beach = polar(BEACH.angle, BEACH.radius);
  guide.root.position.copy(beach);
  group.add(guide.root);

  return {
    id: plan.id,
    centre,
    group,
    guide,
    label: new Vector3(cx, plan.tall, cz),
    stops,
    beach,
    arrival: { target: beach.clone().setY(2.4), offset: new Vector3(-1, 3.2, 9) },
    overview: { target: new Vector3(cx, 2.2, cz + 3), offset: new Vector3(0, 16, 29) },
    lanterns,
    night: (on) => (lights.material as MeshBasicMaterial).color.set(on ? '#ffffff' : '#fffdf2'),
    path(from, to) {
      const a = Math.atan2(from.x - cx, from.z - cz);
      const b = Math.atan2(to.x - cx, to.z - cz);
      const turn = ((((b - a) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const hops = Math.max(1, Math.round((Math.abs(turn) * PATH_RADIUS) / 2.8));
      return Array.from({ length: hops }, (_, i) => (i === hops - 1 ? to.clone() : polar(a + (turn * (i + 1)) / hops, PATH_RADIUS)));
    },
  };
}
