// The Stage 1 test scene: the home harbour, Tuk's reef with three stops, a boat, and Koki's
// and Lulu's islands as misty shapes on the horizon. Everything is built from simple shapes.
import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  RingGeometry,
  Scene,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three';
import { Tuk } from '../guides/tuk';
import { type At, Batch, COLOURS, groundHeight, island, type IslandShape, palm, rock } from './shapes';

interface Place {
  x: number;
  z: number;
  shape: IslandShape;
}
export const HARBOUR: Place = { x: 0, z: 12, shape: { sand: 8, shore: 11.5, hill: 0, peak: 0 } };
export const REEF: Place = { x: 0, z: -60, shape: { sand: 12, shore: 16, hill: 10.5, peak: 2 } };
const KOKI: Place = { x: -40, z: -118, shape: { sand: 10, shore: 13, hill: 8, peak: 3 } };
const LULU: Place = { x: 44, z: -124, shape: { sand: 10, shore: 13, hill: 8, peak: 2.5 } };

/** A point on an island's ground. */
const ground = (p: Place, x: number, z: number) => new Vector3(x, groundHeight(Math.hypot(x - p.x, z - p.z), p.shape), z);
/** Where the sand meets the sea. */
const waterline = (s: IslandShape) => s.sand + (s.shore - s.sand) * (1 / 1.6) ** (1 / 1.6);

/** A camera position, as a point to look at and an offset from it (stretched on tall screens). */
export interface View {
  target: Vector3;
  offset: Vector3;
}

/** The test scene's three stops, from Tuk's games (src/content/islands.ts). */
export type StopId = 'chat' | 'vault' | 'secret';

export interface Stop {
  id: StopId;
  /** Where the stop's button sits on screen */
  label: Vector3;
  /** The glowing ring in front of the stop */
  ring: Vector3;
  /** Where Tuk stands */
  guide: Vector3;
  view: View;
}

/** Builds a stop's objects in its own frame (x across, z out to sea), then places it. */
function stopFrame(batch: Batch, p: Place, x: number, z: number, build: (b: Batch) => void) {
  const origin = ground(p, x, z);
  const out = new Vector3(x - p.x, 0, z - p.z).normalize();
  const turn = Math.atan2(out.x, out.z);
  const parts = new Batch();
  build(parts);
  batch.addBatch(parts, { p: [origin.x, origin.y, origin.z], r: [0, turn, 0] });
  const across = new Vector3(out.z, 0, -out.x);
  const local = (lx: number, lz: number) => {
    const w = origin.clone().addScaledVector(across, lx).addScaledVector(out, lz);
    return ground(p, w.x, w.z);
  };
  return { origin, out, turn, local };
}

/** The wooden boat: a rounded hull with a red stripe, a mast and a yellow sail. Its front is +x. */
function boat(material: MeshLambertMaterial) {
  const side = new Shape();
  side.moveTo(-1.7, 0.6);
  side.lineTo(2.1, 0.75);
  side.quadraticCurveTo(1.6, -0.35, 0.9, -0.42);
  side.lineTo(-1.2, -0.42);
  side.quadraticCurveTo(-1.65, -0.1, -1.7, 0.6);
  const hull = new ExtrudeGeometry(side, {
    depth: 1.2,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 2,
    curveSegments: 8,
  });
  hull.translate(0, 0, -0.6);
  const parts = new Batch()
    .add(hull, COLOURS.wood)
    .add(new BoxGeometry(3.1, 0.06, 1.05), COLOURS.woodDark, { p: [0.1, 0.66, 0] })
    .add(new BoxGeometry(3.7, 0.12, 1.56), COLOURS.hot, { p: [0.15, 0.32, 0] })
    .add(new CylinderGeometry(0.07, 0.07, 2.9, 8), COLOURS.woodDark, { p: [0.2, 2.05, 0] })
    .add(new CylinderGeometry(0.05, 0.05, 2.5, 6), COLOURS.woodDark, { p: [0.3, 3.2, 0], r: [Math.PI / 2, 0, 0] });
  // A square sail across the boat, puffed out by the wind, so it shows from the front and behind
  const radius = 2.4;
  const half = Math.asin(1.15 / radius);
  const sail = new Mesh(
    new CylinderGeometry(radius, radius, 2.1, 10, 1, true, Math.PI / 2 - half, half * 2),
    new MeshLambertMaterial({ color: COLOURS.sun, side: DoubleSide }),
  );
  sail.position.set(0.3 - radius * Math.cos(half), 2.13, 0);
  const inner = new Group();
  inner.add(parts.mesh(material), sail);
  const outer = new Group();
  outer.add(inner);
  return { outer, inner };
}

/** Stars for the night sky, always in the same places. */
function stars() {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const xyz: number[] = [];
  while (xyz.length < 360 * 3) {
    const a = random() * Math.PI * 2;
    const up = 0.08 + random() * 0.9;
    const r = 420;
    xyz.push(Math.cos(a) * Math.sqrt(1 - up * up) * r, up * r, Math.sin(a) * Math.sqrt(1 - up * up) * r);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(xyz, 3));
  const points = new Points(g, new PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, fog: false }));
  points.visible = false;
  return points;
}

export function buildScene(material: MeshLambertMaterial) {
  const scene = new Scene();
  scene.fog = new Fog('#bdf0fb', 70, 300);

  const sea = new MeshBasicMaterial({ color: '#0fb3d1' });
  const water = new Mesh(new PlaneGeometry(1000, 1000), sea);
  water.rotation.x = -Math.PI / 2;
  scene.add(water);

  const lantern = new MeshBasicMaterial({ color: '#fff3c4' });
  const foam = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false });
  const foams: Mesh[] = [];
  for (const p of [HARBOUR, REEF]) {
    const w = waterline(p.shape);
    const ring = new Mesh(new RingGeometry(w - 0.3, w + 1, 64), foam);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.x, 0.03, p.z);
    foams.push(ring);
    scene.add(ring);
  }

  // The home harbour: a beach, a jetty, palms and a lantern at the end of the jetty
  const harbour = new Batch();
  island(harbour, HARBOUR.x, HARBOUR.z, HARBOUR.shape);
  for (let z = 6.5; z >= -4; z -= 0.62)
    harbour.add(new BoxGeometry(2.4, 0.16, 0.55), z > 5 ? COLOURS.woodDark : COLOURS.wood, { p: [4, 1.12, z] });
  for (const z of [5, 2, -1, -4])
    for (const x of [2.95, 5.05]) harbour.add(new CylinderGeometry(0.13, 0.13, 2.4, 8), COLOURS.woodDark, { p: [x, 0, z] });
  harbour.add(new CylinderGeometry(0.07, 0.07, 1.9, 8), COLOURS.woodDark, { p: [5.05, 2.1, -4] });
  palm(harbour, -7, ground(HARBOUR, -7, 7.5).y, 7.5, 5, 1.1, 2.6);
  palm(harbour, -4.6, ground(HARBOUR, -4.6, 4.6).y, 4.6, 4.2, 0.9, 2);
  palm(harbour, 8.6, ground(HARBOUR, 8.6, 9).y, 9, 4.6, 1, 0.4);
  rock(harbour, 9.5, ground(HARBOUR, 9.5, 12.5).y, 12.5, 1.1, 0.4);
  rock(harbour, -8.8, ground(HARBOUR, -8.8, 13).y, 13, 0.9, 1.2);
  rock(harbour, -6.5, 0.3, 3.5, 0.7, 2);
  scene.add(harbour.mesh(material));
  const lamps = [new Vector3(5.05, 3.15, -4)];

  // Tuk's reef
  const reef = new Batch();
  island(reef, REEF.x, REEF.z, REEF.shape);
  palm(reef, -4, ground(REEF, -4, -64).y, -64, 5.5, 1.2, 2.8);
  palm(reef, 3.5, ground(REEF, 3.5, -56.5).y, -56.5, 4.8, 1, 0.4);
  palm(reef, -1, ground(REEF, -1, -68).y, -68, 5, 0.9, 1.6);
  palm(reef, -7.5, ground(REEF, -7.5, -59).y, -59, 4.4, 1.1, 2.2);
  rock(reef, -12, ground(REEF, -12, -66).y, -66, 1.2, 0.3);
  rock(reef, 11, ground(REEF, 11, -66).y, -66, 1, 1.1);
  rock(reef, -6, ground(REEF, -6, -48.5).y, -48.5, 0.8, 2.1);
  rock(reef, 13.4, 0.3, -53, 0.9, 0.7);
  for (const [x, z, c] of [
    [-3, -45.4, COLOURS.coral],
    [-2.3, -45.1, COLOURS.pink],
    [5.5, -46.2, COLOURS.sun],
    [6.1, -46.6, COLOURS.coral],
    [-11.5, -50.5, COLOURS.pink],
  ] as const)
    reef.add(new SphereGeometry(0.35, 8, 6), c, { p: [x, 0.12, z] });

  const stops: Stop[] = [];
  const addStop = (id: StopId, x: number, z: number, height: number, build: (b: Batch) => void) => {
    const f = stopFrame(reef, REEF, x, z, build);
    const ring = f.local(0, 2.4);
    const guide = f.local(2.4, 1.9);
    const middle = ring.clone().add(guide).multiplyScalar(0.5);
    stops.push({
      id,
      label: f.origin.clone().add(new Vector3(0, height, 0)),
      ring,
      guide,
      view: {
        target: middle.clone().add(new Vector3(0, 1.4, 0)),
        offset: f.out
          .clone()
          .multiplyScalar(9)
          .add(new Vector3(0, 4.2, 0)),
      },
    });
    return f;
  };

  // Chat patrol: a big shell with speech bubbles
  addStop('chat', -9.5, -54, 4.2, (b) => {
    const conch = [
      [0, 0],
      [0.9, 0.15],
      [1.15, 0.6],
      [1, 1.2],
      [0.65, 1.8],
      [0.3, 2.3],
      [0, 2.5],
    ].map(([r, y]) => new Vector2(r, y));
    b.add(new LatheGeometry(conch, 16), COLOURS.pink, { p: [-0.4, 0.55, 0], r: [0, 0, 1.15] });
    for (const [x, y, s] of [
      [0.7, 3.1, 1],
      [-0.7, 2.4, 0.75],
    ]) {
      b.add(new SphereGeometry(1, 16, 10), COLOURS.white, { p: [x, y, 0.3], s: [0.75 * s, 0.55 * s, 0.25] });
      b.add(new ConeGeometry(0.16, 0.4, 6), COLOURS.white, { p: [x - 0.2 * s, y - 0.55 * s, 0.3], r: [0, 0, Math.PI + 0.4] });
    }
  });

  // Vault builder: a rock arch with a vault door and a small block wall
  addStop('vault', 6, -66.5, 4, (b) => {
    b.add(new CircleGeometry(1.45, 20, 0, Math.PI), COLOURS.cave, { p: [0, 0.1, -0.15] })
      .add(new TorusGeometry(1.5, 0.7, 8, 18, Math.PI), COLOURS.rock, { p: [0, 0.1, 0] })
      .add(new CylinderGeometry(0.85, 0.85, 0.2, 24), COLOURS.steel, { p: [0, 0.95, 0.05], r: [Math.PI / 2, 0, 0] })
      .add(new TorusGeometry(0.3, 0.07, 6, 16), COLOURS.sun, { p: [0, 0.95, 0.18] });
    const blocks: At[] = [{ p: [2.3, 0.25, 0.4] }, { p: [3, 0.25, 0.4] }, { p: [2.65, 0.72, 0.4] }];
    for (const at of blocks) b.add(new BoxGeometry(0.66, 0.44, 0.44), COLOURS.blocks, at);
  });

  // The secret friend: a quiet bench looking out to sea, with a lantern
  const secret = addStop('secret', 10, -54.5, 3.4, (b) => {
    b.add(new BoxGeometry(2.2, 0.16, 0.7), COLOURS.wood, { p: [0, 0.65, 0] }).add(new BoxGeometry(2.2, 0.5, 0.12), COLOURS.wood, {
      p: [0, 1.15, -0.32],
    });
    for (const x of [-0.95, 0.95])
      for (const z of [-0.25, 0.25]) b.add(new BoxGeometry(0.14, 0.65, 0.14), COLOURS.woodDark, { p: [x, 0.32, z] });
    b.add(new CylinderGeometry(0.07, 0.07, 2.2, 8), COLOURS.woodDark, { p: [1.7, 1.1, 0] });
  });
  lamps.push(
    secret.origin
      .clone()
      .addScaledVector(new Vector3(secret.out.z, 0, -secret.out.x), 1.7)
      .add(new Vector3(0, 2.35, 0)),
  );
  scene.add(reef.mesh(material));

  for (const p of lamps) {
    const lamp = new Mesh(new SphereGeometry(0.26, 12, 8), lantern);
    lamp.position.copy(p);
    scene.add(lamp);
  }

  const glow = new MeshBasicMaterial({ color: COLOURS.sun, transparent: true, opacity: 0.8, depthWrite: false });
  const glows = new Map<StopId, Mesh>();
  for (const s of stops) {
    const ring = new Mesh(new RingGeometry(1.5, 1.95, 40), glow.clone());
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(s.ring).add(new Vector3(0, 0.12, 0));
    glows.set(s.id, ring);
    scene.add(ring);
  }

  // Koki's lookout and Lulu's treehouse, misty until their turn
  const far = new Batch();
  island(far, KOKI.x, KOKI.z, KOKI.shape, { sand: COLOURS.mist, hill: COLOURS.mistDark }, 20);
  far
    .add(new CylinderGeometry(0.9, 1.2, 9, 10), COLOURS.mistDark, { p: [KOKI.x, 8, KOKI.z] })
    .add(new ConeGeometry(1.9, 2.4, 10), COLOURS.mist, {
      p: [KOKI.x, 13.7, KOKI.z],
    });
  island(far, LULU.x, LULU.z, LULU.shape, { sand: COLOURS.mist, hill: COLOURS.mistDark }, 20);
  far
    .add(new CylinderGeometry(0.9, 1.3, 7, 10), COLOURS.mistDark, { p: [LULU.x, 7, LULU.z] })
    .add(new SphereGeometry(3.4, 14, 10), COLOURS.mist, { p: [LULU.x, 11.5, LULU.z] })
    .add(new SphereGeometry(2.4, 12, 8), COLOURS.mist, { p: [LULU.x + 2.6, 10, LULU.z + 1] });
  scene.add(far.mesh(material));

  const b = boat(material);
  b.outer.position.set(6.1, 0, -2.8);
  b.outer.rotation.y = Math.PI / 2;
  scene.add(b.outer);

  const tuk = new Tuk(material);
  scene.add(tuk.root);

  const hemi = new HemisphereLight('#ffffff', '#7fd6c2', 1.7);
  const sun = new DirectionalLight('#fff4dc', 2);
  sun.position.set(40, 60, 30);
  scene.add(hemi, sun);
  const sky = stars();
  scene.add(sky);

  /** Day for the light theme, night for the dark theme. */
  const theme = (night: boolean) => {
    const air = night ? '#0b2447' : '#bdf0fb';
    scene.background = new Color(air);
    (scene.fog as Fog).color.set(air);
    sea.color.set(night ? '#083a5e' : '#0fb3d1');
    hemi.color.set(night ? '#8fa8ff' : '#ffffff');
    hemi.groundColor.set(night ? '#0d2a40' : '#7fd6c2');
    hemi.intensity = night ? 0.75 : 1.7;
    sun.color.set(night ? '#c8d8ff' : '#fff4dc');
    sun.intensity = night ? 0.6 : 2;
    sun.position.set(night ? -30 : 40, 60, night ? 20 : 30);
    lantern.color.set(night ? '#ffd23f' : '#fff3c4');
    foam.color.set(night ? '#9fc3d6' : '#ffffff');
    sky.visible = night;
  };

  return {
    scene,
    theme,
    tuk,
    boat: b,
    foams,
    glows,
    stops,
    views: {
      harbour: { target: new Vector3(3, 1.6, 0), offset: new Vector3(-2.5, 5.5, 14) },
      island: { target: new Vector3(0, 2.2, -57), offset: new Vector3(0, 15, 30) },
    } satisfies Record<string, View>,
    spots: {
      harbour: ground(HARBOUR, 2.2, 5.6),
      beach: ground(REEF, 0.8, -47.6),
      /** Tuk's seat in the boat, in the boat's own space */
      seat: new Vector3(-0.7, 0.66, 0),
    },
    /** The boat's route from the jetty to Tuk's reef */
    route: new CatmullRomCurve3([
      new Vector3(6.1, 0, -2.8),
      new Vector3(6.8, 0, -13),
      new Vector3(4.5, 0, -26),
      new Vector3(1.6, 0, -38),
      new Vector3(1.2, 0, -43.2),
    ]),
  };
}

export type Built = ReturnType<typeof buildScene>;
