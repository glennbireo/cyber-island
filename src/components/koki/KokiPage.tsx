'use client';
// Koki's lookout: the page around the five games, with the same markup as legacy/site/koki.html.
import { KOKI_HERO, KOKI_LAND } from '@/art/scenes';
import { Band, Idea } from '../ui';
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

        <Band
          id="fake"
          say={
            <>
              <h2>Real or fake?</h2>
              <p>Computers can now make pictures, videos and voices that look and sound real. Do at least two checks, then decide.</p>
              <Idea title="Remember: check before you share">
                Looking hard isn&apos;t always enough, because good fakes can fool anyone. Find out who posted it and whether people you
                trust say the same thing.
              </Idea>
            </>
          }
        >
          <Fake />
        </Band>

        <Band
          id="photo"
          say={
            <>
              <h2>Photo detective</h2>
              <p>
                Ari wants to post this photo. Tap the five things that tell strangers who Ari is or where to find him. Koki will cover each
                one with a sticker.
              </p>
              <Idea title="Remember: check the background">
                A photo can show your name, school and home. Ask a grown-up before you post, and ask your friends before you share a photo
                of them.
              </Idea>
            </>
          }
        >
          <Photo />
        </Band>

        <Band
          id="kind"
          say={
            <>
              <h2>Kindness crew</h2>
              <p>Mia is being picked on in a group chat, and you can see it happening. Your choices change how Mia feels.</p>
              <Idea title="Remember: you can help safely">
                You don&apos;t have to fight a bully. Check on your friend, don&apos;t join in, and tell a grown-up. If you are being
                bullied, it isn&apos;t your fault.
              </Idea>
            </>
          }
        >
          <Kind />
        </Band>

        <Band
          id="pond"
          say={
            <>
              <h2>Phish pond</h2>
              <p>Each fish carries a message. Hook the scams and let the safe ones swim by.</p>
              <Idea title="Remember: scams rush, scare or tempt you">
                These tricks are called phishing. If you aren&apos;t sure, don&apos;t tap the link. Ask the person face to face, or on a
                number you already have.
              </Idea>
            </>
          }
        >
          <Pond />
        </Band>

        <Band
          id="apps"
          say={
            <>
              <h2>App gatekeeper</h2>
              <p>New apps ask to use parts of your device. Allow only what each app needs to do its job.</p>
              <Idea title="Remember: ask why">
                If an app wants something it doesn&apos;t need, say no. Ask a grown-up before you install anything new.
              </Idea>
            </>
          }
        >
          <Apps />
        </Band>

        <CertificateBand id="koki" />
      </main>
    </>
  );
}
