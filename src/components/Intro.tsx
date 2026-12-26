import { INTROS } from '@/content/intros';
import { ISLANDS } from '@/content/islands';
import type { GameId } from '@/state/app';
import { Idea } from './ui';

const TITLES = Object.fromEntries(ISLANDS.flatMap((i) => i.games.map((g) => [g.id, g.title])));

/** A game's title, introduction and "Remember" box, beside its card on an island page. */
export function Intro({ id }: { id: GameId }) {
  const { intro, remember, idea } = INTROS[id];
  return (
    <>
      <h2>{TITLES[id]}</h2>
      <p>{intro}</p>
      <Idea title={remember}>{idea}</Idea>
    </>
  );
}
