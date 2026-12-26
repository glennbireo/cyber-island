// What there is to read aloud on an open game card, taken from the game's own state. These are
// the words already on the card: nothing here is new text.
import { ACTIVITIES } from '@/content/lulu';
import { SWITCHES, TRICK } from '@/content/tuk';
import type { Button, GameState } from '@/core/game';
import * as apps from '@/core/games/apps';
import * as balance from '@/core/games/balance';
import * as chat from '@/core/games/chat';
import * as circles from '@/core/games/circles';
import * as fake from '@/core/games/fake';
import type { KindState } from '@/core/games/kind';
import * as names from '@/core/games/names';
import * as pond from '@/core/games/pond';
import type { SecretState } from '@/core/games/secret';
import * as switches from '@/core/games/switches';
import * as trail from '@/core/games/trail';
import type { GameId } from '@/state/app';

export interface Reading {
  /** Read on its own when it appears: the guide's line, then the message, card or story */
  now: string[];
  /** The buttons, read only when the child asks */
  choices: string[];
}

type Parts = { more?: string[]; choices?: string[] };
const read =
  <S>(f: (s: S) => Parts) =>
  (s: GameState) =>
    f(s as unknown as S);

const PARTS: Record<GameId, (s: GameState) => Parts> = {
  chat: read<chat.ChatState>((s) => ({ more: [s.order[s.index].text] })),
  names: read<names.NamesState>((s) => ({ choices: names.parts(s).map((p) => p.label) })),
  vault: () => ({}),
  trick: () => ({ choices: TRICK.filter((t) => !t.picture).map((t) => t.text) }),
  switches: read<switches.SwitchesState>((s) => ({ choices: SWITCHES.map((x, i) => `${x.setting}: ${switches.value(s, i)}`) })),
  secret: read<SecretState>((s) => ({ more: 'ending' in s.scene ? s.scene.ending : [s.scene.happens, s.scene.nova] })),
  fake: read<fake.FakeState>((s) => {
    const checks = fake.checks(s);
    return {
      more: [fake.post(s).headline, ...checks.flatMap((c) => (c.answer === null ? [] : [c.answer]))],
      choices: s.answered ? [] : checks.map((c) => c.question),
    };
  }),
  photo: () => ({}),
  kind: read<KindState>((s) => ({ more: s.says.map((x) => `${x.who}: ${x.text}`) })),
  pond: read<pond.PondState>((s) => ({ more: [pond.fish(s).text] })),
  apps: read<apps.AppsState>((s) => {
    const asks = apps.permissions(s);
    return {
      more: [apps.heading(s), ...asks.flatMap((p) => (p.reason === null ? [] : [p.reason]))],
      choices: asks.map((p) => `${p.what}: ${p.allowed ? 'Allow' : 'Block'}`),
    };
  }),
  trail: read<trail.TrailState>((s) => ({ more: [trail.idea(s)] })),
  rumour: () => ({}),
  circles: read<circles.CirclesState>((s) => ({ more: [circles.card(s)] })),
  balance: read<balance.BalanceState>((s) => ({ more: s.tips, choices: balance.full(s) ? [] : ACTIVITIES.map((a) => a.name) })),
  bugs: () => ({}),
};

export function reading(game: GameId, s: GameState): Reading {
  const { more = [], choices = [] } = PARTS[game](s);
  const buttons = (s as { buttons?: Button<unknown>[] }).buttons ?? [];
  return { now: [s.say, ...more], choices: [...choices, ...buttons.map((b) => b.label)] };
}

/** What a move put on the card that wasn't there before, so nothing is read twice. */
export const newWords = (before: Reading | null, after: Reading) => after.now.filter((t) => !before?.now.includes(t));
