'use client';
// One game on a card over the scene: the simple version's own game, with its introduction and
// its "Remember" box. After a win, one big button leads on. It never moves on by itself.
import type { ComponentType, KeyboardEvent, Ref } from 'react';
import { Chat, Names, Secret, Switches, Trick, Vault } from '@/components/tuk/TukGames';
import { Apps, Fake, Kind, Photo, Pond } from '@/components/koki/KokiGames';
import { Balance, Bugs, Circles, Rumour, Trail } from '@/components/lulu/LuluGames';
import { Idea } from '@/components/ui';
import { INTROS } from '@/content/intros';
import type { IslandId } from '@/content/islands';
import type { GameId } from '@/state/app';
import { Speaker } from './Speaker';

const GAMES: Record<GameId, ComponentType> = {
  chat: Chat,
  names: Names,
  vault: Vault,
  trick: Trick,
  switches: Switches,
  secret: Secret,
  fake: Fake,
  photo: Photo,
  kind: Kind,
  pond: Pond,
  apps: Apps,
  trail: Trail,
  rumour: Rumour,
  circles: Circles,
  balance: Balance,
  bugs: Bugs,
};

export function GameCard({
  headingRef,
  ...p
}: {
  island: IslandId;
  game: GameId;
  title: string;
  /** "3 of 6" */
  place: string;
  /** What to say, and the button that leads on, once the game is won */
  won: { text: string; button: string } | null;
  onNext: () => void;
  onClose: () => void;
  headingRef: Ref<HTMLHeadingElement>;
  /** Reads the card or its "Remember" box aloud. Missing when the sound is off */
  onRead: ((what: 'card' | 'idea') => void) | null;
}) {
  const Game = GAMES[p.game];
  const { intro, remember, idea } = INTROS[p.game];
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') p.onClose();
  };
  return (
    <section className="adv-card" data-island={p.island} data-game={p.game} aria-labelledby="adv-card-title" onKeyDown={onKey}>
      <div className="adv-card-body">
        <p className="adv-place">{p.place}</p>
        <h2 id="adv-card-title" ref={headingRef} tabIndex={-1}>
          {p.title}
        </h2>
        <p>{intro}</p>
        {p.onRead && (
          <button className="two adv-hear" onClick={() => p.onRead!('card')}>
            <Speaker /> Read it to me
          </button>
        )}
        <div className="adv-game">
          <Game />
        </div>
        <Idea title={remember}>{idea}</Idea>
        {p.onRead && (
          <button className="two adv-hear" onClick={() => p.onRead!('idea')}>
            <Speaker /> Read what to remember
          </button>
        )}
        <button className="two" onClick={p.onClose}>
          Back to the island
        </button>
      </div>
      {p.won && (
        <div className="adv-won">
          <b>{p.won.text}</b>
          <button onClick={p.onNext}>{p.won.button}</button>
        </div>
      )}
    </section>
  );
}
