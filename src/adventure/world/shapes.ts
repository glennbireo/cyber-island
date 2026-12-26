// Shapes for the 3D world, all built in code: no model files to download (ADVENTURE_PLAN.md).
// Still objects are merged into one mesh per island, with a colour on every vertex, so
// cheap phones draw a whole island in one draw call.
import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Float32BufferAttribute,
  IcosahedronGeometry,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  QuadraticBezierCurve3,
  Quaternion,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Today's site colours (src/art, shell.css), plus a few for wood, rock and sand. */
export const COLOURS = {
  sand: '#ffe0a3',
  grass: '#5ed17a',
  grassDark: '#35a857',
  grassLight: '#7fe08f',
  mint: '#c9f7cf',
  trunk: '#b5824f',
  wood: '#c68a55',
  woodDark: '#8a5a33',
  rock: '#a7b4c2',
  pink: '#ff9a8a',
  coral: '#ff7f6e',
  white: '#ffffff',
  navy: '#0d2340',
  sun: '#ffd23f',
  hot: '#ff5c4d',
  steel: '#8fa3b8',
  cave: '#23324a',
  blocks: '#f2c48d',
  path: '#efc67f',
  leaf: '#4bbf6b',
  gold: '#f0a800',
  lilac: '#d9d3ee',
  beak: '#4a3f63',
  sky: '#bfe8ff',
  fur: '#f0964a',
  furDark: '#c96a24',
  cream: '#fff1d9',
  nose: '#e5566e',
  // Hills, from the map's island colours (src/content/islands.ts)
  tukHill: '#5ed17a',
  kokiHill: '#ff9bbd',
  kokiDark: '#e0527f',
  luluHill: '#b3a4ff',
  luluDark: '#7a64e6',
  green: '#1fae6b',
  blue: '#2f9bea',
  water: '#4fd0e6',
  skin: '#a86a43',
} as const;

/** One material for every merged mesh: colours come from the vertices. */
export const vertexColoured = () => new MeshLambertMaterial({ vertexColors: true });

export interface At {
  p?: [number, number, number];
  r?: [number, number, number];
  s?: number | [number, number, number];
}

export const matrix = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }: At) =>
  new Matrix4().compose(
    new Vector3(...p),
    new Quaternion().setFromEuler(new Euler(...r)),
    typeof s === 'number' ? new Vector3(s, s, s) : new Vector3(...s),
  );

/** Collects shapes, then merges them into one mesh. */
export class Batch {
  private parts: BufferGeometry[] = [];

  add(geometry: BufferGeometry, colour: string, at: At = {}): this {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    geometry.dispose();
    g.deleteAttribute('uv');
    g.applyMatrix4(matrix(at));
    const c = new Color(colour);
    const n = g.getAttribute('position').count;
    const rgb = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) rgb.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new Float32BufferAttribute(rgb, 3));
    this.parts.push(g);
    return this;
  }

  /** Adds another batch's shapes, moved and turned as one. */
  addBatch(other: Batch, at: At = {}): this {
    const g = other.take();
    g.applyMatrix4(matrix(at));
    this.parts.push(g);
    return this;
  }

  /** Merges the shapes into one geometry and empties the batch. */
  take(): BufferGeometry {
    const merged = mergeGeometries(this.parts);
    if (!merged) throw new Error('Shapes could not be merged');
    for (const g of this.parts) g.dispose();
    this.parts = [];
    return merged;
  }

  mesh(material: MeshLambertMaterial): Mesh {
    return new Mesh(this.take(), material);
  }
}

/** The shape of an island: a sand plate with a soft grassy hill on top. */
export interface IslandShape {
  /** Where the flat sand ends */
  sand: number;
  /** Where the sand meets the sea bed, under water */
  shore: number;
  /** Radius of the grassy hill */
  hill: number;
  /** Height of the hill above the sand */
  peak: number;
}

const sandHeight = (r: number, s: IslandShape) => (r <= s.sand ? 1 : 1 - 1.6 * Math.min(1, (r - s.sand) / (s.shore - s.sand)) ** 1.6);
const hillHeight = (r: number, s: IslandShape) =>
  s.hill > 0 && r <= s.hill ? 0.95 + s.peak * (0.5 + 0.5 * Math.cos((Math.PI * r) / s.hill)) : -Infinity;

/** Ground height at distance r from an island's centre, for standing things on it. */
export const groundHeight = (r: number, s: IslandShape) => Math.max(sandHeight(r, s), hillHeight(r, s));

/** Adds an island's sand and hill to a batch, centred on (x, z). */
export function island(
  batch: Batch,
  x: number,
  z: number,
  s: IslandShape,
  colours: { sand: string; hill: string } = { sand: COLOURS.sand, hill: COLOURS.grass },
  segments = 48,
) {
  const sand: Vector2[] = [];
  for (let i = 0; i <= 8; i++) {
    const r = s.shore - ((s.shore - s.sand) * i) / 8;
    sand.push(new Vector2(r, sandHeight(r, s)));
  }
  sand.push(new Vector2(0, 1));
  batch.add(new LatheGeometry(sand, segments), colours.sand, { p: [x, 0, z] });
  if (s.hill <= 0) return;

  const hill: Vector2[] = [new Vector2(s.hill + 0.3, 0.9)];
  for (let i = 0; i <= 12; i++) {
    const r = s.hill - (s.hill * i) / 12;
    hill.push(new Vector2(Math.max(r, 0), hillHeight(r, s)));
  }
  batch.add(new LatheGeometry(hill, segments), colours.hill, { p: [x, 0, z] });
}

/** A palm tree with a curved trunk, six leaves and two coconuts. */
export function palm(batch: Batch, x: number, y: number, z: number, height = 5, lean = 1, turn = 0) {
  const top = new Vector3(Math.cos(turn) * lean, height, -Math.sin(turn) * lean);
  const curve = new QuadraticBezierCurve3(new Vector3(0, 0, 0), new Vector3(0, height * 0.6, 0), top);
  batch.add(new TubeGeometry(curve, 6, 0.26, 6), COLOURS.trunk, { p: [x, y, z] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + turn;
    const out = new Vector3(Math.cos(a) * 1.4, -0.35, -Math.sin(a) * 1.4);
    batch.add(new SphereGeometry(1, 10, 6), i % 2 ? COLOURS.grassDark : COLOURS.grass, {
      p: [x + top.x + out.x, y + top.y + out.y, z + top.z + out.z],
      r: [0, a, -0.38],
      s: [1.7, 0.16, 0.5],
    });
  }
  for (const d of [-0.3, 0.3])
    batch.add(new SphereGeometry(0.24, 8, 6), COLOURS.woodDark, { p: [x + top.x + d, y + top.y - 0.35, z + top.z + 0.2] });
}

/** A smooth grey rock. */
export function rock(batch: Batch, x: number, y: number, z: number, size = 1, turn = 0) {
  batch.add(new IcosahedronGeometry(1, 1), COLOURS.rock, { p: [x, y, z], r: [0, turn, 0], s: [size, size * 0.7, size * 0.9] });
}

/** A round-topped tree, for Lulu's forest. */
export function tree(batch: Batch, x: number, y: number, z: number, height = 3, colour: string = COLOURS.leaf) {
  batch
    .add(new CylinderGeometry(0.2, 0.3, height, 7), COLOURS.trunk, { p: [x, y + height / 2, z] })
    .add(new SphereGeometry(1, 12, 9), colour, { p: [x, y + height + 0.5, z], s: [1.35, 1.15, 1.35] })
    .add(new SphereGeometry(1, 10, 8), colour, { p: [x + 0.8, y + height, z + 0.4], s: 0.8 });
}

/** A small, simple person: a round head on a rounded coat. */
export function person(batch: Batch, x: number, z: number, coat: string, size = 1) {
  batch
    .add(new CylinderGeometry(0.16, 0.36, 0.95, 10), coat, { p: [x, 0.48 * size, z], s: size })
    .add(new SphereGeometry(0.27, 12, 9), COLOURS.skin, { p: [x, 1.18 * size, z], s: size })
    .add(new SphereGeometry(0.28, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), COLOURS.navy, { p: [x, 1.22 * size, z - 0.02], s: size });
}
