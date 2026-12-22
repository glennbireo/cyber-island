// The three islands, their games and the certificate wording (legacy index.html: I and L).
// Copied verbatim from the legacy site. tests/unit/content.test.ts checks it against
// tests/golden/content.spec.ts/content.json, so a changed word fails the build.

export type IslandId = 'tuk' | 'koki' | 'lulu';
export type CertificateId = IslandId | 'all';

export interface GameInfo {
  id: string;
  title: string;
  /** What the game teaches, shown on the grown-ups page */
  skill: string;
}

export interface Island {
  id: IslandId;
  name: string;
  title: string;
  /** localStorage key for this island's badges. Never change it, or children lose their badges. */
  storageKey: string;
  /** Character drawing id in src/art/symbols.ts */
  symbol: IslandId;
  about: string;
  /** Hill colours on the map: [top, shade] */
  colours: [string, string];
  games: GameInfo[];
}

export const ISLANDS: Island[] = [
  {
    id: 'tuk',
    name: 'Tuk',
    title: "Tuk's gaming reef",
    storageKey: 'tuk-shields',
    symbol: 'tuk',
    about: 'Staying safe in online games',
    colours: ['#7fe08f', '#35a857'],
    games: [
      { id: 'chat', title: 'Chat patrol', skill: 'Spotting unsafe messages' },
      { id: 'names', title: 'Name fixer', skill: 'Safe player names' },
      { id: 'vault', title: 'Vault builder', skill: 'Strong passwords' },
      { id: 'trick', title: 'Trick spotter', skill: 'Free gem scams' },
      { id: 'switches', title: 'Shield switches', skill: 'Privacy settings' },
      { id: 'secret', title: 'The secret friend', skill: 'Grooming warning signs' },
    ],
  },
  {
    id: 'koki',
    name: 'Koki',
    title: "Koki's lookout",
    storageKey: 'koki-feathers',
    symbol: 'koki',
    about: 'Spotting fakes, scams and unkindness',
    colours: ['#ff9bbd', '#e0527f'],
    games: [
      { id: 'fake', title: 'Real or fake?', skill: 'Checking pictures, videos and voices' },
      { id: 'photo', title: 'Photo detective', skill: 'Hiding clues in photos' },
      { id: 'kind', title: 'Kindness crew', skill: 'Helping when someone is bullied' },
      { id: 'pond', title: 'Phish pond', skill: 'Scam messages' },
      { id: 'apps', title: 'App gatekeeper', skill: 'App permissions' },
    ],
  },
  {
    id: 'lulu',
    name: 'Lulu',
    title: "Lulu's treehouse",
    storageKey: 'lulu-leaves',
    symbol: 'lulu',
    about: 'Smart habits and healthy screen time',
    colours: ['#b3a4ff', '#7a64e6'],
    games: [
      { id: 'trail', title: 'Footprint trail', skill: 'What posts reveal' },
      { id: 'rumour', title: 'Rumour stopper', skill: 'Checking before passing it on' },
      { id: 'circles', title: 'Trust circles', skill: 'Who to share with' },
      { id: 'balance', title: 'Balance the day', skill: 'Healthy screen time' },
      { id: 'bugs', title: 'Bug squad', skill: 'Keeping devices safe' },
    ],
  },
];

export interface CertificateWording {
  /** Colour of the hill along the bottom of the certificate */
  colour: string;
  /** "for …" line */
  did: string;
  /** What the child learned */
  skills: string;
}

export const CERTIFICATES: Record<CertificateId, CertificateWording> = {
  tuk: {
    colour: '#7fe08f',
    did: 'staying safe in online games',
    skills: 'spotting unsafe messages, strong passwords, scams and privacy settings',
  },
  koki: {
    colour: '#ff9bbd',
    did: 'spotting fakes, scams and unkindness',
    skills: 'checking what is real, protecting photos and helping a friend',
  },
  lulu: {
    colour: '#b3a4ff',
    did: 'building smart online habits',
    skills: 'managing footprints, stopping rumours and balancing screen time',
  },
  all: {
    colour: '#ffd23f',
    did: 'completing all 16 games on the Cyber Islands',
    skills: 'safe gaming, spotting tricks, kindness and smart habits',
  },
};

export const island = (id: IslandId): Island => ISLANDS.find((i) => i.id === id)!;
export const gameIds = (id: IslandId): string[] => island(id).games.map((g) => g.id);
export const TOTAL_GAMES = ISLANDS.reduce((n, i) => n + i.games.length, 0);
