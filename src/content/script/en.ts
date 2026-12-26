// The guides' new lines for the adventure, in English. The owner approved every line here on
// 27 December 2026. Show them any new or changed line before it is voiced (CLAUDE.md), then run
// scripts/voices to make its sound: a test fails until every line has one.
// The games' own words are not here: they come from src/content and are never changed.
import type { IslandId } from '../islands';

export interface Line {
  /** Who says it */
  who: IslandId;
  text: string;
}

const REWARD: Record<IslandId, string> = { tuk: 'a shield', koki: 'a feather', lulu: 'a leaf' };

const HELLO: Record<IslandId, string> = {
  tuk: 'Welcome to my reef! Follow me.',
  koki: "Hello, hello! I'm Koki. Got your sharp eyes ready? Come on!",
  lulu: "Hi, I'm Lulu. I'm so glad you came. Let's go together.",
};
const ONWARDS: Record<IslandId, string> = {
  tuk: 'Nice and steady. This way!',
  koki: 'Quick, quick! The next one is over here!',
  lulu: "Well done. Let's walk to the next one.",
};
const FINISHED: Record<IslandId, string> = {
  tuk: 'You finished every challenge! Look, my whole reef is shining.',
  koki: 'Every single one! Nothing gets past your eyes.',
  lulu: 'You did it all. The whole forest is happy, and so am I.',
};
const WAITING: Record<IslandId, string> = {
  tuk: 'Tuk is waiting at the reef.',
  koki: 'Koki is waiting at the lookout.',
  lulu: 'Lulu is waiting at the treehouse.',
};

export const SCRIPT = {
  welcome: (): Line => ({ who: 'tuk', text: "Hi, I'm Tuk! Welcome to the Cyber Islands. Tap an island to start your adventure." }),
  welcomeBack: (): Line => ({ who: 'tuk', text: 'Welcome back! Tap an island to carry on.' }),
  harbour: (): Line => ({ who: 'tuk', text: 'Where shall we go? Tap an island.' }),
  sailing: (who: IslandId, title: string): Line => ({ who, text: `Off we go to ${title}!` }),
  sailingHome: (): Line => ({ who: 'tuk', text: 'Back to the harbour!' }),
  hello: (who: IslandId): Line => ({ who, text: HELLO[who] }),
  onwards: (who: IslandId): Line => ({ who, text: ONWARDS[who] }),
  won: (who: IslandId): Line => ({ who, text: `You won ${REWARD[who]}!` }),
  resting: (who: IslandId, next: string): Line => ({ who, text: `Take your time. Tap ${next} when you're ready.` }),
  finished: (who: IslandId, next: IslandId | null): Line => ({ who, text: next ? `${FINISHED[who]} ${WAITING[next]}` : FINISHED[who] }),
  hero: (): Line => ({ who: 'tuk', text: 'All 16 challenges, done! You are a Cyber Hero. We are so proud of you.' }),
};
