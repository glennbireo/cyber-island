// Lulu's five games (legacy lulu.html).
// Copied verbatim from the legacy site. tests/unit/content.test.ts checks it against
// tests/golden/content.spec.ts/content.json, so a changed word fails the build.

export const GAMES = ['trail', 'rumour', 'circles', 'balance', 'bugs'] as const;

/** Footprint trail: ideas to post. `reveals` is what Snoop learns if it is posted. */
export const TRAIL: { post: string; reveals: string | null; why: string }[] = [
  { post: 'I love drawing dragons!', reveals: null, why: 'Fun to share, and it says nothing about where you are.' },
  { post: 'I finally beat level 20!', reveals: null, why: 'Good news with no private clues.' },
  { post: 'Mangoes are the best fruit.', reveals: null, why: 'Everyone can join in with that one.' },
  {
    post: "We're on holiday until Sunday!",
    reveals: 'Your home is empty this week',
    why: 'It tells people nobody is at home. Share holiday stories when you are back.',
  },
  {
    post: 'I walk home past the red shop at 3 every day.',
    reveals: "Where you are at 3 o'clock",
    why: 'It tells strangers where to find you, and when.',
  },
  { post: "It's my birthday tomorrow. I'll be 9!", reveals: 'Your birthday and age', why: 'Birthdays can help someone pretend to be you.' },
  {
    post: "Pirate name quiz! Type your pet's name and your street.",
    reveals: 'Your pet and your street',
    why: 'Some quizzes are made to collect answers. People also use pet names in passwords.',
  },
];

/** Rumour stopper: the rumours, and what people say when given the facts */
export const RUMOURS = [
  'The school is turning into a chocolate factory!',
  'A shark was seen in the swimming pool!',
  'Homework is banned for ever!',
];
export const FACT_REPLIES = [
  '"Who told you that?" They can\'t say.',
  '"How do they know?" Nobody checked.',
  '"Is it on the school website?" No!',
  '"Did you see it yourself?" Not really.',
];

/** Trust circles: the three circles, smallest first */
export const CIRCLES = ['Family and trusted adults', 'Real-life friends', 'Anyone online'];

/** Trust circles: cards. `circle` is the biggest safe circle (0 family, 1 real-life friends, 2 anyone online). */
export const CIRCLE_CARDS: { thing: string; circle: 0 | 1 | 2; why: string }[] = [
  { thing: 'Your password', circle: 0, why: "Only your parent or carer should know it. Friends don't need it." },
  { thing: 'Your home address', circle: 0, why: 'Let your family decide who gets it.' },
  { thing: 'Something that worries you', circle: 0, why: 'A trusted grown-up can really help. Start with someone you feel safe with.' },
  { thing: 'When and where your party is', circle: 1, why: 'Invite people you know in real life, after asking your family.' },
  { thing: 'Where your team is meeting to practise', circle: 1, why: 'Your teammates need to know. Strangers do not.' },
  { thing: 'Your high score', circle: 2, why: 'Show it off! It gives nothing away.' },
  { thing: 'A robot you drew', circle: 2, why: 'Great to share. Just leave your real name off it.' },
];

/** Balance the day: activities and their colours */
export const ACTIVITIES: { name: string; colour: string }[] = [
  { name: 'Gaming', colour: '#ff9bbd' },
  { name: 'Play outside', colour: '#8ff0b4' },
  { name: 'Read or learn', colour: '#ffd23f' },
  { name: 'Help at home', colour: '#ffb26b' },
  { name: 'Friends or family', colour: '#8fe3ff' },
  { name: 'Quiet rest', colour: '#cfc4ff' },
];

/** Balance the day: the six parts of the day */
export const DAY_PARTS = ['Early morning', 'Late morning', 'Midday', 'Afternoon', 'Evening', 'Before bed'];

/** Bug squad: what Lulu says for each bug squashed, in turn */
export const BUG_REPLIES = [
  'Squash! Strange downloads can carry bugs.',
  'Got it! Fake virus pop-ups try to scare you.',
  'Splat! Odd links can lead to trouble.',
  'Gone! Old apps without updates let bugs in.',
];
