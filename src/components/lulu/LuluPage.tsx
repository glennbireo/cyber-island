'use client';
// Lulu's treehouse: the page around the five games, with the same markup as legacy/site/lulu.html.
import { LULU_HERO, LULU_LAND } from '@/art/scenes';
import { Band, Idea } from '../ui';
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

        <Band
          id="trail"
          say={
            <>
              <h2>Footprint trail</h2>
              <p>
                Everything you post leaves a footprint. Snoop the robot follows the trail and collects clues about you. Post the fun things
                and keep the clues to yourself.
              </p>
              <Idea title="Remember: posts can last a long time">
                Even if you delete something, someone may have saved it. Small clues add up, so think about what a stranger could learn.
              </Idea>
            </>
          }
        >
          <Trail />
        </Band>

        <Band
          id="rumour"
          say={
            <>
              <h2>Rumour stopper</h2>
              <p>
                A false story is spreading! Each turn, give the facts to two people. Then everyone who believes the rumour tells the people
                next to them. Block its path!
              </p>
              <Idea title="Remember: don't pass it on">
                Ask who said it, how they know and whether anyone has checked. If you can&apos;t tell, don&apos;t share it. One careful
                person can stop a rumour.
              </Idea>
            </>
          }
        >
          <Rumour />
        </Band>

        <Band
          id="circles"
          say={
            <>
              <h2>Trust circles</h2>
              <p>Some things are fine to tell everyone. Some are only for the people closest to you. How far can each one safely go?</p>
              <Idea title="Remember: online-only friends are the outer circle">
                Someone can be fun to play with and still be a stranger. If anyone in any circle makes you feel unsafe, tell a different
                grown-up you trust.
              </Idea>
            </>
          }
        >
          <Circles />
        </Band>

        <Band
          id="balance"
          say={
            <>
              <h2>Balance the day</h2>
              <p>
                It&apos;s Saturday! Fill six parts of the day. Meals are already taken care of. Can you fit in gaming and still feel great
                at bedtime?
              </p>
              <Idea title="Remember: you're in charge, not the game">
                Daily prizes, streaks and &quot;one more round&quot; are made to keep you playing. It&apos;s OK to stop. Families have
                different rules, so make a plan together.
              </Idea>
            </>
          }
        >
          <Balance />
        </Band>

        <Band
          id="bugs"
          say={
            <>
              <h2>Bug squad</h2>
              <p>
                Bugs are crawling into the tablet! Tap the bugs, but leave the helpers alone. The helpers are the padlock and the update
                arrows.
              </p>
              <Idea title="Remember: keep your device healthy">
                Install updates, lock the screen and only get apps from the official store. If a pop-up says you have a virus, don&apos;t
                tap it. Show a grown-up.
              </Idea>
            </>
          }
        >
          <Bugs />
        </Band>

        <CertificateBand id="lulu" />
      </main>
    </>
  );
}
