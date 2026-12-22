/** A source of random numbers in [0, 1). Defaults to Math.random, read at call time. */
export type Rng = () => number;

// Read Math.random when called, not when imported: the golden tests replace it with a
// constant so that every shuffle keeps its order (see tests/README.md).
export const defaultRng: Rng = () => Math.random();

/** Shuffles a copy. The same Fisher–Yates as the legacy mix(), random call for random call. */
export function shuffle<T>(items: readonly T[], rng: Rng = defaultRng): T[] {
  const a = [...items];
  for (let i = a.length; i > 1;) {
    const j = (rng() * i--) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A whole number from 0 to n - 1, as the legacy `Math.random()*n|0`. */
export const pick = (n: number, rng: Rng = defaultRng) => (rng() * n) | 0;
