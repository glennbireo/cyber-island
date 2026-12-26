// Plays the guides' voices, one sentence after another. Every word is also on the screen, so a
// file that is missing or slow to arrive is only a silence: nothing waits for it for long.
// Sentences are fetched just before they are needed, and nothing is fetched with the sound off.
import type { IslandId } from '@/content/islands';
import { audioContext } from '@/lib/sound';
import { sentences, voiceFile, VOICES } from './files';

export interface Speaker {
  who: IslandId;
  /** How loud the voice is right now, from 0 to 1. It moves the guide's mouth */
  level: () => number;
}

interface Item {
  who: IslandId;
  file: string;
  /** Set on the last sentence of what was asked for */
  done?: () => void;
}

/** Sentences are used again and again ("Next message"), so the latest ones stay ready to play */
const KEEP = 40;
/** Breath between sentences, in milliseconds */
const GAP = 140;

export function createPlayer(onSpeaker: (s: Speaker | null) => void) {
  const ready = new Map<string, Promise<AudioBuffer | null>>();
  let queue: Item[] = [];
  let playing = false;
  let on = false;
  let source: AudioBufferSourceNode | null = null;
  /** Goes up at every stop, so a sentence that was still loading is not played late */
  let turn = 0;

  const load = (ac: AudioContext, file: string) => {
    const kept = ready.get(file);
    const sound =
      kept ??
      fetch(VOICES + file)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((bytes) => ac.decodeAudioData(bytes))
        .catch(() => {
          ready.delete(file); // perhaps there was no internet: try again next time
          return null;
        });
    ready.delete(file);
    ready.set(file, sound);
    if (ready.size > KEEP) ready.delete(ready.keys().next().value!);
    return sound;
  };

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const play = (ac: AudioContext, buffer: AudioBuffer, who: IslandId) =>
    new Promise<void>((resolve) => {
      const s = ac.createBufferSource();
      const ears = ac.createAnalyser();
      ears.fftSize = 512;
      const wave = new Uint8Array(ears.fftSize);
      s.buffer = buffer;
      s.connect(ears).connect(ac.destination);
      s.onended = () => resolve();
      source = s;
      s.start();
      onSpeaker({
        who,
        level: () => {
          ears.getByteTimeDomainData(wave);
          let sum = 0;
          for (const v of wave) sum += (v - 128) ** 2;
          return Math.min(1, Math.sqrt(sum / wave.length) / 26);
        },
      });
    });

  const run = async (ac: AudioContext) => {
    if (playing) return;
    playing = true;
    const mine = turn;
    while (queue.length && mine === turn) {
      const [item, next] = queue;
      queue = queue.slice(1);
      const sound = load(ac, item.file);
      if (next) void load(ac, next.file);
      const buffer = await sound;
      if (mine === turn && buffer) await play(ac, buffer, item.who);
      item.done?.();
      if (mine !== turn) return;
      if (queue.length) await wait(GAP);
    }
    if (mine !== turn) return;
    playing = false;
    source = null;
    onSpeaker(null);
  };

  const stop = () => {
    turn++;
    playing = false;
    const waiting = queue;
    queue = [];
    source?.stop();
    source = null;
    onSpeaker(null);
    for (const q of waiting) q.done?.();
  };

  return {
    /** Says some lines, after what is being said or in place of it. Resolves when they are over. */
    say(who: IslandId, lines: string[], how: 'instead' | 'after' = 'instead', delay = 0): Promise<void> {
      if (how === 'instead') stop();
      const ac = on ? audioContext() : null;
      const items: Item[] = ac ? lines.flatMap(sentences).map((s) => ({ who, file: voiceFile(who, s) })) : [];
      if (!ac || !items.length) return Promise.resolve();
      const mine = turn;
      return new Promise((resolve) => {
        items.at(-1)!.done = resolve;
        queue.push(...items);
        if (delay)
          void wait(delay).then(() => {
            if (mine === turn) void run(ac);
          });
        else void run(ac);
      });
    },
    stop,
    speaking: () => playing || queue.length > 0,
    turnOn(want: boolean) {
      on = want;
      if (!on) stop();
    },
  };
}
export type Player = ReturnType<typeof createPlayer>;
