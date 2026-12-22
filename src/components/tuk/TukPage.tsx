'use client';
// Tuk's gaming reef: the page around the six games, with the same markup as legacy/site/tuk.html.
import { TUK_HERO, TUK_SEA, TUK_STEPS } from '@/art/scenes';
import { clearIsland, useApp } from '@/state/app';
import { Band, Idea, Use } from '../ui';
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

        <Band
          id="chat"
          say={
            <>
              <h2>Chat patrol</h2>
              <p>Messages are popping up while you play. Is each one fine to answer, or is it time to stop and tell?</p>
              <Idea title="Remember: stop, block, tell">
                You never have to answer. If a message feels wrong, don&apos;t reply. Take a screenshot, block and report the player, then
                tell a grown-up you trust.
              </Idea>
            </>
          }
        >
          <Chat />
        </Band>

        <Band
          id="names"
          say={
            <>
              <h2>Name fixer</h2>
              <p>These player names tell strangers too much. Tap each part that gives away something real, and Tuk will swap it.</p>
              <Idea title="Remember: your player name is public">
                Everyone in the game can see it. Leave out your real name, age, birthday, school, town and phone number. Silly names are the
                safest!
              </Idea>
            </>
          }
        >
          <Names />
        </Band>

        <Band
          id="vault"
          say={
            <>
              <h2>Vault builder</h2>
              <p>Build a password wall with four blocks. Then the Guess-o-bot will try to smash it.</p>
              <Idea title="Remember: long, random and secret">
                Several random words are hard to guess and easy to remember. Use a different password for each account. Only share it with
                your parent or carer, never with friends or players.
              </Idea>
            </>
          }
        >
          <Vault />
        </Band>

        <Band
          id="trick"
          say={
            <>
              <h2>Trick spotter</h2>
              <p>This advert popped up in the middle of a game. Tap the five clues that show it&apos;s a trick.</p>
              <Idea title="Remember: free gems are bait">
                Tricksters promise free coins, skins or gems to steal accounts or put harmful programs on your device. Only get game items
                inside the real game, and ask a grown-up first.
              </Idea>
            </>
          }
        >
          <Trick />
        </Band>

        <Band
          id="switches"
          say={
            <>
              <h2>Shield switches</h2>
              <p>This player&apos;s settings are wide open. Flip all six switches to power up the shield.</p>
              <Idea title="Remember: set it up together">
                Real games have settings like these too. Sit down with a grown-up and check them before you play.
              </Idea>
            </>
          }
        >
          <Switches />
        </Band>

        <Band
          id="secret"
          say={
            <>
              <h2>The secret friend</h2>
              <p>You&apos;ve played with Nova_77 for a week. You have never met in real life. What will you do?</p>
              <Idea title="Remember: it's never your fault">
                Some people online pretend to be children or act extra kind to trick you. If something went wrong, even if you broke a rule,
                you can still tell. It&apos;s never too late.
              </Idea>
            </>
          }
        >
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
