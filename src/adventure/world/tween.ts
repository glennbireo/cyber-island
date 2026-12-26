// Small tweens for camera glides, hops and the boat ride. The render loop runs only while
// a tween is active (or the gentle idle movement is on), so a still scene costs nothing.

export const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
export const easeOut = (k: number) => 1 - (1 - k) ** 3;
export const linear = (k: number) => k;

interface Tween {
  elapsed: number;
  duration: number;
  ease: (k: number) => number;
  step: (k: number) => void;
  resolve: () => void;
}

export class Tweens {
  private list: Tween[] = [];

  /** Runs step(0..1) over `seconds`. With 0 seconds it jumps straight to the end. */
  run(seconds: number, step: (k: number) => void, ease = easeInOut): Promise<void> {
    if (seconds <= 0) {
      step(1);
      return Promise.resolve();
    }
    return new Promise((resolve) => this.list.push({ elapsed: 0, duration: seconds, ease, step, resolve }));
  }

  /** Advances every tween. Returns true while any is still running. */
  update(dt: number): boolean {
    for (const t of [...this.list]) {
      t.elapsed = Math.min(t.duration, t.elapsed + dt);
      t.step(t.ease(t.elapsed / t.duration));
      if (t.elapsed >= t.duration) {
        this.list.splice(this.list.indexOf(t), 1);
        t.resolve();
      }
    }
    return this.list.length > 0;
  }

  /** Jumps every running tween to its end (the "Skip" button). */
  finish() {
    for (const t of this.list) t.elapsed = t.duration;
  }

  get busy() {
    return this.list.length > 0;
  }
}
