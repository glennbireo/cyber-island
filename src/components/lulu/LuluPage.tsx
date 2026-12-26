'use client';
// Lulu's treehouse: the page around the five games, with the same markup as legacy/site/lulu.html.
import { LULU_HERO, LULU_LAND } from '@/art/scenes';
import { Band } from '../ui';
import { Intro } from '../Intro';
import { CertificateBand, IslandHeader } from '../Island';
import { Balance, Bugs, Circles, Rumour, Trail } from './LuluGames';

export function LuluPage() {
  return (
    <>
      <IslandHeader id="lulu" name={<b>Lulu&apos;s treehouse</b>} />
      <main>
        <section className="band" id="top">
          <svg
            className="land"
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: LULU_LAND }}
          />
          <div className="in">
            <div className="say">
              <h1>Smart habits. Happy screen time.</h1>
              <p>
                Lulu the cuscus sees the whole forest from her treehouse. Help her cover her tracks, stop rumours, choose who to trust and
                squash some bugs. There are five games and five golden leaves.
              </p>
              <nav className="row" aria-label="Games">
                <a className="door" href="#trail">
                  Footprint trail
                </a>
                <a className="door" href="#rumour">
                  Rumour stopper
                </a>
                <a className="door" href="#circles">
                  Trust circles
                </a>
                <a className="door" href="#balance">
                  Balance the day
                </a>
                <a className="door" href="#bugs">
                  Bug squad
                </a>
              </nav>
            </div>
            <svg
              id="hero"
              viewBox="0 0 560 520"
              role="img"
              aria-label="Lulu, an orange cuscus with big eyes, sitting on a branch with a tablet"
              dangerouslySetInnerHTML={{ __html: LULU_HERO }}
            />
          </div>
        </section>

        <Band id="trail" say={<Intro id="trail" />}>
          <Trail />
        </Band>

        <Band id="rumour" say={<Intro id="rumour" />}>
          <Rumour />
        </Band>

        <Band id="circles" say={<Intro id="circles" />}>
          <Circles />
        </Band>

        <Band id="balance" say={<Intro id="balance" />}>
          <Balance />
        </Band>

        <Band id="bugs" say={<Intro id="bugs" />}>
          <Bugs />
        </Band>

        <CertificateBand id="lulu" />
      </main>
    </>
  );
}
