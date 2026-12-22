// Balance the day (Lulu). Ported from legacy lulu.html balance(), bd() and judge().
import { ACTIVITIES, DAY_PARTS } from '@/content/lulu';
import { cue, quiet, winning, type Button, type GameState } from '../game';

export type BalanceAction = { type: 'pick'; activity: number } | { type: 'undo' } | { type: 'check' } | { type: 'again' };

export interface BalanceState extends GameState {
  /** the activity chosen for each part of the day, in order */
  day: number[];
  tips: string[];
  done: boolean;
  buttons: Button<BalanceAction>[];
}

const GAMING = 0,
  OUTSIDE = 1,
  LEARN = 2,
  HELP = 3,
  PEOPLE = 4;
/** The one tip that is only a suggestion, so it does not stop a win */
const GENTLE = 'There is room';

const buttons = (day: number[]): Button<BalanceAction>[] => [
  ...(day.length === DAY_PARTS.length ? [{ label: 'Check my day', action: { type: 'check' } as BalanceAction }] : []),
  ...(day.length ? [{ label: 'Undo', action: { type: 'undo' } as BalanceAction, two: true }] : []),
];

export const start = (): BalanceState => ({
  day: [],
  tips: [],
  done: false,
  say: 'What will you do first thing in the morning?',
  buttons: [],
  fx: quiet,
});

/** The six parts of the day, filled or empty */
export const slots = (s: BalanceState) =>
  DAY_PARTS.map((part, i) => (i < s.day.length ? { part, activity: ACTIVITIES[s.day[i]] } : { part, activity: null }));
/** The activity buttons are disabled once the day is full */
export const full = (s: BalanceState) => s.day.length === DAY_PARTS.length;

/** The legacy rules, in the legacy order */
export function tipsFor(day: number[]) {
  const n = (k: number) => day.filter((x) => x === k).length;
  const t: string[] = [];
  if (n(GAMING) > 2) t.push('That is a lot of gaming. Try one or two parts of the day.');
  if (!n(GAMING)) t.push('There is room for a little gaming too, if you would like it!');
  if (!n(OUTSIDE)) t.push('Your body wants to move. Add some time outside.');
  if (!n(LEARN)) t.push('Feed your brain with some reading or learning.');
  if (!n(HELP) && !n(PEOPLE)) t.push('Make time for the people around you.');
  if (day[5] === GAMING) t.push('Gaming right before bed can make it harder to sleep. Pick something calmer.');
  return t;
}

export function act(s: BalanceState, a: BalanceAction): BalanceState {
  switch (a.type) {
    case 'pick': {
      if (full(s) || s.done) return s;
      const day = [...s.day, a.activity];
      const say =
        day.length < DAY_PARTS.length
          ? `Next is ${DAY_PARTS[day.length].toLowerCase()}. What will you do?`
          : 'Your day is full. Shall we check it?';
      return { ...s, day, say, buttons: buttons(day), fx: cue('tick') };
    }
    case 'undo': {
      if (!s.day.length || s.done) return s;
      const day = s.day.slice(0, -1);
      return { ...s, day, tips: [], buttons: buttons(day), fx: quiet };
    }
    case 'check': {
      if (!full(s) || s.done) return s;
      const tips = tipsFor(s.day);
      if (tips.some((t) => !t.startsWith(GENTLE))) return { ...s, tips, say: 'Nearly there. Use Undo to change your day.', fx: cue('hmm') };
      return {
        ...s,
        tips,
        done: true,
        say: "What a great day! You had fun, and you'll sleep well too.",
        buttons: [{ label: 'Plan another day', action: { type: 'again' } }],
        fx: winning(),
      };
    }
    case 'again':
      return start();
  }
}
