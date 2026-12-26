'use client';
// The Stage 1 test scene for the adventure (docs/ADVENTURE_PLAN.md). Its words are placeholders,
// not the guides' script: that is written in Stage 2 and approved before anything is voiced.
// The 3D engine loads only after the browser is known to support WebGL 2.
import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { island } from '@/content/islands';
import type { StopId, World, WorldStats } from './world/world';
import './adventure.css';

type Phase = 'start' | 'harbour' | 'sailing' | 'island' | 'stop';
type Problem = 'no-3d' | 'slow' | null;
type Pin = 'boat' | StopId;

const TUK = island('tuk');
const STOPS: StopId[] = ['chat', 'vault', 'secret'];
const titleOf = (id: StopId) => TUK.games.find((g) => g.id === id)!.title;

const prefers = (query: string) => typeof window !== 'undefined' && matchMedia(query).matches;
const noSubscribe = () => () => {};
const statsWanted = () => new URLSearchParams(location.search).has('stats');

/** A WebGL 2 context, or null when the device can't show 3D. */
function context(canvas: HTMLCanvasElement) {
  try {
    return canvas.getContext('webgl2', { antialias: true, alpha: false, stencil: false, powerPreference: 'low-power' });
  } catch {
    return null;
  }
}

export function Adventure() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const worldRef = useRef<World | null>(null);
  const pins = useRef(new Map<Pin, HTMLButtonElement>());
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const [phase, setPhase] = useState<Phase>('start');
  const [stop, setStop] = useState<StopId | null>(null);
  const [moving, setMoving] = useState(false);
  const [stats, setStats] = useState<WorldStats | null>(null);
  const showStats = useSyncExternalStore(noSubscribe, statsWanted, () => false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let cancelled = false;
    const load = async () => {
      const gl = context(canvas);
      if (!gl) return 'no-3d' as const;
      const { createWorld } = await import('./world/world');
      if (cancelled) return null;
      const world = createWorld(canvas, gl, {
        night: prefers('(prefers-color-scheme: dark)'),
        reducedMotion: prefers('(prefers-reduced-motion: reduce)'),
        onSlow: () => setProblem('slow'),
      });
      worldRef.current = world;
      for (const [id, el] of pins.current) world.bind(id, el);
      return 'ready' as const;
    };
    load()
      .then((result) => {
        if (result === 'no-3d') setProblem('no-3d');
        if (result === 'ready') setReady(true);
      })
      .catch((error: unknown) => {
        console.error(error);
        setProblem('no-3d');
      });
    return () => {
      cancelled = true;
      worldRef.current?.dispose();
      worldRef.current = null;
    };
  }, []);

  // Follow the light or dark theme and the reduced-motion setting as they change
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const onMotion = () => worldRef.current?.setReducedMotion(motion.matches);
    const onDark = () => worldRef.current?.setNight(dark.matches);
    motion.addEventListener('change', onMotion);
    dark.addEventListener('change', onDark);
    return () => {
      motion.removeEventListener('change', onMotion);
      dark.removeEventListener('change', onDark);
    };
  }, []);

  useEffect(() => {
    if (!showStats || !ready) return;
    const timer = setInterval(() => setStats(worldRef.current?.stats() ?? null), 500);
    return () => clearInterval(timer);
  }, [showStats, ready]);

  // Place the buttons that just appeared, then, once the camera has stopped and the buttons
  // work again, move focus to what the child can do next
  useEffect(() => {
    worldRef.current?.refresh();
    if (moving) return;
    if (phase === 'harbour') pins.current.get('boat')?.focus();
    if (phase === 'island') pins.current.get(stop ?? STOPS[0])?.focus();
    if (phase === 'stop') headingRef.current?.focus();
  }, [phase, stop, moving]);

  // One steady ref callback per pinned button, so React doesn't re-pin them on every render
  const [pin] = useState(() => {
    const make = (id: Pin) => (el: HTMLButtonElement | null) => {
      if (el) pins.current.set(id, el);
      else pins.current.delete(id);
      worldRef.current?.bind(id, el);
    };
    const refs = new Map<Pin, ReturnType<typeof make>>((['boat', ...STOPS] as Pin[]).map((id) => [id, make(id)]));
    return (id: Pin) => refs.get(id)!;
  });

  /** With reduced motion, a trip is a quick fade instead of a ride. */
  const fade = async (jump: () => Promise<void>) => {
    const el = fadeRef.current;
    if (!el) return jump();
    await el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards' }).finished;
    await jump();
    await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished;
  };

  const begin = () => {
    setPhase('harbour');
    worldRef.current?.greet();
  };

  const sail = async (to: 'island' | 'harbour') => {
    const world = worldRef.current;
    if (!world || moving) return;
    world.setInset({});
    setMoving(true);
    setPhase('sailing');
    const ride = () => world.sail(to);
    await (prefers('(prefers-reduced-motion: reduce)') ? fade(ride) : ride());
    setMoving(false);
    setPhase(to);
    if (to === 'island') setStop(null);
    world.greet();
  };

  const open = async (id: StopId) => {
    const world = worldRef.current;
    if (!world || moving) return;
    setStop(id);
    setMoving(true);
    await world.go(id);
    world.setInset(prefers('(min-width: 700px) and (orientation: landscape)') ? { right: 0.42 } : { bottom: 0.55 });
    setMoving(false);
    setPhase('stop');
  };

  const close = async () => {
    const world = worldRef.current;
    if (!world || moving) return;
    world.setInset({});
    setPhase('island');
    setMoving(true);
    await world.go('island');
    setMoving(false);
  };

  const onCardKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') void close();
  };

  const status =
    phase === 'start'
      ? ''
      : phase === 'harbour'
        ? "You're at the harbour. Tuk is waiting by the boat."
        : phase === 'sailing'
          ? 'Sailing…'
          : phase === 'island'
            ? `You're on ${TUK.title}. Pick a stop.`
            : `You're at ${titleOf(stop!)}.`;

  return (
    <main className="adv" data-adventure="" data-phase={phase} data-ready={ready ? '' : undefined}>
      <canvas ref={canvasRef} aria-hidden="true" />

      <div className="adv-pins">
        <button ref={pin('boat')} className="adv-pin" hidden={phase !== 'harbour'} disabled={moving} onClick={() => void sail('island')}>
          Sail to {TUK.title}
        </button>
        {STOPS.map((id, i) => (
          <button
            key={id}
            ref={pin(id)}
            className="adv-pin"
            data-next={i === 0 ? '' : undefined}
            hidden={phase !== 'island'}
            disabled={moving}
            onClick={() => void open(id)}
          >
            {titleOf(id)}
          </button>
        ))}
      </div>

      {(phase === 'island' || phase === 'stop') && (
        <div className="adv-bar">
          <button onClick={() => void sail('harbour')} disabled={moving}>
            Back to the harbour
          </button>
        </div>
      )}

      {phase === 'sailing' && !prefers('(prefers-reduced-motion: reduce)') && (
        <button className="adv-skip" onClick={() => worldRef.current?.skip()}>
          Skip
        </button>
      )}

      {phase === 'stop' && stop && (
        <>
          <div className="adv-dim" onClick={() => void close()} />
          <section className="adv-card" aria-labelledby="adv-card-title" onKeyDown={onCardKey}>
            <h2 id="adv-card-title" ref={headingRef} tabIndex={-1}>
              {titleOf(stop)}
            </h2>
            <p>Test scene: in Stage 3 the game opens here, with Tuk beside it.</p>
            <button onClick={() => void close()}>Back to the island</button>
          </section>
        </>
      )}

      {phase === 'start' && !problem && (
        <div className="adv-start">
          <h1>Cyber Islands</h1>
          <p>Adventure test scene</p>
          <button onClick={begin} disabled={!ready} aria-busy={!ready}>
            {ready ? 'Start the adventure' : 'Loading…'}
          </button>
          <p className="adv-links">
            <Link href="/">Simple version</Link> · <Link href="/#grown-ups">Grown-ups</Link>
          </p>
        </div>
      )}

      {problem === 'no-3d' && (
        <div className="adv-start" role="alert">
          <h1>Cyber Islands</h1>
          <p>This browser can&rsquo;t show the 3D adventure.</p>
          <Link className="adv-button" href="/">
            Play the simple version
          </Link>
        </div>
      )}

      {/* Every screen keeps a main heading; the start screen shows it, the others hide it */}
      {phase !== 'start' && !problem && <h1 className="adv-sr">Cyber Islands</h1>}

      {problem === 'slow' && phase !== 'start' && (
        <div className="adv-notice" role="status">
          <p>This device looks slow for 3D.</p>
          <Link href="/">Play the simple version</Link>
          <button onClick={() => setProblem(null)}>Keep going</button>
        </div>
      )}

      <div ref={fadeRef} className="adv-fade" />
      <p role="status" className="adv-sr">
        {status}
      </p>

      {stats && (
        <pre className="adv-stats" aria-hidden="true">
          {`${stats.fps} fps · ${stats.frameMs} ms (worst ${stats.worstMs})\n${stats.drawCalls} draws · ${stats.triangles} triangles\n${stats.width}×${stats.height} at ×${stats.pixelRatio}\n${stats.gpu}`}
        </pre>
      )}
    </main>
  );
}
