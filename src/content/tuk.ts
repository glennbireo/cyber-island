// Tuk's six games (legacy tuk.html).
// Copied verbatim from the legacy site. tests/unit/content.test.ts checks it against
// tests/golden/content.spec.ts/content.json, so a changed word fails the build.

export const GAMES = ['chat', 'names', 'vault', 'trick', 'switches', 'secret'] as const;

/** Chat patrol: messages that pop up while playing */
export const CHAT: { player: string; text: string; fine: boolean; why: string }[] = [
  { player: 'BlockyBen', text: 'Nice castle! How did you build the tower?', fine: true, why: "That's friendly chat about the game." },
  {
    player: 'LavaLily',
    text: 'Want to team up and beat the lava level?',
    fine: true,
    why: 'Playing together inside the game is fine. Keep the talk about the game.',
  },
  { player: 'Zippo', text: 'Good game! That was close.', fine: true, why: 'Being a good sport makes games better for everyone.' },
  {
    player: 'CoolKid10',
    text: 'What school do you go to?',
    fine: false,
    why: 'Your school tells a stranger where to find you. Keep it private.',
  },
  {
    player: 'Star_Pal',
    text: 'Come and chat on another app. It is more private there.',
    fine: false,
    why: 'Moving you to a private app is a warning sign. Stay in the game and tell a grown-up.',
  },
  {
    player: 'GemQueen',
    text: 'Send me a photo so I know you are real.',
    fine: false,
    why: 'Never send photos to someone you only know online.',
  },
  {
    player: 'Game_Boss',
    text: 'I run this game. Give me your password or lose your account!',
    fine: false,
    why: 'Real game staff never need your password. This is a trick to scare you.',
  },
  {
    player: 'Grumpzo',
    text: 'You are rubbish. Everyone hates you. Quit!',
    fine: false,
    why: "That's bullying, and it isn't your fault. Don't reply. Block, report and tell.",
  },
];

/** Name fixer: player names made of parts. A part with `leak` gives something away and is swapped. */
export const NAMES: { word: string; leak?: string; swap?: string }[][] = [
  [{ word: 'Sam', leak: 'a real first name', swap: 'Mango' }, { word: 'Dragon' }, { word: '2016', leak: 'a birth year', swap: 'Rocket' }],
  [
    { word: 'Turbo' },
    { word: 'MapleSchool', leak: 'which school', swap: 'Pickle' },
    { word: 'Age9', leak: 'how old the player is', swap: 'Comet' },
  ],
  [
    { word: 'LilyBrown', leak: 'a full name', swap: 'Captain' },
    { word: 'LakeTown', leak: 'which town', swap: 'Noodle' },
    { word: 'Call5550142', leak: 'a phone number', swap: 'Wizard' },
  ],
];

/** Vault builder: password blocks. A block with `weak` breaks, for that reason. */
export const VAULT: { word: string; weak?: string }[] = [
  { word: 'password', weak: 'it is the first word everyone tries' },
  { word: '12345', weak: 'number rows are guessed in a blink' },
  { word: 'your name', weak: 'people already know it' },
  { word: 'your pet', weak: 'friends can guess it' },
  { word: 'pickle' },
  { word: 'volcano' },
  { word: 'trumpet' },
  { word: 'sock' },
  { word: 'tiger' },
  { word: 'cloud' },
];

/** Trick spotter: parts of the fake advert. `clue` says why it is a trick; the gem picture is not a clue. */
export const TRICK: { text: string; style: '' | 'url' | 'big' | 'dl'; clue: string | null; picture?: true }[] = [
  { text: 'www.free-gemz-4u.example', style: 'url', clue: 'The address is odd and is not the real game.' },
  { text: 'FREE 10,000 gems!', style: 'big', clue: 'It sounds too good to be true, because it is.' },
  { text: 'Gem picture', style: '', clue: null, picture: true },
  { text: 'Only 2 minutes left!', style: '', clue: 'Tricksters rush you so you have no time to think.' },
  { text: 'Type your game password here', style: '', clue: 'Nobody needs your password to give you a gift.' },
  { text: 'Download the gem machine', style: 'dl', clue: 'Unknown downloads can harm your device.' },
];

/** Shield switches: settings, their open and safe values, and what Tuk says when one is switched on */
export const SWITCHES: { setting: string; off: string; on: string; reply: string }[] = [
  { setting: 'Who can chat with me', off: 'Everyone', on: 'Only friends I know', reply: "Now strangers can't message you." },
  { setting: 'Who can join my world', off: 'Anyone', on: 'Only people I invite', reply: 'Now nobody can sneak in and wreck your builds.' },
  {
    setting: 'Voice chat with strangers',
    off: 'Allowed',
    on: 'Not allowed',
    reply: 'Your voice can give away your age and who is at home.',
  },
  { setting: 'Show where I am', off: 'On', on: 'Off', reply: 'Nobody needs to know where you live or play.' },
  { setting: 'Buying things', off: 'Buy straight away', on: 'Ask a grown-up first', reply: 'No surprise bills!' },
  { setting: 'Extra sign-in check', off: 'Off', on: 'On', reply: 'Even if someone gets your password, they still need a second code.' },
];

/** The secret friend: four parts of the story with Nova_77 */
export const SECRET: { happens: string; nova: string; right: string; wrong: string; rightReply: string; wrongReply: string }[] = [
  {
    happens: 'Nova sends you 500 coins.',
    nova: 'A present, because you are my best friend!',
    right: 'Tell a grown-up about the gift',
    wrong: 'Keep the coins and say nothing',
    rightReply: 'Smart. Gifts from people you only know online can come with strings attached.',
    wrongReply: 'Coins are exciting! But some people give gifts so you feel you owe them something.',
  },
  {
    happens: 'The next day, Nova wants to leave the game.',
    nova: 'This is boring. Message me on a different app!',
    right: 'Say no and stay in the game',
    wrong: 'Join the other app',
    rightReply: 'Good. The game has block and report buttons, and Nova wants to get away from them.',
    wrongReply: 'Moving away makes it harder for anyone to help you. That is why tricksters ask.',
  },
  {
    happens: 'Then Nova says something strange.',
    nova: 'Keep us a secret. Your family would not understand.',
    right: 'Tell a grown-up right now',
    wrong: 'Keep the secret',
    rightReply: 'Exactly right. Safe friends never ask you to hide them from your family.',
    wrongReply: 'Secrets like this are a big warning sign. A happy surprise gets told soon. This one is meant to be hidden.',
  },
  {
    happens: 'Now Nova sounds angry.',
    nova: 'You owe me for those coins. Send me a photo or else!',
    right: 'Stop replying, save it and tell',
    wrong: 'Send one so Nova calms down',
    rightReply: 'Brave choice. You owe Nova nothing. A grown-up can help you block and report.',
    wrongReply: 'Sending something will not make it stop. You owe Nova nothing, whatever you were given.',
  },
];

/** The secret friend: what the scene shows once the child has told a grown-up */
export const SECRET_ENDING = [
  'You told a grown-up. They listened, said "I\'m glad you told me", and helped you block and report Nova.',
  'Who could you tell? Think of three grown-ups you trust.',
];
