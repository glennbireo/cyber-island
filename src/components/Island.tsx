'use client';
// What every island page has: its header (badges and sound), the certificate band, and
// scrolling to a game. In the legacy site each island was its own page in an iframe; here
// it is a part of the page, wrapped in [data-island], which scopes its CSS.
import { useLayoutEffect, type MouseEvent, type ReactNode } from 'react';
import { island, type IslandId } from '@/content/islands';
import { getState, openCert, toggleSound, useApp } from '@/state/app';
import { Use } from './ui';
import { TukPage } from './tuk/TukPage';
import { KokiPage } from './koki/KokiPage';
import { LuluPage } from './lulu/LuluPage';

const BADGE = { tuk: ['shield', 'shields'], koki: ['feather', 'feathers'], lulu: ['leaf', 'leaves'] } as const;
const PAGES = { tuk: TukPage, koki: KokiPage, lulu: LuluPage };

export function IslandPage({ id }: { id: IslandId }) {
  const visit = useApp((s) => s.visit);
  const Page = PAGES[id];

  // go to the game in the link, or back to where the child was on this island
  useLayoutEffect(() => {
    const to = getState().scroll;
    if (typeof to === 'string') document.getElementById(to)?.scrollIntoView();
    else if (typeof to === 'number') window.scrollTo({ top: to, behavior: 'instant' });
  }, [visit]);

  // links inside the island (#chat, #top) scroll within it, as they did inside its iframe
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element).closest('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    e.preventDefault();
    document.getElementById(a.hash.slice(1))?.scrollIntoView();
  };

  return (
    <div data-island={id} onClick={onClick}>
      <Page />
    </div>
  );
}

/** The island's header: its name, the badges won and the sound switch. */
export function IslandHeader({ id, name }: { id: IslandId; name: ReactNode }) {
  const won = useApp((s) => s.badges[id]);
  const sound = useApp((s) => s.islands[id]?.sound ?? false);
  const games = island(id).games;
  const [symbol, plural] = BADGE[id];
  return (
    <header>
      <div>
        {name}
        <span id="got" role="img" aria-label={`${won.length} of ${games.length} ${plural}`}>
          {games.map((g) => (
            <svg key={g.id} className={won.includes(g.id) ? 'on' : ''}>
              <use href={`#${symbol}`} />
            </svg>
          ))}
        </span>
        <button id="snd" aria-pressed={sound} onClick={() => toggleSound(id)}>
          {sound ? 'Sound on' : 'Sound off'}
        </button>
      </div>
    </header>
  );
}

/** "Your certificate" band, unlocked when every game on the island is won. */
export function CertificateBand({ id }: { id: IslandId }) {
  const won = useApp((s) => s.badges[id]);
  const left = island(id).games.length - won.length;
  return (
    <section className="band" id="certificate">
      <div className="in">
        <Use id={id} viewBox="0 0 120 120" />
        <h2>Your certificate</h2>
        <p id="certmsg">
          {left
            ? `Win ${left} more ${left === 1 ? 'game' : 'games'} here to unlock your ${island(id).title} certificate.`
            : 'You finished every game here! Add your name and save your certificate as a PDF.'}
        </p>
        <button id="certbtn" disabled={left > 0} onClick={() => openCert(id)}>
          Get my certificate
        </button>
      </div>
    </section>
  );
}
