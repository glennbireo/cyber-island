'use client';
// The shell pages, with the same markup as legacy/site/index.html: the bar, the home page
// (map, promise, certificates) and the grown-ups page.
import type { CSSProperties } from 'react';
import { ISLANDS, TOTAL_GAMES, island, type CertificateId } from '@/content/islands';
import { tally } from '@/core/badges';
import { currentLink } from '@/core/route';
import { LOGO, WAVES } from '@/art/scenes';
import { islandScene } from '@/art/shell';
import { clearAll, openCert, useApp } from '@/state/app';
import { Use } from './ui';

export function Bar() {
  const current = useApp((s) => currentLink(s.route));
  const onIsland = useApp((s) => s.route.view === 'island');
  const link = (href: string) => ({ href, 'aria-current': href === current ? ('page' as const) : undefined });
  // In legacy an island's <header> was the banner of its own iframe document. Now they share
  // one page, so on an island the bar is a navigation landmark and the island keeps the banner.
  const landmark = onIsland ? { role: 'navigation', 'aria-label': 'Cyber Islands' } : { role: 'banner' };
  return (
    <div data-bar="" {...landmark}>
      <a id="logo" {...link('#home')} aria-label="Cyber Islands home">
        <svg width="38" height="34" viewBox="0 0 38 34" aria-hidden="true" dangerouslySetInnerHTML={{ __html: LOGO }} />
        <span>Cyber Islands</span>
      </a>
      {ISLANDS.map((i) => (
        <a key={i.id} {...link(`#${i.id}`)}>
          {i.name}
        </a>
      ))}
      <a {...link('#grown-ups')}>Grown-ups</a>
    </div>
  );
}

export function Home() {
  const badges = useApp((s) => s.badges);
  const n = Object.values(badges).flat().length;
  const certs: CertificateId[] = [...ISLANDS.map((i) => i.id), 'all'];
  return (
    <main className="view" id="home">
      <section id="map" className="pad">
        <svg
          className="waves"
          viewBox="0 0 1000 800"
          preserveAspectRatio="none"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: WAVES }}
        />
        <div className="in">
          <h1>Explore the islands. Become a cyber hero.</h1>
          <p>{`Play ${TOTAL_GAMES} games with Tuk, Koki and Lulu. Learn how to play safely, spot tricks and build smart habits online.`}</p>
          <div id="isles">
            {ISLANDS.map((v) => (
              <article className="isle" key={v.id}>
                <a href={`#${v.id}`} aria-label={`Go to ${v.title}`}>
                  <svg viewBox="0 0 390 290" aria-hidden="true" dangerouslySetInnerHTML={{ __html: islandScene(v.colours, v.symbol) }} />
                </a>
                <h2>
                  <a href={`#${v.id}`}>{v.title}</a>
                </h2>
                <p>{`${v.about}. ${badges[v.id].length} of ${v.games.length} badges won.`}</p>
                <div className="links">
                  {v.games.map((g) => (
                    <a key={g.id} className={badges[v.id].includes(g.id) ? 'done' : ''} href={`#${v.id}-${g.id}`}>
                      {g.title}
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="promise" className="pad">
        <div className="in">
          <h2>The islanders&apos; promise</h2>
          <ol>
            <li>
              <b>I keep private things private</b>My name, school, address, photos and passwords stay with my family.
            </li>
            <li>
              <b>I think before I click</b>If it rushes, scares or tempts me, I stop.
            </li>
            <li>
              <b>I am kind online</b>I treat people as I would face to face.
            </li>
            <li>
              <b>I tell a grown-up</b>If something feels wrong, I ask for help, even if I made a mistake.
            </li>
          </ol>
        </div>
      </section>
      <section id="award" className="pad">
        <div className="in">
          <h2>Your certificates</h2>
          <p id="count">
            {n === TOTAL_GAMES
              ? `You won all ${TOTAL_GAMES} games. Amazing! You can now get your Cyber Hero certificate too.`
              : `You have won ${n} of ${TOTAL_GAMES} games. Finish an island to unlock its certificate. Finish all three to become a Cyber Hero.`}
          </p>
          <div id="certs">
            {certs.map((k) => {
              const [w, t] = tally(badges, k);
              return (
                <article key={k}>
                  {k === 'all' ? (
                    <div className="trio">
                      {ISLANDS.map((x) => (
                        <Use key={x.id} id={x.id} />
                      ))}
                    </div>
                  ) : (
                    <Use id={k} />
                  )}
                  <h3>{k === 'all' ? 'Cyber Hero' : island(k).title}</h3>
                  <p>{`${w} of ${t} games won`}</p>
                  <div className="meter">
                    <div style={{ width: `${(w / t) * 100}%` }} />
                  </div>
                  <button data-c={k} disabled={w < t} onClick={() => openCert(k)}>
                    {w < t ? 'Locked' : 'Get certificate'}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}

const lesson: [string, string, string, string][] = [
  ['18%', '#ffd23f', '5 min', 'Ask what games, apps and websites the children enjoy. Listen without judging.'],
  ['36%', '#5fe0c8', '10 min', 'Play one game together. Let the class vote on every choice.'],
  ['36%', '#ff9d92', '10 min', 'In pairs, children act out what they would say or do in a similar situation.'],
  ['18%', '#9fd4ff', '5 min', 'Each child names three grown-ups they could tell. Read the promise together, then hand out certificates.'],
];

export function GrownUps() {
  const wiped = useApp((s) => s.wiped);
  return (
    <main className="view" id="adults">
      <div className="pad">
        <div className="in">
          <section>
            <h1>For teachers and parents</h1>
            <p>
              Cyber Islands is for children of about 6 to 11. Younger children will need help with reading. Each game takes only a few
              minutes, so one or two are enough for a session.
            </p>
          </section>
          <section>
            <h2>What each island teaches</h2>
            <div className="cols" id="skills">
              {ISLANDS.map((v) => (
                <div key={v.id}>
                  <h3>{v.title}</h3>
                  <ul style={{ marginTop: 10 }}>
                    {v.games.map((g) => (
                      <li key={g.id}>
                        <b>{`${g.title.replace('?', '')}:`}</b>
                        {` ${g.skill.toLowerCase()}`}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h2>A 30-minute lesson</h2>
            <p>This works with one shared screen. Swap in any game.</p>
            <div className="time">
              {lesson.map(([w, c, time, text]) => (
                <div key={text} style={{ '--w': w, '--c': c } as CSSProperties}>
                  <b>{time}</b>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h2>Good questions to ask</h2>
            <div className="cols">
              <ul>
                <li>How could you tell it was a trick?</li>
                <li>What would make it hard to say no?</li>
                <li>What would you say to a friend this happened to?</li>
              </ul>
              <ul>
                <li>Which grown-ups would you tell, and how would you start?</li>
                <li>What is something you&apos;d never share in a game?</li>
                <li>When do you find it hard to stop playing?</li>
              </ul>
            </div>
          </section>
          <section>
            <h2>If a child tells you something</h2>
            <ol>
              <li>Stay calm. Say, &quot;I&apos;m glad you told me. It isn&apos;t your fault.&quot;</li>
              <li>Listen, and don&apos;t take the device away as a punishment. Fear of losing it can stop children telling you.</li>
              <li>
                Save messages and player names, then block and report the account. If a message includes sexual images of a child,
                don&apos;t copy or share them. Contact the police.
              </li>
              <li>Get help from the school, a helpline or the police if someone is threatening or trying to meet a child.</li>
            </ol>
          </section>
          <section>
            <h2>Help and settings</h2>
            <div className="cols">
              <dl>
                <dt>In danger right now</dt>
                <dd>Call your local emergency number.</dd>
                <dt>Papua New Guinea</dt>
                <dd>1-Tok Kaunselin Helpim Lain, a free 24-hour helpline: 7150 8000</dd>
                <dt>Other countries</dt>
                <dd>
                  <a href="https://findahelpline.com">findahelpline.com</a>
                </dd>
              </dl>
              <dl>
                <dt>Roblox</dt>
                <dd>
                  <a href="https://about.roblox.com/en-au/parental-controls">Parental controls</a>
                </dd>
                <dt>Minecraft</dt>
                <dd>
                  <a href="https://www.internetmatters.org/parental-controls/entertainment-search-engines/minecraft/">
                    Family settings guide
                  </a>
                </dd>
                <dt>Other games and apps</dt>
                <dd>
                  <a href="https://www.esafety.gov.au/parents/issues-and-advice/gaming">eSafety gaming advice</a>
                </dd>
              </dl>
            </div>
          </section>
          <section>
            <h2>Privacy</h2>
            <p>
              There are no accounts, ads or chat. Badges are saved only in this browser. A name typed for a certificate is used only to draw
              it. It isn&apos;t saved or sent anywhere. This site isn&apos;t made or approved by any game company.
            </p>
            <p>
              <button id="wipe" onClick={clearAll}>
                Clear all badges
              </button>{' '}
              <span id="wiped" role="status">
                {wiped ? 'All badges cleared.' : ''}
              </span>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
