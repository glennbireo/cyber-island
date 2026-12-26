'use client';
// Tuk's gaming reef: the page around the six games, with the same markup as legacy/site/tuk.html.
import { TUK_HERO, TUK_SEA, TUK_STEPS } from '@/art/scenes';
import { clearIsland, useApp } from '@/state/app';
import { Band, Use } from '../ui';
import { Intro } from '../Intro';
import { CertificateBand, IslandHeader } from '../Island';
import { Chat, Names, Secret, Switches, Trick, Vault } from './TukGames';

export function TukPage() {
  return (
    <>
      <IslandHeader id="tuk" name={<a href="#top">Tuk&apos;s quest</a>} />
      <main>
        <section className="band" id="top">
          <svg
            className="sea"
            viewBox="0 0 1000 340"
            preserveAspectRatio="none"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: TUK_SEA }}
          />
          <div className="in">
            <div className="say">
              <h1>Play safe. Power up your shield.</h1>
              <p>
                Building worlds and playing with others online is great fun. Tuk the turtle will show you how to spot tricks and keep your
                secrets safe. Win a shield in all six games!
              </p>
              <nav className="row" aria-label="Games">
                <a className="door" href="#chat">
                  Chat patrol
                </a>
                <a className="door" href="#names">
                  Name fixer
                </a>
                <a className="door" href="#vault">
                  Vault builder
                </a>
                <a className="door" href="#trick">
                  Trick spotter
                </a>
                <a className="door" href="#switches">
                  Shield switches
                </a>
                <a className="door" href="#secret">
                  The secret friend
                </a>
              </nav>
            </div>
            <svg
              id="hero"
              viewBox="0 0 560 540"
              role="img"
              aria-label="Tuk, a green turtle with an orange shield for a shell, waving a game controller on a beach"
              dangerouslySetInnerHTML={{ __html: TUK_HERO }}
            />
          </div>
        </section>

        <Band id="chat" say={<Intro id="chat" />}>
          <Chat />
        </Band>

        <Band id="names" say={<Intro id="names" />}>
          <Names />
        </Band>

        <Band id="vault" say={<Intro id="vault" />}>
          <Vault />
        </Band>

        <Band id="trick" say={<Intro id="trick" />}>
          <Trick />
        </Band>

        <Band id="switches" say={<Intro id="switches" />}>
          <Switches />
        </Band>

        <Band id="secret" say={<Intro id="secret" />}>
          <Secret />
        </Band>

        <CertificateBand id="tuk" />

        <section className="band" id="rules">
          <div className="in">
            <h2>If something feels wrong</h2>
            <div className="steps">
              {(
                [
                  ['Stop', "Don't reply, don't click and don't argue."],
                  ['Save', "Take a screenshot or note down the player's name."],
                  ['Block and report', "Use the game's own buttons. A grown-up can help you find them."],
                  ['Tell', "Talk to a parent, carer, teacher or another adult you trust. If the first one doesn't help, tell another."],
                ] as const
              ).map(([title, text], i) => (
                <div key={title}>
                  <svg viewBox="0 0 84 84" aria-hidden="true" dangerouslySetInnerHTML={{ __html: TUK_STEPS[i] }} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <Prize />
          </div>
        </section>
      </main>
      <footer>
        <div>
          <section>
            <h3>For grown-ups</h3>
            <p>
              Made for children of about 6 to 11. Play it together and ask, &quot;Has anything like this happened in your games?&quot; Stay
              calm if they say yes, so they keep telling you things.
            </p>
            <p>There are no accounts, chat or ads here. Shields are saved only in this browser.</p>
          </section>
          <section>
            <h3>Set up the real games</h3>
            <p>
              <a href="https://about.roblox.com/en-au/parental-controls">Roblox parental controls</a> let you manage chat from a linked
              parent account.
            </p>
            <p>
              <a href="https://www.internetmatters.org/parental-controls/entertainment-search-engines/minecraft/">Minecraft controls</a> run
              through Microsoft and Xbox family settings, even without an Xbox.
            </p>
            <p>
              <a href="https://www.esafety.gov.au/parents/issues-and-advice/gaming">eSafety&apos;s gaming advice</a> covers other games.
            </p>
          </section>
          <section>
            <h3>Need help?</h3>
            <p>
              If a child is in danger, call your local emergency number. <a href="https://findahelpline.com">findahelpline.com</a> lists
              helplines by country.
            </p>
            <p style={{ fontSize: 15 }}>This page isn&apos;t made or approved by Roblox, Minecraft or any other game company.</p>
            <p>
              <button id="wipe" style={{ background: '#23436b', color: '#fff', boxShadow: 'none' }} onClick={() => clearIsland('tuk')}>
                Clear my shields
              </button>
            </p>
          </section>
        </div>
      </footer>
    </>
  );
}

function Prize() {
  const n = useApp((s) => s.badges.tuk.length);
  return (
    <div id="prize">
      <Use id="tuk" viewBox="0 0 120 120" />
      <div>
        <h3 id="ptitle">
          {n === 6 ? 'You did it! You are a Shield Hero' : n ? `You have ${n} of 6 shields` : 'Win six shields to become a Shield Hero'}
        </h3>
        <p id="ptext">
          {n === 6 ? 'Now teach a friend or your family what you learned.' : 'Each game gives you one shield. Play them in any order.'}
        </p>
      </div>
    </div>
  );
}
