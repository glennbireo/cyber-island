'use client';
// Koki's five game cards. The rules are in src/core/games; these draw the legacy markup.
import { useLayoutEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { PHOTO_CLUES } from '@/content/koki';
import { FAKE_PICTURES, PHOTO_SAFE_SPOTS, fishPicture, miaFace, photoHit } from '@/art/koki';
import { PHOTO_SCENE } from '@/art/scenes';
import * as fake from '@/core/games/fake';
import * as pond from '@/core/games/pond';
import * as apps from '@/core/games/apps';
import { useGame } from '@/state/app';
import { Buttons, RawSvg, Talk } from '../ui';

export function Fake() {
  const [s, act] = useGame('fake');
  const p = fake.post(s);
  return (
    <>
      <Talk who="koki" id="fsay">
        {s.say}
      </Talk>
      <div id="post">
        <RawSvg markup={FAKE_PICTURES[p.picture]} />
        <h3>{p.headline}</h3>
      </div>
      <div id="checks">
        {fake.checks(s).map((c, i) => (
          <button key={i} className="two" onClick={() => act({ type: 'check', index: i })}>
            {c.question}
            {c.answer !== null && <small>{c.answer}</small>}
          </button>
        ))}
      </div>
      <div className="row" id="fbtn">
        <Buttons list={s.buttons} onPick={act} disabled={fake.answersDisabled(s)} />
      </div>
    </>
  );
}

export function Photo() {
  const [s, act] = useGame('photo');
  const snap = useRef<SVGSVGElement>(null);
  const refocus = useRef<string | null>(null);
  const markup =
    PHOTO_SCENE +
    PHOTO_CLUES.map((c) => photoHit(c.key, c.label, c.box, s.found.includes(c.key))).join('') +
    PHOTO_SAFE_SPOTS.map((c) => photoHit(c.key, c.label, c.box, false)).join('');

  // the picture is redrawn after each find, so focus goes back to the spot that was tapped
  useLayoutEffect(() => {
    if (!refocus.current) return;
    (snap.current?.querySelector(`[data-k=${refocus.current}]`) as SVGGElement | null)?.focus({ preventScroll: true });
    refocus.current = null;
  });

  const tap = (e: MouseEvent | KeyboardEvent) => {
    const g = (e.target as Element).closest('[data-k]') as SVGGElement | null;
    if (!g || (e.type === 'keydown' && (e as KeyboardEvent).key !== 'Enter' && (e as KeyboardEvent).key !== ' ')) return;
    if (e.type === 'keydown') e.preventDefault();
    const key = g.dataset.k!;
    if (PHOTO_CLUES.some((c) => c.key === key) && !s.found.includes(key)) refocus.current = key;
    act({ type: 'tap', key });
  };

  return (
    <>
      <Talk who="koki" id="psay">
        {s.say}
      </Talk>
      <svg
        id="snap"
        ref={snap}
        viewBox="0 0 640 460"
        role="group"
        aria-label="Photo of a boy outside a house"
        onClick={tap}
        onKeyDown={tap}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
      <div className="row" id="pbtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}

export function Kind() {
  const [s, act] = useGame('kind');
  return (
    <>
      <Talk who="koki" id="ksay">
        {s.say}
      </Talk>
      <div id="crew">
        <figure>
          <RawSvg markup={miaFace(s.mood)} />
          <b>Mia</b>
        </figure>
        <div>
          {s.says.map((x, i) => (
            <p key={i}>
              <b>{x.who}</b>
              <br />
              {x.text}
            </p>
          ))}
        </div>
      </div>
      <div id="kbtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}

export function Pond() {
  const [s, act] = useGame('pond');
  const f = pond.fish(s);
  return (
    <>
      <Talk who="koki" id="osay">
        {s.say}
      </Talk>
      <div id="water">
        <div>
          <RawSvg markup={fishPicture(f.colour)} />
          <p>{f.text}</p>
        </div>
      </div>
      <div className="row" id="obtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}

export function Apps() {
  const [s, act] = useGame('apps');
  return (
    <>
      <Talk who="koki" id="asay">
        {s.say}
      </Talk>
      <h3 id="aname">{apps.heading(s)}</h3>
      <div id="asks">
        {apps.permissions(s).map((p, i) => (
          <button key={i} role="switch" aria-checked={p.allowed} onClick={() => act({ type: 'flip', index: i })}>
            {p.what}
            <i>{p.allowed ? 'Allow' : 'Block'}</i>
            {p.reason !== null && <small>{p.reason}</small>}
          </button>
        ))}
      </div>
      <div className="row" id="abtn">
        <Buttons list={s.buttons} onPick={act} />
      </div>
    </>
  );
}
