'use client';
// Koki's lookout: the page around the five games, with the same markup as legacy/site/koki.html.
import { KOKI_HERO, KOKI_LAND } from '@/art/scenes';
import { Band } from '../ui';
import { Intro } from '../Intro';
import { CertificateBand, IslandHeader } from '../Island';
import { Apps, Fake, Kind, Photo, Pond } from './KokiGames';

export function KokiPage() {
  return (
    <>
      <IslandHeader id="koki" name={<b>Koki&apos;s lookout</b>} />
      <main>
        <section className="band" id="top">
          <svg
            className="land"
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: KOKI_LAND }}
          />
          <div className="in">
            <div className="say">
              <h1>Look twice. Click once.</h1>
              <p>
                Koki the cockatoo sees everything from up high. Learn to spot fakes, hide clues, stop scams and stand up for a friend. There
                are five games and five golden feathers.
              </p>
              <nav className="row" aria-label="Games">
                <a className="door" href="#fake">
                  Real or fake?
                </a>
                <a className="door" href="#photo">
                  Photo detective
                </a>
                <a className="door" href="#kind">
                  Kindness crew
                </a>
                <a className="door" href="#pond">
                  Phish pond
                </a>
                <a className="door" href="#apps">
                  App gatekeeper
                </a>
              </nav>
            </div>
            <svg
              id="hero"
              viewBox="0 0 560 520"
              role="img"
              aria-label="Koki, a white cockatoo with a yellow crest, looking through a magnifying glass on a branch"
              dangerouslySetInnerHTML={{ __html: KOKI_HERO }}
            />
          </div>
        </section>

        <Band id="fake" say={<Intro id="fake" />}>
          <Fake />
        </Band>

        <Band id="photo" say={<Intro id="photo" />}>
          <Photo />
        </Band>

        <Band id="kind" say={<Intro id="kind" />}>
          <Kind />
        </Band>

        <Band id="pond" say={<Intro id="pond" />}>
          <Pond />
        </Band>

        <Band id="apps" say={<Intro id="apps" />}>
          <Apps />
        </Band>

        <CertificateBand id="koki" />
      </main>
    </>
  );
}
