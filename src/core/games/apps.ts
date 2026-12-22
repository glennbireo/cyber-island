// App gatekeeper (Koki). Ported from legacy koki.html app(), ad() and test().
import { APPS } from '@/content/koki';
import { cue, quiet, winning, type Button, type GameState } from '../game';

export type AppsAction = { type: 'flip'; index: number } | { type: 'check' } | { type: 'next' };

export interface AppsState extends GameState {
  app: number;
  allowed: boolean[];
  /** after "Check my choices": show the reasons under each switch */
  checked: boolean;
  /** after a correct check the switches no longer flip */
  locked: boolean;
  buttons: Button<AppsAction>[];
}

const show = (app: number): AppsState => ({
  app,
  allowed: APPS[app].asks.map(() => false),
  checked: false,
  locked: false,
  say: `App ${app + 1} of ${APPS.length}. Tap to switch between Block and Allow.`,
  buttons: [{ label: 'Check my choices', action: { type: 'check' } }],
  fx: quiet,
});

export const start = () => show(0);

export const heading = (s: AppsState) => `${APPS[s.app].name} wants to:`;
/** Each permission switch: its label, state, and the reason once checked */
export const permissions = (s: AppsState) =>
  APPS[s.app].asks.map((p, i) => ({
    what: p.what,
    allowed: s.allowed[i],
    reason: s.checked ? `${s.allowed[i] === p.allow ? 'Yes.' : 'Change this one.'} ${p.why}` : null,
  }));

export function act(s: AppsState, a: AppsAction): AppsState {
  const last = s.app === APPS.length - 1;
  switch (a.type) {
    case 'flip':
      if (s.locked) return { ...s, fx: quiet };
      // flipping hides the reasons again, as in legacy
      return { ...s, allowed: s.allowed.map((v, i) => (i === a.index ? !v : v)), checked: false, fx: cue('tick') };
    case 'check': {
      if (s.locked) return s;
      const ok = APPS[s.app].asks.every((p, i) => s.allowed[i] === p.allow);
      if (!ok) return { ...s, checked: true, say: 'Not quite. Read the reasons, change your choices and check again.', fx: cue('hmm') };
      return {
        ...s,
        checked: true,
        locked: true,
        say: last ? 'All three apps are under control. Great gatekeeping!' : 'Perfect! It gets what it needs and nothing more.',
        buttons: [{ label: last ? 'Play again' : 'Next app', action: { type: 'next' } }],
        fx: last ? winning() : cue('yay'),
      };
    }
    case 'next':
      return s.locked ? show(last ? 0 : s.app + 1) : s;
  }
}
