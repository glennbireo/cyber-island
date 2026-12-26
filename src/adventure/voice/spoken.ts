// Every sentence the guides can say, for scripts/voices (which makes the files) and for the test
// that none is missing. The page itself never loads this. Game sentences are found by playing
// the real rules many times, then adding the counts that random play might miss.
import { INTROS } from '@/content/intros';
import { ISLANDS, type IslandId } from '@/content/islands';
import { SCRIPT, type Line } from '@/content/script/en';
import { FACT_REPLIES } from '@/content/lulu';
import type { Button, GameState } from '@/core/game';
import type { Rng } from '@/core/random';
import { GAMES, type GameId } from '@/state/app';
import { sentences } from './files';
import { reading } from './reading';

type AnyGame = { start: (rng?: Rng) => GameState; act: (s: GameState, a: unknown, rng?: Rng) => GameState };
const upTo = (n: number, from = 0) => Array.from({ length: n - from + 1 }, (_, i) => i + from);

/** The moves a game takes besides its buttons */
const MOVES: Partial<Record<GameId, (n: number) => unknown>> = {
  names: (n) => ({ type: 'tap', part: n % 3 }),
  trick: (n) => ({ type: 'tap', part: n % 6 }),
  switches: (n) => (n % 23 ? { type: 'flip', index: n % 6 } : { type: 'reset' }),
  fake: (n) => ({ type: 'check', index: n % 3 }),
  photo: (n) => ({ type: 'tap', key: ['num', 'sign', 'badge', 'name', 'plate', 'dog', 'sun'][n % 7] }),
  apps: (n) => ({ type: 'flip', index: n % 3 }),
  rumour: (n) => (n % 29 ? { type: 'tap', person: n % 20 } : { type: 'new' }),
  balance: (n) => ({ type: 'pick', activity: n % 6 }),
  bugs: (n) => (n % 5 ? { type: 'tap', cell: n % 9 } : n % 40 ? { type: 'spawn' } : { type: n % 80 ? 'start' : 'finish', speed: 'slow' }),
};

/** Plays a game at random and gives every state it reaches. */
export function* wander(game: GameId, rng: Rng, moves: number): Generator<GameState> {
  const g = GAMES[game] as unknown as AnyGame;
  let s = g.start(rng);
  yield s;
  for (let i = 0; i < moves; i++) {
    const buttons = (s as { buttons?: Button<unknown>[] }).buttons ?? [];
    const move = MOVES[game];
    const own = move && (!buttons.length || rng() < 0.6);
    s = g.act(s, own ? move(Math.floor(rng() * 1e6)) : buttons[Math.floor(rng() * buttons.length)]?.action, rng);
    yield s;
  }
}

const quiz = (n: number) => upTo(n).map((k) => `${k} out of ${n}.`);
const COUNTS: Partial<Record<GameId, string[]>> = {
  chat: [...quiz(8), ...upTo(7).map((k) => `You have ${k} right.`)],
  fake: quiz(5),
  pond: quiz(7),
  trail: quiz(7),
  circles: quiz(7),
  rumour: [
    ...FACT_REPLIES,
    'Rumour stopped!',
    ...upTo(12, 1).map((k) => `The rumour reached ${k} more.`),
    ...upTo(6, 1).map((k) => `Only ${k} ${k === 1 ? 'person' : 'people'} believed it.`),
    ...upTo(20, 7).map((k) => `It stopped, but ${k} people believed it.`),
  ],
  bugs: [
    ...upTo(15)
      .flatMap((k) => [`You squashed ${k} bugs!`, `You squashed ${k} bugs.`])
      .filter((t) => !t.endsWith('!') || parseInt(t.slice(13)) >= 10),
    ...upTo(15).flatMap((k) => upTo(6, 3).map((m) => `You squashed ${k} bugs but tapped ${m} helpers.`)),
    'My tablet is safe and healthy.',
    'Get 10 to win the leaf.',
    'Try the slow speed!',
    'Let them stay next time.',
  ],
};

function guideLines(): Line[] {
  const ids = ISLANDS.map((i) => i.id);
  return [
    SCRIPT.welcome(),
    SCRIPT.welcomeBack(),
    SCRIPT.harbour(),
    SCRIPT.sailingHome(),
    SCRIPT.hero(),
    ...ISLANDS.flatMap((i) => [
      SCRIPT.sailing(i.id, i.title),
      SCRIPT.hello(i.id),
      SCRIPT.onwards(i.id),
      SCRIPT.won(i.id),
      ...i.games.map((g) => SCRIPT.resting(i.id, g.title)),
      ...[null, ...ids.filter((k) => k !== i.id)].map((k) => SCRIPT.finished(i.id, k)),
    ]),
  ];
}

export function spoken(rng: Rng, moves = 4000): Record<IslandId, string[]> {
  const all: Record<IslandId, Set<string>> = { tuk: new Set(), koki: new Set(), lulu: new Set() };
  const add = (who: IslandId, text: string) => sentences(text).forEach((s) => all[who].add(s));
  for (const { who, text } of guideLines()) add(who, text);
  for (const { id, games } of ISLANDS)
    for (const g of games) {
      const game = g.id as GameId;
      const { intro, remember, idea } = INTROS[game];
      for (const t of [intro, remember, idea, ...(COUNTS[game] ?? [])]) add(id, t);
      for (const s of wander(game, rng, moves)) {
        const r = reading(game, s);
        for (const t of [...r.now, ...r.choices]) add(id, t);
      }
    }
  return { tuk: [...all.tuk], koki: [...all.koki], lulu: [...all.lulu] };
}

/** The same "random" numbers every time, so the list is always the same. */
export function seeded(seed: number): Rng {
  let x = seed;
  return () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
}
