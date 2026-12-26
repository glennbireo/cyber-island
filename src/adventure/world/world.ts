// Runs the 3D world: camera glides, boat rides, the guides' moves and the buttons that sit over
// the scene. It knows nothing about the games' rules: the page tells it where to go and what to
// show. It draws only when something moves, at most 30 times a second when only the gentle idle
// movement is on, and not at all when a game card is open or with reduced motion, once still.
import { PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import type { IslandId } from '@/content/islands';
import type { StopState } from '@/core/journey';
import type { Cue } from '@/core/game';
import type { GameId } from '@/state/app';
import type { Guide } from '../guides/guide';
import type { View } from './island';
import { buildScene, type Port } from './scene';
import { vertexColoured } from './shapes';
import { easeInOut, linear, Tweens } from './tween';

export type { Port };
/** A page button's place in the scene: over an island, or over a stop. */
export type PinId = IslandId | GameId;

export interface WorldStats {
  /** Animation frames a second while the scene is moving */
  fps: number;
  /** Average and worst time between frames, in milliseconds */
  frameMs: number;
  worstMs: number;
  drawCalls: number;
  triangles: number;
  pixelRatio: number;
  width: number;
  height: number;
  gpu: string;
}

export interface WorldOptions {
  night: boolean;
  reducedMotion: boolean;
  /** Called once if the device stays slow even at the lowest resolution */
  onSlow: () => void;
}

export interface World {
  /** Pins a page element (a button) to an island or a stop. */
  bind(id: PinId, el: HTMLElement | null): void;
  /** Sails from wherever the boat is. On an island, that island's guide is waiting. */
  sail(to: Port): Promise<void>;
  /** The guide leads the way to a stop, and the camera follows. */
  walkTo(game: GameId): Promise<void>;
  /** Steps back to see the whole island. */
  overview(): Promise<void>;
  /** Shows which stops are done, which is next and which wait. */
  showStops(id: IslandId, states: { game: string; state: StopState }[]): void;
  /** A move in the open game: how far it has got (0 to 1), and how the guide takes it. */
  react(game: GameId, progress: number, cue?: Cue): void;
  /** All three guides together at the harbour, for the Cyber Hero ending. */
  gather(on: boolean): void;
  /** A guide's mouth follows their voice while they talk. Null when they stop. */
  speak(who: IslandId, level: (() => number) | null): void;
  greet(): void;
  cheer(): void;
  /** Jumps to the end of whatever is moving */
  skip(): void;
  /** Draws once: after pinned buttons appear, so they are placed even when nothing moves. */
  refresh(): void;
  /** Keeps the scene's centre clear of a card: fractions of the screen it covers. */
  setInset(inset: { bottom?: number; right?: number }): void;
  setNight(night: boolean): void;
  setReducedMotion(reduce: boolean): void;
  stats(): WorldStats;
  dispose(): void;
}

const smooth = (a: number, b: number, k: number) => {
  const x = Math.min(1, Math.max(0, (k - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const turnBetween = (a: number, b: number) => ((((b - a) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
/** The top of the screen is kept for the bar, so labels stay below it. */
const TOP = 120;

export function createWorld(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, options: WorldOptions): World {
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, powerPreference: 'low-power' });
  const material = vertexColoured();
  const built = buildScene(material);
  const { scene, islands, boat, spots, route, glow, foam } = built;
  const guides = Object.values(islands).map((i) => i.guide);
  const camera = new PerspectiveCamera(45, 1, 0.5, 1200);
  const tweens = new Tweens();

  let reduce = options.reducedMotion;
  let port: Port = 'home';
  let gathered = false;
  let fit = 1;
  let width = 1;
  let height = 1;
  const target = new Vector3();
  const inset = { bottom: 0, right: 0 };

  // All three islands in view. A tall phone screen looks from higher up, so they stack above each other
  const home: View = { target: new Vector3(), offset: new Vector3() };
  const frameHome = () => {
    const tall = Math.min(1, Math.max(0, (1.25 - camera.aspect) / 0.75));
    home.target.set(0, 0, -28 - 12 * tall);
    home.offset.set(0, 34 + 36 * tall, 80 + 30 * tall);
  };
  let view: View = home;

  // Phones get fewer pixels: a sharp enough picture for much less work
  const coarse = matchMedia('(pointer: coarse)').matches;
  const maxRatio = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
  let quality = 1;
  let slowReported = false;

  const anchors = new Map<PinId, HTMLElement>();
  const stops = new Map(Object.values(islands).flatMap((i) => i.stops.map((s) => [s.game, s] as const)));
  const anchorPoint = (id: PinId) => (stops.get(id as GameId)?.label ?? islands[id as IslandId].label).clone();

  // On a phone held upright a stop shares the screen with its card, so step back further to fit it in
  const isStop = (v: View) => [...stops.values()].some((s) => s.view === v);
  const eye = (v: View) => v.target.clone().addScaledVector(v.offset, v === home ? 1 : isStop(v) && camera.aspect < 1 ? fit * 1.3 : fit);
  const look = (position: Vector3, at: Vector3) => {
    camera.position.copy(position);
    target.copy(at);
    camera.lookAt(target);
  };
  const here = () => (port === 'home' ? null : islands[port]);
  const guideHere = (): Guide => (here() ?? islands.tuk).guide;

  // While "Skip" is pressed, every new move jumps straight to its end
  let rush = false;
  const run = (seconds: number, step: (k: number) => void, ease = easeInOut) => tweens.run(rush || reduce ? 0 : seconds, step, ease);

  const applyInset = () => {
    const x = (width * inset.right) / 2;
    const y = (height * inset.bottom) / 2;
    if (x || y) camera.setViewOffset(width, height, x, y, width, height);
    else camera.clearViewOffset();
  };

  const resize = () => {
    const box = canvas.parentElement!.getBoundingClientRect();
    width = Math.max(1, Math.round(box.width));
    height = Math.max(1, Math.round(box.height));
    renderer.setPixelRatio(maxRatio * quality);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Tall phone screens see less across, so the camera widens its view and steps back a little
    camera.fov = 45 + 12 * Math.min(1, Math.max(0, (1 - camera.aspect) / 0.55));
    fit = Math.min(1.75, Math.max(1, Math.sqrt(1.3 / camera.aspect)));
    frameHome();
    applyInset();
    camera.updateProjectionMatrix();
    if (!tweens.busy) look(eye(view), view.target);
    draw();
  };

  // Time from each drawn frame to the next one: for the speed readout and the slow-device check
  const gaps: number[] = [];

  const idle = (t: number) => {
    for (const g of guides) g.idle(t);
    boat.inner.position.y = 0.06 * Math.sin(t * 1.6);
    boat.inner.rotation.x = 0.035 * Math.sin(t * 1.3);
    foam.opacity = 0.45 + 0.1 * Math.sin(t * 0.9);
    glow.scale.setScalar(1 + 0.06 * Math.sin(t * 3));
  };

  const draw = () => {
    renderer.render(scene, camera);
    // Read every label's size first, then move them, so the page lays out only once
    const pins = [...anchors].map(([id, el]) => ({ id, el, half: el.offsetWidth / 2, tall: el.offsetHeight }));
    for (const { id, el, half, tall } of pins) {
      if (!half) continue;
      const p = anchorPoint(id).project(camera);
      const x = ((p.x + 1) / 2) * width;
      const y = ((1 - p.y) / 2) * height;
      const off = p.z > 1 || x < -60 || x > width + 60 || y < -60 || y > height + 60;
      // Keep the whole label on screen; its pointer still points at the object
      const keptX = Math.min(Math.max(x, half + 8), Math.max(half + 8, width - half - 8));
      const keptY = Math.min(Math.max(y, TOP), height - tall / 2);
      el.style.transform = `translate(${keptX.toFixed(1)}px, ${keptY.toFixed(1)}px)`;
      el.style.setProperty('--nudge', `${(x - keptX).toFixed(1)}px`);
      el.toggleAttribute('data-offscreen', off);
    }
  };

  /** With a card open nothing fidgets, so the phone rests while the child reads. */
  const still = () => reduce || inset.bottom > 0 || inset.right > 0;

  /** Who is talking, and how loud. The one thing that moves while a card is open */
  let voice: { guide: Guide; level: () => number } | null = null;

  let raf = 0;
  let last = 0;
  let lastDraw = 0;
  let drewLast = false;
  let disposed = false;
  const request = () => {
    if (!raf && !disposed && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const frame = (now: number) => {
    raf = 0;
    const gap = last ? now - last : 0;
    last = now;
    const busy = tweens.update(Math.min(0.1, gap / 1000 || 1 / 60));
    if (gap && drewLast) {
      gaps.push(gap);
      if (gaps.length > 90) gaps.shift();
    }
    const talking = !!voice && !reduce;
    drewLast = busy || ((!still() || talking) && now - lastDraw >= 32);
    if (drewLast) {
      if (!still()) idle(now / 1000);
      if (talking) voice!.guide.talk(voice!.level());
      draw();
      lastDraw = now;
    }
    checkSpeed();
    if (busy || talking || !still()) request();
    else {
      last = 0;
      drewLast = false;
      draw();
    }
  };

  /** If the frames stay slow, draw fewer pixels. If that's not enough, say so once. */
  const checkSpeed = () => {
    if (gaps.length < 60 || slowReported) return;
    const average = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    if (average < 45) return;
    gaps.length = 0;
    if (quality > 0.6) {
      quality = quality > 0.8 ? 0.75 : 0.55;
      resize();
    } else {
      slowReported = true;
      options.onSlow();
    }
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas.parentElement!);
  const onVisible = () => {
    last = 0;
    request();
  };
  document.addEventListener('visibilitychange', onVisible);
  const onRestored = () => {
    resize();
    request();
  };
  canvas.addEventListener('webglcontextrestored', onRestored);

  /** Puts a guide somewhere at once, facing the camera's side of the sea. */
  const place = (g: Guide, at: Vector3) => {
    scene.attach(g.root);
    g.root.position.copy(at);
    g.root.rotation.set(0, 0, 0);
  };
  /** Everyone where they belong: at home on their own island, and Tuk also at the harbour. */
  const settle = () => {
    for (const i of Object.values(islands)) {
      const visiting = port === 'home' && (gathered || i.id === 'tuk');
      place(i.guide, visiting ? spots.harbour[i.id] : i.beach);
    }
  };

  built.theme(options.night);
  settle();
  resize();
  request();

  /** On an island the camera swings round the middle, so it never cuts through the hill. */
  const glide = (to: View, seconds = 1.2, ease = easeInOut) => {
    view = to;
    const fromEye = camera.position.clone();
    const fromTarget = target.clone();
    const toEye = eye(to);
    const middle = here()?.centre;
    if (!middle) return run(seconds, (k) => look(fromEye.clone().lerp(toEye, k), fromTarget.clone().lerp(to.target, k)), ease);
    const a = fromEye.clone().sub(middle);
    const b = toEye.clone().sub(middle);
    const angle = Math.atan2(a.x, a.z);
    const turn = turnBetween(angle, Math.atan2(b.x, b.z));
    const [ra, rb] = [Math.hypot(a.x, a.z), Math.hypot(b.x, b.z)];
    return run(
      seconds,
      (k) => {
        const r = ra + (rb - ra) * k;
        const at = angle + turn * k;
        const p = new Vector3(middle.x + Math.sin(at) * r, a.y + (b.y - a.y) * k, middle.z + Math.cos(at) * r);
        look(p, fromTarget.clone().lerp(to.target, k));
      },
      ease,
    );
  };

  const faceCamera = (g: Guide) => g.face(tweens, eye(view), reduce || rush ? 0 : 0.35);

  return {
    bind(id, el) {
      if (el) anchors.set(id, el);
      else anchors.delete(id);
    },
    async sail(to) {
      if (to === port) return;
      const from = port;
      const curve = route(from, to);
      const tuk = islands.tuk.guide;
      const riding = from === 'home' && to === 'tuk';
      const end = to === 'home' ? home : islands[to].arrival;
      glow.visible = false;
      request();
      // Tuk rides along to his own reef. Koki and Lulu wait for the child on their beaches
      if (riding) {
        const seat = boat.inner.localToWorld(spots.seat.clone());
        if (reduce || rush) tuk.root.position.copy(seat);
        else await tuk.hop(tweens, seat, 0.8, 1);
        boat.inner.attach(tuk.root);
        tuk.root.position.copy(spots.seat);
        tuk.root.rotation.set(0, Math.PI / 2, 0);
      }

      const fromEye = camera.position.clone();
      const fromTarget = target.clone();
      const fromTurn = boat.outer.rotation.y;
      view = end;
      const toEye = eye(end);
      let moved = false;
      await run(
        5,
        (k) => {
          const p = curve.getPointAt(k);
          const dir = curve.getTangentAt(k);
          const heading = Math.atan2(-dir.z, dir.x);
          // The boat turns round first, instead of flipping when it leaves a beach
          boat.outer.rotation.y = fromTurn + turnBetween(fromTurn, heading) * smooth(0, 0.18, k);
          boat.outer.position.copy(p);
          if (k > 0.5 && !moved) {
            // Half way, out of sight, everyone goes to where the child will find them
            moved = true;
            port = to;
            if (!riding) settle();
          }
          // The camera follows the boat, starting from where it was and ending at the new view
          const back = new Vector3(-Math.cos(boat.outer.rotation.y), 0, Math.sin(boat.outer.rotation.y));
          const chaseEye = p
            .clone()
            .addScaledVector(back, 11 * fit)
            .setY(6);
          const chaseTarget = p.clone().addScaledVector(back, -4).setY(1.6);
          const a = smooth(0, 0.25, k);
          const b = smooth(0.72, 1, k);
          look(fromEye.clone().lerp(chaseEye, a).lerp(toEye, b), fromTarget.clone().lerp(chaseTarget, a).lerp(end.target, b));
        },
        (k) => k * k * (3 - 2 * k),
      );
      port = to;
      if (riding) {
        // attach() keeps the boat's tilt, so keep only a plain turn
        scene.attach(tuk.root);
        tuk.root.rotation.set(0, boat.outer.rotation.y + Math.PI / 2, 0);
        if (reduce || rush) tuk.root.position.copy(islands.tuk.beach);
        else await tuk.hop(tweens, islands.tuk.beach, 0.8, 1);
      }
      await faceCamera(guideHere());
      rush = false;
      draw();
    },
    async walkTo(game) {
      const at = here();
      const stop = stops.get(game);
      if (!at || !stop) return;
      const { guide } = at;
      const points = at.path(guide.root.position, stop.guide);
      request();
      const hops = async () => {
        for (const p of points) {
          if (reduce || rush) {
            guide.root.position.copy(p);
            continue;
          }
          void guide.face(tweens, p, 0.12);
          await guide.hop(tweens, p, 0.34, 0.7);
        }
      };
      await Promise.all([glide(stop.view, Math.max(1.2, points.length * 0.34)), hops()]);
      await faceCamera(guide);
      rush = false;
      draw();
    },
    async overview() {
      const at = here();
      if (!at) return;
      request();
      await glide(at.overview);
      await faceCamera(at.guide);
      rush = false;
      draw();
    },
    showStops(id, states) {
      const at = islands[id];
      at.lanterns(states.map((s) => s.state));
      for (const [i, { state }] of states.entries()) at.stops[i].show(state === 'done' ? 1 : 0);
      if (port === id) {
        const next = at.stops[states.findIndex((s) => s.state === 'next')];
        glow.visible = !!next;
        if (next) glow.position.copy(next.ring).setY(next.ring.y + 0.06);
      }
      draw();
    },
    react(game, progress, cue) {
      const stop = stops.get(game)!;
      const from = stop.shown;
      void run(0.5, (k) => stop.show(from + (progress - from) * k));
      if (!reduce) {
        const g = guideHere();
        // The secret friend stays calm: the guide nods and never bounces
        const calm = game === 'secret';
        if (progress === 1 || cue === 'yay') void (calm ? g.nod(tweens) : g.cheer(tweens, progress === 1 ? 3 : 1));
        else if (cue === 'hmm') void g.think(tweens);
        else if (cue === 'tick') void g.nod(tweens);
      }
      request();
      draw();
    },
    gather(on) {
      gathered = on;
      if (port === 'home') settle();
      draw();
    },
    speak(who, level) {
      const { guide } = islands[who];
      if (voice && (!level || voice.guide !== guide)) voice.guide.talk(0);
      voice = level && { guide, level };
      if (!reduce) request();
    },
    greet() {
      if (reduce) return;
      for (const g of port === 'home' && gathered ? guides : [guideHere()]) void g.wave(tweens);
      request();
    },
    cheer() {
      if (reduce) return;
      for (const g of port === 'home' && gathered ? guides : [guideHere()]) void g.cheer(tweens, 3);
      request();
    },
    skip() {
      rush = true;
      tweens.finish();
      request();
    },
    refresh() {
      draw();
    },
    setInset({ bottom = 0, right = 0 }) {
      const from = { ...inset };
      void run(
        0.4,
        (k) => {
          inset.bottom = from.bottom + (bottom - from.bottom) * k;
          inset.right = from.right + (right - from.right) * k;
          applyInset();
          camera.updateProjectionMatrix();
        },
        linear,
      );
      request();
      draw();
    },
    setNight(night) {
      built.theme(night);
      draw();
    },
    setReducedMotion(r) {
      reduce = r;
      if (r) for (const g of guides) g.rest();
      request();
      draw();
    },
    stats() {
      const average = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
      const gl = renderer.getContext();
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      return {
        fps: average ? Math.round(1000 / average) : 0,
        frameMs: Math.round(average * 10) / 10,
        worstMs: Math.round(Math.max(0, ...gaps)),
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        pixelRatio: Math.round(renderer.getPixelRatio() * 100) / 100,
        width,
        height,
        gpu: String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)),
      };
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisible);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      scene.traverse((o) => {
        const mesh = o as { geometry?: { dispose(): void }; material?: { dispose(): void } };
        mesh.geometry?.dispose();
        mesh.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
