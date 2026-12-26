// The sentences each guide says, and how to say the few that a voice would get wrong.
import type { IslandId } from '../../src/content/islands';
import { voiceFile } from '../../src/adventure/voice/files';
import { seeded, spoken } from '../../src/adventure/voice/spoken';

/** Kokoro voices, all British English. Change one, raise TAKE in files.ts, and run make again. */
export const CAST: Record<IslandId, { voice: string; speed: number }> = {
  tuk: { voice: 'bm_george', speed: 0.95 },
  koki: { voice: 'bm_fable', speed: 1.05 },
  lulu: { voice: 'bf_emma', speed: 0.92 },
};

/** Only the sound changes. The words on the screen stay as they are. */
const SAY: [RegExp, string][] = [
  [/\bTuk\b/g, 'Took'],
  [/www\.free-gemz-4u\.example/, 'w w w, dot, free gems for you, dot example'],
  [/parcl-help\.example/, 'parcel help, dot example'],
  [/\bNova_77\b/g, 'Nova seventy-seven'],
  [/\bGuess-o-bot\b/g, 'Guess-oh-bot'],
  [/\bAge9\b/, 'Age nine'],
  [/\bMapleSchool\b/, 'Maple School'],
  [/\bLilyBrown\b/, 'Lily Brown'],
  [/\bLakeTown\b/, 'Lake Town'],
  [/\bCall5550142\b/, 'Call five five five, oh one four two'],
  [/\b12345\b/, 'one two three four five'],
  [/\b2016\b/, 'twenty sixteen'],
  [/10,000/, 'ten thousand'],
  [/1,000/, 'a thousand'],
  [/["“”]/g, ''],
];

export interface Clip {
  who: IslandId;
  text: string;
  /** What the voice is given */
  say: string;
  file: string;
}

export function clips(): Clip[] {
  const all = spoken(seeded(11));
  return (Object.keys(CAST) as IslandId[]).flatMap((who) =>
    all[who].map((text) => {
      const words = SAY.reduce((t, [from, to]) => t.replace(from, to), text);
      return { who, text, say: /[.!?]'?$/.test(words) ? words : `${words}.`, file: voiceFile(who, text) };
    }),
  );
}
