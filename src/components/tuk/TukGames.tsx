'use client';
// Tuk's six game cards. The rules are in src/core/games; these draw the legacy markup.
import { SWITCHES, TRICK } from '@/content/tuk';
import { GEM } from '@/art/scenes';
import * as chat from '@/core/games/chat';
import * as names from '@/core/games/names';
import * as vault from '@/core/games/vault';
import * as switches from '@/core/games/switches';
import { useGame } from '@/state/app';
import { Buttons, RawSvg, Talk } from '../ui';

export function Chat() {
  const [s, act] = useGame('chat');
  return (
    <>
      <Talk who="tuk" id="csay">
        {s.say}
      </Talk>
      <div id="log">
        {chat.log(s).map((m, i) => (
          <div key={i} className={m.current ? 'new' : undefined}>
            <b>{m.player}</b>
            {m.text}
          </div>
        ))}
      </div>
      <div className="row" id="cbtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}

export function Names() {
  const [s, act] = useGame('names');
  return (
    <>
      <Talk who="tuk" id="nsay">
        {s.say}
      </Talk>
      <div id="parts">
        {names.parts(s).map((p, i) => (
          <button key={i} className={p.fixed ? 'safe' : ''} onClick={() => act({ type: 'tap', part: i })}>
            {p.label}
          </button>
        ))}
      </div>
      <div>
        <h3>What a stranger can learn</h3>
        <ul id="leaks">
          <li>{names.leaks(s)}</li>
        </ul>
      </div>
      <div className="row" id="nbtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}

const WALL_CLASS = { in: 'in4', empty: '', weak: 'weak', strong: 'strong' } as const;

export function Vault() {
  const [s, act] = useGame('vault');
  return (
    <>
      <Talk who="tuk" id="vsay">
        {s.say}
      </Talk>
      <div id="wall">
        {vault.wall(s).map(
          (w, i) =>
            w && (
              <div key={i} className={WALL_CLASS[w.look]}>
                {w.label}
              </div>
            ),
        )}
      </div>
      <div className="row" id="vbtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}

export function Trick() {
  const [s, act] = useGame('trick');
  return (
    <>
      <Talk who="tuk" id="tsay">
        {s.say}
      </Talk>
      <div>
        <p style={{ fontSize: 15, marginBottom: 6 }}>Pretend advert. Nothing here is real, and the buttons are safe to tap.</p>
        <div id="ad">
          {TRICK.map((t, i) => (
            <button key={i} className={`${t.style} ${s.found.includes(i) ? 'found' : ''}`} onClick={() => act({ type: 'tap', part: i })}>
              {t.picture ? <RawSvg markup={GEM} /> : t.text}
            </button>
          ))}
        </div>
      </div>
      <div className="row" id="tbtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}

export function Switches() {
  const [s, act] = useGame('switches');
  const n = switches.power(s);
  return (
    <>
      <Talk who="tuk" id="ssay">
        {s.say}
      </Talk>
      <div id="sw">
        {SWITCHES.map((z, i) => (
          <button key={i} role="switch" aria-checked={s.on[i]} onClick={() => act({ type: 'flip', index: i })}>
            <span>
              {z.setting}
              <small>{switches.value(s, i)}</small>
            </span>
            <i />
          </button>
        ))}
      </div>
      <div>
        <p id="pcap" style={{ marginBottom: 6 }}>
          {switches.caption(s)}
        </p>
        <div id="power">
          <div style={{ width: (n / SWITCHES.length) * 100 + '%' }} />
        </div>
      </div>
      <div className="row">
        <button className="two" id="sreset" onClick={() => act({ type: 'reset' })}>
          Start again
        </button>
      </div>
    </>
  );
}

export function Secret() {
  const [s, act] = useGame('secret');
  return (
    <>
      <Talk who="tuk" id="fsay">
        {s.say}
      </Talk>
      <div id="scene">
        {'ending' in s.scene ? (
          s.scene.ending.map((p, i) => <p key={i}>{p}</p>)
        ) : (
          <>
            <p>{s.scene.happens}</p>
            <q>{s.scene.nova}</q>
          </>
        )}
      </div>
      <div id="sbtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}
