import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sentences, voiceFile } from '@/adventure/voice/files';
import { createPlayer } from '@/adventure/voice/player';
import { newWords } from '@/adventure/voice/reading';
import { seeded, spoken } from '@/adventure/voice/spoken';

const DIR = join(process.cwd(), 'public/voice/en');
const audio = { value: null as unknown };
vi.mock('@/lib/sound', () => ({ audioContext: () => audio.value }));

describe('the voice files', () => {
  // Other random games than the ones the files were made from, so a gap would show
  const all = Object.entries({ ...spoken(seeded(11)) }) as ['tuk', string[]][];
  const other = Object.entries(spoken(seeded(2027))) as ['tuk', string[]][];

  it('has a file for every sentence a guide can say', () => {
    const missing = [...all, ...other].flatMap(([who, list]) =>
      list.filter((s) => !existsSync(join(DIR, voiceFile(who, s)))).map((s) => `${who}: ${s}`),
    );
    expect(missing, 'run "npm run make" in scripts/voices').toEqual([]);
  });

  it('keeps no file that nobody says, and every file is small', () => {
    const wanted = new Set(all.flatMap(([who, list]) => list.map((s) => voiceFile(who, s))));
    const files = ['tuk', 'koki', 'lulu'].flatMap((who) => readdirSync(join(DIR, who)).map((f) => `${who}/${f}`));
    expect(files.filter((f) => !wanted.has(f))).toEqual([]);
    const sizes = files.map((f) => statSync(join(DIR, f)).size);
    expect(Math.min(...sizes)).toBeGreaterThan(1000);
    expect(Math.max(...sizes)).toBeLessThan(50 * 1024);
  });
});

describe('sentences', () => {
  it('splits after a full stop, also inside quotes, but not in the middle of a sentence', () => {
    expect(sentences('Good call! "Who told you that?" They can\'t say.')).toEqual([
      'Good call!',
      '"Who told you that?"',
      "They can't say.",
    ]);
    expect(sentences("Tap Real or fake? when you're ready.")).toHaveLength(1);
  });
});

it('reads only the words that are new on the card', () => {
  const before = { now: ['Next one.', 'A message'], choices: [] };
  expect(newWords(before, { now: ['Good call!', 'A message'], choices: ['Next'] })).toEqual(['Good call!']);
});

describe('the player', () => {
  let started: { name: string; end: () => void }[];
  const fetched: string[] = [];
  const settle = () => vi.advanceTimersByTimeAsync(1);

  beforeEach(() => {
    vi.useFakeTimers();
    started = [];
    fetched.length = 0;
    vi.stubGlobal('fetch', (url: string) => {
      fetched.push(url);
      return Promise.resolve({ ok: !url.endsWith(voiceFile('tuk', 'Gone.')), status: 404, arrayBuffer: () => Promise.resolve(url) });
    });
    audio.value = {
      decodeAudioData: (name: string) => Promise.resolve({ name }),
      createAnalyser: () => ({ connect: () => {}, getByteTimeDomainData: () => {} }),
      createBufferSource: () => {
        const s = {
          buffer: null as { name: string } | null,
          onended: () => {},
          connect: (x: unknown) => x,
          start: () => started.push({ name: s.buffer!.name, end: () => s.onended() }),
          stop: () => s.onended(),
        };
        return s;
      },
    };
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const url = (s: string) => `/voice/en/${voiceFile('tuk', s)}`;
  const names = () => started.map((s) => s.name);

  it('says sentences in order, fetches only one ahead, and tells when it is over', async () => {
    const who: (string | undefined)[] = [];
    const p = createPlayer((s) => who.push(s?.who));
    p.turnOn(true);
    let over = false;
    void p.say('tuk', ['One. Two. Three.']).then(() => (over = true));
    await settle();
    expect(names()).toEqual([url('One.')]);
    expect(fetched).toEqual([url('One.'), url('Two.')]);
    for (const i of [0, 1, 2]) {
      expect(over).toBe(false);
      started[i].end();
      await vi.advanceTimersByTimeAsync(200);
    }
    expect(names()).toEqual(['One.', 'Two.', 'Three.'].map(url));
    expect(over).toBe(true);
    expect(p.speaking()).toBe(false);
    expect(who.at(-1)).toBeUndefined();
  });

  it('lets new words take over, or wait their turn', async () => {
    const p = createPlayer(() => {});
    p.turnOn(true);
    let over = false;
    void p.say('tuk', ['One. Two.']).then(() => (over = true));
    await settle();
    void p.say('tuk', ['Three.']);
    await vi.advanceTimersByTimeAsync(500);
    expect(over).toBe(true); // nobody waits for words that were cut off
    expect(names()).toEqual([url('One.'), url('Three.')]);
    void p.say('tuk', ['Four.'], 'after');
    await vi.advanceTimersByTimeAsync(500);
    expect(names()).toHaveLength(2);
    started[1].end();
    await vi.advanceTimersByTimeAsync(500);
    expect(names().at(-1)).toBe(url('Four.'));
  });

  it('passes over a missing file, and is silent and fetches nothing when off', async () => {
    const p = createPlayer(() => {});
    await p.say('tuk', ['One.']);
    expect(fetched).toEqual([]);
    p.turnOn(true);
    void p.say('tuk', ['Gone. Two.']);
    await vi.advanceTimersByTimeAsync(500);
    expect(names()).toEqual([url('Two.')]);
    p.turnOn(false);
    expect(p.speaking()).toBe(false);
  });
});
