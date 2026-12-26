// Runs the 3D world: camera glides, the boat ride, Tuk's moves and the buttons that sit over
// the scene. It draws only when something moves, at most 30 times a second when only the
// gentle idle movement is on, and not at all with reduced motion once the scene is still.
import { PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import { buildScene, type StopId, type View } from './scene';
import { vertexColoured } from './shapes';
import { easeInOut, Tweens } from './tween';

export type { StopId };
export type Place = 'harbour' | 'island' | StopId;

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
  readonly place: Place;
  /** Pins a page element (a button) to a point in the scene: 'boat' or a stop id. */
  bind(id: 'boat' | StopId, el: HTMLElement | null): void;
  go(place: Place): Promise<void>;
  sail(to: 'island' | 'harbour'): Promise<void>;
  /** Jumps to the end of whatever is moving */
  skip(): void;
  greet(): void;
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

export function createWorld(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, options: WorldOptions): World {
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, powerPreference: 'low-power' });
  const material = vertexColoured();
  const built = buildScene(material);
  const { scene, tuk, boat, views, spots, route, stops, glows, foams } = built;
  const camera = new PerspectiveCamera(45, 1, 0.5, 900);
  const tweens = new Tweens();

  let reduce = options.reducedMotion;
  let place: Place = 'harbour';
  let view: View = views.harbour;
  let fit = 1;
  let width = 1;
  let height = 1;
  const target = new Vector3();
  const inset = { bottom: 0, right: 0 };

  // Phones get fewer pixels: a sharp enough picture for much less work
  const coarse = matchMedia('(pointer: coarse)').matches;
  const maxRatio = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
  let quality = 1;
  let slowReported = false;

  const anchors = new Map<string, HTMLElement>();
  const stop = (id: StopId) => stops.find((s) => s.id === id)!;
  // A fresh vector each time: project() overwrites the vector it is given
  const anchorPoint = (id: string) =>
    id === 'boat' ? boat.outer.getWorldPosition(new Vector3()).add(new Vector3(0, 3.9, 0)) : stop(id as StopId).label.clone();

  const eye = (v: View) => v.target.clone().addScaledVector(v.offset, fit);
  const look = (position: Vector3, at: Vector3) => {
    camera.position.copy(position);
    target.copy(at);
    camera.lookAt(target);
  };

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
    applyInset();
    camera.updateProjectionMatrix();
    if (!tweens.busy) look(eye(view), view.target);
    draw();
  };

  // Time from each drawn frame to the next one: for the speed readout and the slow-device check
  const gaps: number[] = [];

  const idle = (t: number) => {
    tuk.idle(t);
    boat.inner.position.y = 0.06 * Math.sin(t * 1.6);
    boat.inner.rotation.x = 0.035 * Math.sin(t * 1.3);
    for (const f of foams) (f.material as { opacity: number }).opacity = 0.45 + 0.1 * Math.sin(t * 0.9);
    for (const g of glows.values()) g.scale.setScalar(1 + 0.06 * Math.sin(t * 3));
  };

  const draw = () => {
    renderer.render(scene, camera);
    // Read every label's width first, then move them, so the page lays out only once
    const pins = [...anchors].map(([id, el]) => ({ id, el, half: el.offsetWidth / 2 }));
    for (const { id, el, half } of pins) {
      const p = anchorPoint(id).project(camera);
      const x = ((p.x + 1) / 2) * width;
      const y = ((1 - p.y) / 2) * height;
      const off = p.z > 1 || x < -20 || x > width + 20 || y < 0 || y > height + 20;
      // Keep the whole label on screen; its pointer still points at the object
      const kept = Math.min(Math.max(x, half + 8), Math.max(half + 8, width - half - 8));
      el.style.transform = `translate(${kept.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.setProperty('--nudge', `${(x - kept).toFixed(1)}px`);
      el.toggleAttribute('data-offscreen', off);
    }
  };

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
    drewLast = busy || (!reduce && now - lastDraw >= 32);
    if (drewLast) {
      if (!reduce) idle(now / 1000);
      draw();
      lastDraw = now;
    }
    checkSpeed();
    if (busy || !reduce) request();
    else last = 0;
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

  built.theme(options.night);
  tuk.root.position.copy(spots.harbour);
  resize();
  tuk.root.lookAt(camera.position.x, tuk.root.position.y, camera.position.z);
  request();

  const glide = (to: View, seconds = 1.2) => {
    view = to;
    const fromEye = camera.position.clone();
    const fromTarget = target.clone();
    const toEye = eye(to);
    return run(seconds, (k) => {
      const p = fromEye.clone().lerp(toEye, k);
      p.y += Math.sin(Math.PI * k) * 2;
      look(p, fromTarget.clone().lerp(to.target, k));
    });
  };

  const placeGuide = async (to: Vector3) => {
    if (reduce || rush) tuk.root.position.copy(to);
    else await tuk.hop(tweens, to, 0.8, 1);
  };

  const faceCamera = () => tuk.face(tweens, eye(view), reduce || rush ? 0 : 0.4);

  const world: World = {
    get place() {
      return place;
    },
    bind(id, el) {
      if (el) anchors.set(id, el);
      else anchors.delete(id);
      draw();
    },
    async go(to) {
      place = to;
      const v = to === 'harbour' ? views.harbour : to === 'island' ? views.island : stop(to).view;
      const spot = to === 'harbour' ? spots.harbour : to === 'island' ? spots.beach : stop(to).guide;
      request();
      await Promise.all([glide(v), placeGuide(spot)]);
      await faceCamera();
      rush = false;
      draw();
    },
    async sail(to) {
      const forward = to === 'island';
      const end = forward ? views.island : views.harbour;
      const spot = forward ? spots.beach : spots.harbour;
      request();
      // Tuk hops into the boat
      const seat = boat.inner.localToWorld(spots.seat.clone());
      await placeGuide(seat);
      boat.inner.attach(tuk.root);
      tuk.root.position.copy(spots.seat);
      tuk.root.rotation.set(0, Math.PI / 2, 0);

      const fromEye = camera.position.clone();
      const fromTarget = target.clone();
      view = end;
      const toEye = eye(end);
      await run(
        5,
        (k) => {
          const u = forward ? k : 1 - k;
          const p = route.getPointAt(u);
          const ahead = route.getPointAt(Math.min(1, Math.max(0, u + (forward ? 0.02 : -0.02))));
          const dir = ahead.clone().sub(p);
          if (dir.lengthSq() > 1e-6) {
            dir.normalize();
            boat.outer.rotation.y = Math.atan2(-dir.z, dir.x);
          }
          boat.outer.position.copy(p);
          // The camera follows the boat, starting from where it was and ending at the island's view
          const chaseEye = p
            .clone()
            .addScaledVector(dir, -10 * fit)
            .add(new Vector3(0, 5, 0));
          const chaseTarget = p
            .clone()
            .addScaledVector(dir, 4)
            .add(new Vector3(0, 1.2, 0));
          const a = smooth(0, 0.2, k);
          const b = smooth(0.75, 1, k);
          look(fromEye.clone().lerp(chaseEye, a).lerp(toEye, b), fromTarget.clone().lerp(chaseTarget, a).lerp(end.target, b));
        },
        (k) => k,
      );

      // Tuk hops out onto the beach. attach() keeps the boat's tilt and can store the turn as a
      // flipped angle, which face() would misread, so keep only a plain turn
      scene.attach(tuk.root);
      tuk.root.rotation.set(0, boat.outer.rotation.y + Math.PI / 2, 0);
      await placeGuide(spot);
      await faceCamera();
      place = to;
      rush = false;
      draw();
    },
    skip() {
      rush = true;
      tweens.finish();
      request();
    },
    refresh() {
      draw();
    },
    greet() {
      if (reduce) return;
      void tuk.wave(tweens);
      request();
    },
    setInset({ bottom = 0, right = 0 }) {
      const from = { ...inset };
      void run(0.45, (k) => {
        inset.bottom = from.bottom + (bottom - from.bottom) * k;
        inset.right = from.right + (right - from.right) * k;
        applyInset();
        camera.updateProjectionMatrix();
      });
      request();
    },
    setNight(night) {
      built.theme(night);
      draw();
    },
    setReducedMotion(r) {
      reduce = r;
      if (r) tuk.rest();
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
  return world;
}
