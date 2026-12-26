'use client';
// The adventure (docs/ADVENTURE_PLAN.md). This is the only part that knows about all three:
// - the world (Three.js) draws, and moves the camera and the guides
// - the journey (src/core/journey.ts) says which challenge is next, from the badges
// - the games are the simple version's own, on a card over the scene
// The 3D engine loads only after the browser is known to support WebGL 2.
import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CertificateDialog } from '@/components/CertificateDialog';
import { Symbols, Use } from '@/components/ui';
import { ISLANDS, TOTAL_GAMES, island, type CertificateId, type IslandId } from '@/content/islands';
import { SCRIPT, type Line } from '@/content/script/en';
import { isComplete, tally } from '@/core/badges';
import { nextIsland, nextStop, stopStates, suggestedIsland } from '@/core/journey';
import { saveForOffline } from '@/lib/offline';
import { saveSound, soundWanted } from '@/lib/settings';
import { startAudio } from '@/lib/sound';
import type { BugsState } from '@/core/games/bugs';
import { clearAll, closeGame, getState, openCert, openGame, setSound, startAdventure, useApp, type GameId } from '@/state/app';
import { INTROS } from '@/content/intros';
import { progress } from './progress';
import { GameCard } from './ui/GameCard';
import { Speaker } from './ui/Speaker';
import { createPlayer, type Player } from './voice/player';
import { newWords, reading, type Reading } from './voice/reading';
import type { PinId, World, WorldStats } from './world/world';
import './adventure.css';

type Phase = 'start' | 'home' | 'travel' | 'island' | 'playing' | 'finished';
type Problem = 'no-3d' | 'slow' | null;

const PINS: PinId[] = ISLANDS.flatMap((i) => [i.id, ...i.games.map((g) => g.id as GameId)]);
const ISLAND_OF = Object.fromEntries(ISLANDS.flatMap((i) => i.games.map((g) => [g.id, i.id]))) as Record<GameId, IslandId>;
const titleOf = (k: IslandId, game: string) => island(k).games.find((g) => g.id === game)!.title;

const prefers = (query: string) => typeof window !== 'undefined' && matchMedia(query).matches;
const calm = () => prefers('(prefers-reduced-motion: reduce)');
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
  const againRef = useRef<HTMLDialogElement>(null);
  const worldRef = useRef<World | null>(null);
  const pins = useRef(new Map<PinId, HTMLButtonElement>());
  /** "Skip" goes all the way to the next thing to do, not just to the end of one move */
  const skipping = useRef(false);
  const endPause = useRef<(() => void) | null>(null);
  const heroShown = useRef(false);
  const voiceRef = useRef<Player | null>(null);
  /** What the open card said last, so only its new words are read out */
  const lastRead = useRef<Reading | null>(null);
  /** Goes up with every trip, so a certificate never opens after the child has moved on */
  const trips = useRef(0);

  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const [phase, setPhase] = useState<Phase>('start');
  const [here, setHere] = useState<IslandId | null>(null);
  const [game, setGame] = useState<GameId | null>(null);
  const [won, setWon] = useState(false);
  const [line, setLine] = useState<Line | null>(null);
  const [sound, setSoundOn] = useState(true);
  const [stats, setStats] = useState<WorldStats | null>(null);
  const showStats = useSyncExternalStore(noSubscribe, statsWanted, () => false);
  const badges = useApp((s) => s.badges);

  // The badges, and every move the child makes in a game: the scene and the guide react to it
  useEffect(() => {
    startAdventure((id, state) => {
      worldRef.current?.react(id, progress(id, state), state.fx.cues.at(-1));
      if (state.fx.won) setWon(true);
      const now = reading(id, state);
      const words = newWords(lastRead.current, now);
      lastRead.current = now;
      const voice = voiceRef.current;
      // In the rush of a Bug squad round, let one remark finish before the next
      if (!voice || (id === 'bugs' && (state as BugsState).running && voice.speaking())) return;
      if (state.fx.won) words.push(SCRIPT.won(ISLAND_OF[id]).text);
      if (words.length) void voice.say(ISLAND_OF[id], words, 'instead', 350); // after the beep
    });
  }, []);

  useEffect(() => {
    let talker: IslandId | null = null;
    const voice = createPlayer((s) => {
      if (s) worldRef.current?.speak(s.who, s.level);
      else if (talker) worldRef.current?.speak(talker, null);
      talker = s?.who ?? null;
    });
    voiceRef.current = voice;
    const onHide = () => document.hidden && voice.stop();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      voice.turnOn(false);
    };
  }, []);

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
        reducedMotion: calm(),
        onSlow: () => setProblem('slow'),
      });
      worldRef.current = world;
      for (const [id, el] of pins.current) world.bind(id, el);
      for (const { id } of ISLANDS) world.showStops(id, stopStates(getState().badges, id));
      return 'ready' as const;
    };
    load()
      .then((result) => {
        if (result === 'no-3d') setProblem('no-3d');
        if (result !== 'ready') return;
        setReady(true);
        void saveForOffline();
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

  // Place the buttons that just appeared, then move focus to what the child can do next
  useEffect(() => {
    worldRef.current?.refresh();
    const now = getState().badges;
    if (phase === 'home') pins.current.get(suggestedIsland(now) ?? 'tuk')?.focus();
    if (phase === 'island' && here) pins.current.get((nextStop(now, here) ?? island(here).games[0].id) as GameId)?.focus();
    if (phase === 'playing' || phase === 'finished') headingRef.current?.focus();
  }, [phase, here, game]);

  // One steady ref callback per pinned button, so React doesn't re-pin them on every render
  const [pin] = useState(() => {
    const make = (id: PinId) => (el: HTMLButtonElement | null) => {
      if (el) pins.current.set(id, el);
      else pins.current.delete(id);
      worldRef.current?.bind(id, el);
    };
    const refs = new Map(PINS.map((id) => [id, make(id)]));
    return (id: PinId) => refs.get(id)!;
  });

  /** Moves through the world. With reduced motion, a trip is a quick fade instead of a ride. */
  const travel = async (go: (world: World) => Promise<void>) => {
    const world = worldRef.current!;
    trips.current++;
    if (skipping.current) world.skip();
    const el = fadeRef.current;
    if (!calm() || !el) return go(world);
    await el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards' }).finished;
    await go(world);
    await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished;
  };

  /** Shows a line and says it. A trip the child skips is silent. */
  const tell = (l: Line, how?: 'after') => {
    setLine(l);
    return skipping.current ? Promise.resolve() : (voiceRef.current?.say(l.who, [l.text], how) ?? Promise.resolve());
  };

  /** Time to read a short line and to hear it (but never stuck), unless the child skips. */
  const pause = (ms: number, voice: Promise<void> = Promise.resolve()) =>
    skipping.current
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          const wait = (time: number) => new Promise<void>((r) => setTimeout(r, time));
          const done = () => {
            if (endPause.current === done) endPause.current = null;
            resolve();
          };
          endPause.current = done;
          void Promise.all([wait(ms), Promise.race([voice, wait(9000)])]).then(done);
        });

  /** After a moment to enjoy it, unless the child has already set off somewhere else. */
  const certificateSoon = async (k: CertificateId) => {
    const trip = trips.current;
    await pause(1800);
    if (trip === trips.current) openCert(k);
  };

  const skip = () => {
    skipping.current = true;
    endPause.current?.();
    voiceRef.current?.stop();
    worldRef.current?.skip();
  };

  const showStops = (k: IslandId) => worldRef.current?.showStops(k, stopStates(getState().badges, k));

  /** Puts the open card away. */
  const putAway = () => {
    voiceRef.current?.stop();
    if (game) closeGame(game);
    setGame(null);
    setWon(false);
    worldRef.current?.setInset({});
  };

  /** The guide leads the way to a challenge, and its card opens. */
  const lead = async (k: IslandId, id: GameId) => {
    setPhase('travel');
    await travel((w) => w.walkTo(id));
    skipping.current = false;
    openGame(id, sound);
    worldRef.current?.setInset(prefers('(min-width: 700px) and (orientation: landscape)') ? { right: 0.46 } : { bottom: 0.6 });
    setLine(null);
    setHere(k);
    setGame(id);
    setPhase('playing');
    lastRead.current = reading(id, getState().islands[k]!.games[id]);
    void voiceRef.current?.say(k, [INTROS[id].intro, ...lastRead.current.now], 'after');
  };

  /** Steps back to the whole island. Resting: some challenges are left. Finished: none are. */
  const lookAround = async (k: IslandId, celebrate: boolean) => {
    setPhase('travel');
    const next = nextStop(getState().badges, k);
    void tell(next ? SCRIPT.resting(k, titleOf(k, next)) : SCRIPT.finished(k, nextIsland(getState().badges, k)));
    const trip = travel((w) => w.overview());
    showStops(k);
    await trip;
    skipping.current = false;
    setPhase(next ? 'island' : 'finished');
    if (!next) worldRef.current?.cheer();
    if (celebrate) await certificateSoon(k);
  };

  const visit = async (k: IslandId) => {
    putAway();
    setPhase('travel');
    void tell(SCRIPT.sailing(k, island(k).title));
    await travel((w) => w.sail(k));
    setHere(k);
    showStops(k);
    const next = nextStop(getState().badges, k) as GameId | null;
    if (!next) return lookAround(k, false);
    const hello = tell(SCRIPT.hello(k), 'after');
    worldRef.current?.greet();
    await pause(2200, hello);
    await lead(k, next);
  };

  const goHome = async () => {
    const hero = isComplete(getState().badges, 'all');
    putAway();
    setPhase('travel');
    void tell(SCRIPT.sailingHome());
    worldRef.current?.gather(hero);
    await travel((w) => w.sail('home'));
    skipping.current = false;
    setHere(null);
    arriveHome(hero ? SCRIPT.hero() : SCRIPT.harbour());
    if (hero && !heroShown.current) {
      heroShown.current = true;
      worldRef.current?.cheer();
      await certificateSoon('all');
    }
  };

  const arriveHome = (say: Line) => {
    void tell(say, 'after');
    setPhase('home');
    worldRef.current?.greet();
  };

  const begin = () => {
    const on = soundWanted() && startAudio();
    setSoundOn(on);
    voiceRef.current?.turnOn(on);
    const { badges: now } = getState();
    const hero = isComplete(now, 'all');
    worldRef.current?.gather(hero);
    arriveHome(hero ? SCRIPT.hero() : tally(now, 'all')[0] ? SCRIPT.welcomeBack() : SCRIPT.welcome());
  };

  /** After a win: on to the next challenge, or a look at the finished island. */
  const onwards = async () => {
    const k = here!;
    const next = nextStop(getState().badges, k) as GameId | null;
    const justFinished = !next && !finishedBefore.current.has(k);
    putAway();
    showStops(k);
    if (!next) {
      finishedBefore.current.add(k);
      return lookAround(k, justFinished);
    }
    void tell(SCRIPT.onwards(k));
    await lead(k, next);
  };
  /** Islands whose certificate has already been offered, or that were finished before this visit */
  const finishedBefore = useRef(new Set<IslandId>());

  const replay = (k: IslandId, id: GameId) => {
    if (isComplete(getState().badges, k)) finishedBefore.current.add(k);
    voiceRef.current?.stop();
    void lead(k, id);
  };

  const closeCard = () => {
    putAway();
    void lookAround(here!, false);
  };

  /** "Hear it again" and "Read it to me": the guide's line, or the open card with its choices. */
  const read = (what: 'line' | 'card' | 'idea') => {
    const voice = voiceRef.current;
    if (what === 'line' && line) return void voice?.say(line.who, [line.text]);
    if (!here || !game) return;
    const { now, choices } = reading(game, getState().islands[here]!.games[game]);
    const { remember, idea } = INTROS[game];
    void voice?.say(here, what === 'idea' ? [remember, idea] : [...now, ...choices]);
  };

  const toggleSound = () => {
    const on = !sound && startAudio();
    setSoundOn(on);
    saveSound(on);
    voiceRef.current?.turnOn(on);
    if (on) read(phase === 'playing' ? 'card' : 'line');
    if (here) setSound(here, on);
  };

  const startAgain = () => {
    clearAll();
    heroShown.current = false;
    finishedBefore.current.clear();
    worldRef.current?.gather(false);
    for (const { id } of ISLANDS) showStops(id);
    againRef.current?.close();
    void tell(SCRIPT.welcome());
  };

  const [count] = tally(badges, 'all');
  const next = here && nextStop(badges, here);
  const onIsland = phase === 'island' || phase === 'finished';
  const wonLine = won && here ? SCRIPT.won(here).text : '';
  const said = phase === 'playing' ? wonLine : (line?.text ?? '');

  return (
    <main className="adv" data-adventure="" data-phase={phase} data-island-now={here ?? undefined} data-ready={ready ? '' : undefined}>
      <Symbols />
      <canvas ref={canvasRef} aria-hidden="true" />

      <div className="adv-pins">
        {ISLANDS.map((i) => {
          const [done, all] = tally(badges, i.id);
          return (
            <button
              key={i.id}
              ref={pin(i.id)}
              className="adv-pin"
              data-next={i.id === suggestedIsland(badges) ? '' : undefined}
              hidden={phase !== 'home'}
              onClick={() => void visit(i.id)}
            >
              {i.title}
              <small>
                {done} of {all}
              </small>
            </button>
          );
        })}
        {ISLANDS.flatMap((i) =>
          stopStates(badges, i.id).map(({ game: g, state }) => (
            <button
              key={g}
              ref={pin(g as GameId)}
              className={state === 'done' ? 'adv-pin adv-done' : 'adv-pin'}
              data-next={state === 'next' ? '' : undefined}
              hidden={!onIsland || here !== i.id || state === 'later'}
              aria-label={state === 'done' ? `Play ${titleOf(i.id, g)} again` : undefined}
              onClick={() => replay(i.id, g as GameId)}
            >
              {state === 'done' ? '✓' : titleOf(i.id, g)}
            </button>
          )),
        )}
      </div>

      {phase !== 'start' && (
        <div className="adv-bar">
          {phase !== 'home' && (
            <button onClick={() => void goHome()} disabled={phase === 'travel'}>
              Home
            </button>
          )}
          {phase === 'home' && count > 0 && <button onClick={() => againRef.current?.showModal()}>Start again</button>}
          <span className="adv-count" role="img" aria-label={`${count} of ${TOTAL_GAMES} badges won`}>
            {count}/{TOTAL_GAMES}
          </span>
          <button aria-pressed={sound} onClick={toggleSound}>
            {sound ? 'Sound on' : 'Sound off'}
          </button>
        </div>
      )}

      {phase === 'travel' && !calm() && (
        <button className="adv-skip" onClick={skip}>
          Skip
        </button>
      )}

      {phase === 'playing' && here && game && (
        <GameCard
          key={game}
          island={here}
          game={game}
          title={titleOf(here, game)}
          place={`Challenge ${island(here).games.findIndex((g) => g.id === game) + 1} of ${island(here).games.length}`}
          won={won ? { text: wonLine, button: next ? `Next challenge: ${titleOf(here, next)}` : 'See the whole island' } : null}
          onNext={() => void onwards()}
          onClose={closeCard}
          headingRef={headingRef}
          onRead={sound ? read : null}
        />
      )}

      {phase === 'finished' && here && (
        <section className="adv-panel" aria-labelledby="adv-panel-title">
          <h2 id="adv-panel-title" ref={headingRef} tabIndex={-1}>
            {island(here).title}: all done!
          </h2>
          <Onwards here={here} to={nextIsland(badges, here)} onSail={(k) => void visit(k)} onHome={() => void goHome()} />
        </section>
      )}

      {phase === 'home' && isComplete(badges, 'all') && (
        <button className="adv-hero" onClick={() => openCert('all')}>
          Get my Cyber Hero certificate
        </button>
      )}

      {/* The guide's words, with their face. Screen readers hear every line, also with a card open */}
      <div className={said && phase !== 'playing' ? 'adv-says' : 'adv-sr'}>
        {line && <Use id={line.who} viewBox="0 0 120 120" />}
        <p role="status">{said}</p>
        {sound && said && phase !== 'playing' && (
          <button className="two" aria-label="Hear it again" onClick={() => read('line')}>
            <Speaker />
          </button>
        )}
      </div>

      {phase === 'start' && !problem && (
        <div className="adv-start">
          <h1>Cyber Islands</h1>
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

      {problem === 'slow' && (phase === 'home' || phase === 'island') && (
        <div className="adv-notice" role="status">
          <p>This device looks slow for 3D.</p>
          <Link href="/">Play the simple version</Link>
          <button onClick={() => setProblem(null)}>Keep going</button>
        </div>
      )}

      <dialog ref={againRef} className="adv-dialog" aria-labelledby="adv-again">
        <h2 id="adv-again">Start a new adventure?</h2>
        <p>Ask a grown-up first. This clears all badges on this device.</p>
        <div>
          <button onClick={startAgain}>Clear the badges</button>
          <button onClick={() => againRef.current?.close()}>Keep them</button>
        </div>
      </dialog>
      <CertificateDialog />

      <div ref={fadeRef} className="adv-fade" />

      {stats && (
        <pre className="adv-stats" aria-hidden="true">
          {`${stats.fps} fps · ${stats.frameMs} ms (worst ${stats.worstMs})\n${stats.drawCalls} draws · ${stats.triangles} triangles\n${stats.width}×${stats.height} at ×${stats.pixelRatio}\n${stats.gpu}`}
        </pre>
      )}
    </main>
  );
}

/** What to do once an island is finished: its certificate, and where to go next. */
function Onwards(p: { here: IslandId; to: IslandId | null; onSail: (k: IslandId) => void; onHome: () => void }) {
  const { to } = p;
  return (
    <div>
      {to ? (
        <button onClick={() => p.onSail(to)}>Sail to {island(to).title}</button>
      ) : (
        <button onClick={p.onHome}>Sail home to celebrate</button>
      )}
      <button onClick={() => openCert(p.here)}>Get my certificate</button>
    </div>
  );
}
