// Everything in the 3D world: the home harbour, the three islands, the boat and its routes, the
// sea and the sky. All of it is built from simple shapes in code.
import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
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
  Vector3,
} from 'three';
import type { IslandId } from '@/content/islands';
import { KOKI } from '../islands/koki';
import { LULU } from '../islands/lulu';
import { TUK } from '../islands/tuk';
import { buildIsland, SHAPE, type Island } from './island';
import { Batch, COLOURS, groundHeight, island, type IslandShape, palm, rock } from './shapes';

/** The harbour, or an island: where the boat can be. */
export type Port = 'home' | IslandId;

const HARBOUR = { x: 0, z: 12, shape: { sand: 8, shore: 11.5, hill: 0, peak: 0 } as IslandShape };
export const PLANS = [TUK, KOKI, LULU];

const ground = (x: number, z: number) => new Vector3(x, groundHeight(Math.hypot(x - HARBOUR.x, z - HARBOUR.z), HARBOUR.shape), z);
/** Where the sand meets the sea. */
const waterline = (s: IslandShape) => s.sand + (s.shore - s.sand) * (1 / 1.6) ** (1 / 1.6);

/** Where the boat stops: beside the jetty, or on an island's beach, to the right of the guide. */
const DOCKS = Object.fromEntries([['home', [6.1, -2.8]], ...PLANS.map((p) => [p.id, [p.x + 6, p.z + 18.6]])]) as Record<
  Port,
  [number, number]
>;

/** Points the boat passes on each trip, keeping clear of the islands. Each also works backwards. */
const TRIPS: [Port, Port, [number, number][]][] = [
  ['home', 'tuk', [[5, -8]]],
  [
    'home',
    'koki',
    [
      [9, -11],
      [21, -33],
    ],
  ],
  [
    'home',
    'lulu',
    [
      [9, -11],
      [11, -37],
      [-5, -63],
      [-9, -83],
    ],
  ],
  [
    'tuk',
    'koki',
    [
      [4, -15],
      [18, -35],
    ],
  ],
  [
    'koki',
    'lulu',
    [
      [18, -51],
      [0, -63],
      [-10, -83],
    ],
  ],
  [
    'lulu',
    'tuk',
    [
      [-10, -83],
      [6, -53],
      [9, -29],
      [2, -15],
    ],
  ],
];

export function route(from: Port, to: Port) {
  const trip = TRIPS.find(([a, b]) => (a === from && b === to) || (a === to && b === from))!;
  const points = [DOCKS[trip[0]], ...trip[2], DOCKS[trip[1]]].map(([x, z]) => new Vector3(x, 0, z));
  if (trip[0] !== from) points.reverse();
  return new CatmullRomCurve3(points, false, 'centripetal');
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
  scene.fog = new Fog('#bdf0fb', 110, 420);

  const sea = new MeshBasicMaterial({ color: '#0fb3d1' });
  const water = new Mesh(new PlaneGeometry(1400, 1400), sea);
  water.rotation.x = -Math.PI / 2;
  scene.add(water);

  const lantern = new MeshBasicMaterial({ color: '#fff3c4' });
  const foam = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false });
  for (const p of [HARBOUR, ...PLANS.map((i) => ({ x: i.x, z: i.z, shape: { ...SHAPE, peak: 0 } }))]) {
    const w = waterline(p.shape);
    const ring = new Mesh(new RingGeometry(w - 0.3, w + 1, 64), foam);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.x, 0.03, p.z);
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
  palm(harbour, -7, ground(-7, 7.5).y, 7.5, 5, 1.1, 2.6);
  palm(harbour, 8.6, ground(8.6, 11).y, 11, 4.6, 1, 0.4);
  rock(harbour, -8.8, ground(-8.8, 13).y, 13, 0.9, 1.2);
  rock(harbour, -6.5, 0.3, 3.5, 0.7, 2);
  scene.add(harbour.mesh(material));
  const lamp = new Mesh(new SphereGeometry(0.26, 12, 8), lantern);
  lamp.position.set(5.05, 3.15, -4);
  scene.add(lamp);

  const islands = Object.fromEntries(PLANS.map((p) => [p.id, buildIsland(p, material)])) as Record<IslandId, Island>;
  for (const i of Object.values(islands)) scene.add(i.group);
  // Tuk starts at the harbour. Guides move between places, so they belong to the scene itself
  for (const i of Object.values(islands)) scene.attach(i.guide.root);

  // One glowing ring, moved to the stop to play next
  const glow = new Mesh(
    new RingGeometry(1.5, 1.95, 40),
    new MeshBasicMaterial({ color: COLOURS.sun, transparent: true, opacity: 0.85, depthWrite: false }),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.visible = false;
  scene.add(glow);

  const b = boat(material);
  b.outer.position.set(DOCKS.home[0], 0, DOCKS.home[1]);
  b.outer.rotation.y = Math.PI / 2;
  scene.add(b.outer);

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
    hemi.color.set(night ? '#b4c0ff' : '#ffffff');
    hemi.groundColor.set(night ? '#0d2a40' : '#7fd6c2');
    hemi.intensity = night ? 1.25 : 1.7;
    sun.color.set(night ? '#c8d8ff' : '#fff4dc');
    sun.intensity = night ? 0.6 : 2;
    sun.position.set(night ? -30 : 40, 60, night ? 20 : 30);
    lantern.color.set(night ? '#ffd23f' : '#fff3c4');
    foam.color.set(night ? '#9fc3d6' : '#ffffff');
    sky.visible = night;
    for (const i of Object.values(islands)) i.night(night);
  };

  return {
    scene,
    theme,
    boat: b,
    foam,
    glow,
    islands,
    route,
    spots: {
      /** Where each guide stands at the harbour. Koki and Lulu come only for the Cyber Hero ending. */
      harbour: { tuk: ground(1.2, 5.2), koki: ground(-1.6, 5.6), lulu: ground(-4.2, 6.6) } satisfies Record<IslandId, Vector3>,
      /** Tuk's seat in the boat, in the boat's own space */
      seat: new Vector3(-0.7, 0.66, 0),
    },
  };
}
