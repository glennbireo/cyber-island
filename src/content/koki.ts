// Koki's five games (legacy koki.html).
// Copied verbatim from the legacy site. tests/unit/content.test.ts checks it against
// tests/golden/content.spec.ts/content.json, so a changed word fails the build.

export const GAMES = ['fake', 'photo', 'kind', 'pond', 'apps'] as const;

/** Real or fake?: posts to check. `picture` is an index into FAKE_PICTURES in src/art/koki.ts. */
export const FAKE: { headline: string; real: boolean; picture: number; checks: [string, string, string]; explanation: string }[] = [
  {
    headline: 'A purple elephant was born at the zoo!',
    real: false,
    picture: 0,
    checks: [
      'An account made yesterday, with no real name.',
      "The zoo's own website says nothing about it.",
      'Count the legs. There are five!',
    ],
    explanation: "It's fake. A brand new account, no other reports and an extra leg.",
  },
  {
    headline: 'Baby turtles hatch on the beach',
    real: true,
    picture: 1,
    checks: ['A wildlife group that has posted for years.', 'Two news websites tell the same story.', 'It shows the place and the date.'],
    explanation: "It's real. A trusted group posted it and others back it up.",
  },
  {
    headline: "A voice message from your cousin: 'Send me your password, quick!'",
    real: false,
    picture: 2,
    checks: [
      "It came from a number you don't know.",
      'You ask your cousin face to face. They never sent it!',
      'It sounds just like your cousin. AI can copy voices.',
    ],
    explanation: "It's fake. Sounding right isn't proof, but asking your cousin in person was.",
  },
  {
    headline: 'Famous gamer gives away 1,000 free consoles!',
    real: false,
    picture: 3,
    checks: [
      'The name is spelled with a zero instead of an O.',
      "The gamer's real channel doesn't mention it.",
      "The mouth doesn't match the words.",
    ],
    explanation: "It's fake. Tricksters copy famous people to make you click.",
  },
  {
    headline: 'Dolphins swim beside the ferry',
    real: true,
    picture: 4,
    checks: ["The ferry company's own page.", 'Three passengers posted it from different sides.', 'The light and water look right.'],
    explanation: "It's real. Several people who were there saw the same thing.",
  },
];

/** Photo detective: the five clues in Ari's photo, with their hotspot boxes [x, y, width, height] */
export const PHOTO_CLUES: { key: string; label: string; explanation: string; box: [number, number, number, number] }[] = [
  { key: 'num', label: 'House number', explanation: 'The house number helps strangers find the home.', box: [232, 150, 84, 74] },
  { key: 'sign', label: 'Street sign', explanation: 'The street name shows where Ari lives.', box: [14, 82, 140, 74] },
  { key: 'badge', label: 'School badge', explanation: 'The badge shows which school Ari goes to.', box: [398, 262, 72, 76] },
  { key: 'name', label: 'Name on the bag', explanation: "The bag shows Ari's full name.", box: [478, 262, 110, 92] },
  { key: 'plate', label: 'Car number plate', explanation: 'A number plate can identify the family car.', box: [70, 346, 120, 66] },
];

/** Photo detective: things that are safe to show, and what Koki says about them */
export const PHOTO_SAFE: Record<string, string> = {
  dog: 'A happy dog is fine. Just leave the name tag out!',
  sun: 'Sunshine is safe to share.',
};

/** Kindness crew: four parts. Each has what people say, then the choices. */
export const KINDNESS: { says: { who: string; text: string }[]; options: { text: string; kind: boolean; reply: string }[] }[] = [
  {
    says: [
      { who: 'Jax', text: "Look at Mia's drawing. So ugly!" },
      { who: 'Zed', text: 'Haha, baby drawing' },
    ],
    options: [
      {
        text: "Send Mia a message: 'I like your drawing. Are you OK?'",
        kind: true,
        reply: "A small kind message can mean a lot. Now Mia knows she isn't alone.",
      },
      { text: 'Add a laughing face', kind: false, reply: 'Even one laughing face tells Mia that you agree with them.' },
      {
        text: 'Say something nasty back to Jax',
        kind: false,
        reply: 'Being nasty back often makes a fight bigger, and you could get in trouble too.',
      },
    ],
  },
  {
    says: [{ who: 'Jax', text: 'I made a new group called Everyone But Mia. Join!' }],
    options: [
      {
        text: "Don't join, and ask Mia to play with you",
        kind: true,
        reply: 'Leaving someone out on purpose is bullying too. You chose to include her.',
      },
      { text: "Join so you don't miss out", kind: false, reply: "It's hard to feel left out, but joining makes the group stronger." },
    ],
  },
  {
    says: [{ who: 'Mia', text: "I don't want to go online any more. Please don't tell anyone." }],
    options: [
      {
        text: 'Say you care, and offer to go with her to tell a grown-up',
        kind: true,
        reply: "Getting help isn't telling tales. Some problems are too heavy for children to carry alone.",
      },
      { text: 'Promise to keep it a secret', kind: false, reply: 'You want to be loyal, but Mia needs help. Safety comes before secrets.' },
    ],
  },
  {
    says: [{ who: 'You', text: 'I just remembered. I laughed at a joke about Mia last week.' }],
    options: [
      {
        text: 'Say sorry to Mia and do better',
        kind: true,
        reply: 'Everyone makes mistakes. Saying sorry is brave, and it helped Mia feel better.',
      },
      { text: 'Hope she forgets about it', kind: false, reply: 'Mia may still be hurting. A real sorry helps you both.' },
    ],
  },
];

/** Phish pond: messages on fish */
export const POND: { text: string; scam: boolean; why: string }[] = [
  { text: 'You won a phone! Tap here in the next 5 minutes.', scam: true, why: 'A surprise prize and a rush. Two big scam signs!' },
  {
    text: 'Your account is locked. Send your password to fix it.',
    scam: true,
    why: 'It tries to scare you. Nobody real asks for your password.',
  },
  {
    text: "It's your teacher on a new number. What is your home address?",
    scam: true,
    why: 'Anyone can pretend to be a teacher. Check with your school or a grown-up.',
  },
  { text: 'Your parcel is stuck. Pay at parcl-help.example', scam: true, why: 'The link is spelled strangely, and it wants money.' },
  {
    text: 'Mum: See you at the gate at 3, like we planned.',
    scam: false,
    why: "It's from a number you know, about a plan you made together.",
  },
  { text: 'Library: Your book is due back on Monday.', scam: false, why: 'It asks for nothing private and has no link to tap.' },
  {
    text: 'Coach, in the team group: Practice is at 4, same as always.',
    scam: false,
    why: 'You know the group, and it matches what you already knew.',
  },
];

/** Phish pond: fish colours, used in turn */
export const FISH_COLOURS = ['#ffd23f', '#ff9bbd', '#a8f0c0', '#ffb26b'];

/** App gatekeeper: three apps and what they ask for */
export const APPS: { name: string; asks: { what: string; allow: boolean; why: string }[] }[] = [
  {
    name: 'Torch app',
    asks: [
      { what: 'Turn on the light', allow: true, why: 'That is its whole job.' },
      { what: 'See your contacts', allow: false, why: 'A torch has no reason to know your friends.' },
      { what: 'Know where you are', allow: false, why: "Light works anywhere. It doesn't need your location." },
    ],
  },
  {
    name: 'Drawing app',
    asks: [
      { what: 'Save your pictures', allow: true, why: 'You want to keep your drawings.' },
      { what: 'Listen with the microphone', allow: false, why: "You can't draw with your voice!" },
      { what: 'Read your messages', allow: false, why: 'Your messages are private.' },
    ],
  },
  {
    name: 'Family video call app',
    asks: [
      { what: 'Use the camera', allow: true, why: 'Grandma wants to see you.' },
      { what: 'Use the microphone', allow: true, why: 'Grandma wants to hear you.' },
      { what: 'Know where you are', allow: false, why: 'A call works without it.' },
    ],
  },
];

/** Real or fake?: the three checks, in the order of each post's `checks` answers */
export const FAKE_CHECKS = ['Who posted it?', 'Do others say so?', 'Look or listen closely'] as const;

/** Kindness crew: how Mia looks, from mood 0 to 4 */
export const MIA_MOODS = ['very sad', 'sad', 'a bit better', 'better', 'happy'] as const;

/** Kindness crew: what Mia says at the end */
export const MIA_THANKS = { who: 'Mia', text: 'Thank you for sticking up for me. Want to draw together?' };
