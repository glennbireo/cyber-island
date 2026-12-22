'use client';
// Lulu's five game cards. The rules are in src/core/games; these draw the legacy markup.
import { ACTIVITIES } from '@/content/lulu';
import { BUG_COLOURS, FOOTPRINT, HELPERS, bug, person } from '@/art/lulu';
import * as trail from '@/core/games/trail';
import * as rumour from '@/core/games/rumour';
import * as circles from '@/core/games/circles';
import * as balance from '@/core/games/balance';
import * as bugs from '@/core/games/bugs';
import { startBugs, useGame } from '@/state/app';
import { Buttons, RawSvg, Talk } from '../ui';

export function Trail() {
  const [s, act] = useGame('trail');
  return (
    <>
      <Talk who="lulu" id="tsay">
        {s.say}
      </Talk>
      <div id="tpost">{trail.idea(s)}</div>
      <div className="row" id="tbtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
      <div id="path">
        {s.footprints.length ? (
          s.footprints.map((b, i) => <RawSvg key={i} markup={FOOTPRINT.replace(/COL/g, b ? '#c42f22' : '#1f1a4d')} />)
        ) : (
          <span>No footprints yet</span>
        )}
      </div>
      <div>
        <h3>What Snoop knows about you</h3>
        <ul id="snoop">{s.snoop.length ? s.snoop.map((x, i) => <li key={i}>{x}</li>) : <li>Nothing useful!</li>}</ul>
      </div>
    </>
  );
}

export function Rumour() {
  const [s, act] = useGame('rumour');
  return (
    <>
      <Talk who="lulu" id="rsay">
        {s.say}
      </Talk>
      <div id="town">
        {s.town.map((p, i) => (
          <button
            key={i}
            className={['', 'bad', 'fact'][p]}
            aria-label={rumour.label(s, i)}
            onClick={() => act({ type: 'tap', person: i })}
            dangerouslySetInnerHTML={{ __html: person(i, p) }}
          />
        ))}
      </div>
      <p id="rnum">{rumour.count(s)}</p>
      <div className="row">
        <button className="two" id="rnew" onClick={() => act({ type: 'new' })}>
          New rumour
        </button>
      </div>
    </>
  );
}

const RINGS: [number, number, string][] = [
  [160, 152, '#ff9f8c'],
  [184, 112, '#ffd23f'],
  [214, 68, '#8ff0b4'],
];

export function Circles() {
  const [s, act] = useGame('circles');
  return (
    <>
      <Talk who="lulu" id="csay">
        {s.say}
      </Talk>
      <div id="cgrid">
        <svg
          id="rings"
          viewBox="0 0 320 320"
          role="img"
          aria-label="Three circles: family in the middle, then real-life friends, then anyone online"
        >
          {RINGS.map(([cy, r, fill], i) => (
            <circle key={i} cx="160" cy={cy} r={r} fill={fill} className={2 - i === s.lit ? 'pick' : ''} />
          ))}
          <text x="160" y="44">
            Anyone online
          </text>
          <text x="160" y="112">
            Real-life friends
          </text>
          <text x="160" y="210">
            Family and
          </text>
          <text x="160" y="232">
            trusted adults
          </text>
        </svg>
        <div style={{ display: 'grid', gap: 14 }}>
          <h3 id="citem">{circles.card(s)}</h3>
          <div id="cbtn">
            <Buttons list={s.buttons} onPick={act} />
          </div>
        </div>
      </div>
    </>
  );
}

export function Balance() {
  const [s, act] = useGame('balance');
  const full = balance.full(s);
  return (
    <>
      <Talk who="lulu" id="bsay">
        {s.say}
      </Talk>
      <div id="day">
        {balance.slots(s).map((x, i) => (
          <div key={i} className={x.activity ? 'full' : ''} style={x.activity ? { background: x.activity.colour } : undefined}>
            <b>{x.part}</b>
            {x.activity ? x.activity.name : 'Empty'}
          </div>
        ))}
      </div>
      <div id="acts">
        {ACTIVITIES.map((a, i) => (
          <button key={i} style={{ background: a.colour }} disabled={full} onClick={() => act({ type: 'pick', activity: i })}>
            {a.name}
          </button>
        ))}
      </div>
      <ul id="tips">
        {s.tips.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
      <div className="row" id="bbtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}

/** What a cell shows: the thing, or what was tapped until it leaves */
const drawing = (c: bugs.Cell) => {
  const isBug = c.thing === 'bug' || c.tapped === 'hit';
  if (!c.thing && !c.tapped) return '';
  return isBug ? bug(BUG_COLOURS[c.look]) : HELPERS[c.look];
};

export function Bugs() {
  const [s, act] = useGame('bugs');
  return (
    <>
      <Talk who="lulu" id="gsay">
        {s.say}
      </Talk>
      <div id="screen">
        {s.cells.map((c, i) => (
          <button
            key={i}
            className={c.tapped ?? ''}
            aria-label={bugs.cellLabel(c)}
            onClick={() => act({ type: 'tap', cell: i })}
            dangerouslySetInnerHTML={{ __html: drawing(c) }}
          />
        ))}
      </div>
      <p id="gnum">{bugs.counter(s)}</p>
      <div className="row">
        <button id="gslow" disabled={s.running} onClick={() => void startBugs('slow')}>
          Start slow
        </button>
        <button id="gfast" disabled={s.running} onClick={() => void startBugs('fast')}>
          Start fast
        </button>
      </div>
    </>
  );
}
