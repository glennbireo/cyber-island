import type { Locator } from '@playwright/test';
import type { Transcript } from './fixtures';

export const button = (container: Locator, name: string | RegExp) =>
  container.getByRole('button', { name, exact: typeof name === 'string' });

/**
 * Plays a "one card at a time" quiz (chat, fake, pond, trail, circles).
 * Shuffles keep their original order in the golden runs, so card i is items[i].
 * wrongCount: how many of the first cards to answer wrongly (0 = perfect run).
 */
export async function quiz<T>(
  t: Transcript,
  o: {
    items: T[];
    right: (item: T) => string;
    wrong: (item: T) => string;
    answers: Locator;
    next: string;
    wrongCount: number;
    before?: (i: number) => Promise<void>;
    playAgain?: boolean;
  },
) {
  for (let i = 0; i < o.items.length; i++) {
    if (o.before) await o.before(i);
    const isWrong = i < o.wrongCount;
    const label = isWrong ? o.wrong(o.items[i]) : o.right(o.items[i]);
    await t.click(`card ${i + 1}: ${isWrong ? 'wrong' : 'right'}, "${label}"`, button(o.answers, label));
    if (i < o.items.length - 1) await t.click(`"${o.next}"`, button(o.answers, o.next));
  }
  if (o.playAgain) await t.click('"Play again"', button(o.answers, /Play again$/));
}
