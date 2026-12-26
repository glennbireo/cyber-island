import type { Cue } from '@/core/game';

/**
 * The legacy beeps: triangle-wave notes 0.11 s apart, each fading out over 0.2 s.
 * The AudioContext is made only when a child first turns sound on, as before.
 */
let ac: AudioContext | null = null;

const NOTES: Record<Cue, number[]> = { yay: [523, 659, 784], hmm: [300, 240], tick: [520] };

/** Makes (or wakes) the audio context. Returns false if the browser can't play sound. */
export function startAudio(): boolean {
  try {
    ac = ac || new AudioContext();
    void ac.resume();
    return true;
  } catch {
    return false;
  }
}

/** For the adventure's voices: the same context, woken if the phone put it to sleep. Null until sound is on. */
export function audioContext(): AudioContext | null {
  if (ac && ac.state !== 'running') void ac.resume().catch(() => {});
  return ac;
}

export function play(cue: Cue) {
  if (!ac) return;
  const a = ac;
  NOTES[cue].forEach((q, i) => {
    const o = a.createOscillator(),
      g = a.createGain(),
      t = a.currentTime + i * 0.11;
    o.type = 'triangle';
    o.frequency.value = q;
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + 0.21);
  });
}
