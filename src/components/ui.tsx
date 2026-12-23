'use client';
// Small pieces shared by the shell and the islands.
import type { ReactNode } from 'react';
import type { Button } from '@/core/game';
import { SYMBOLS } from '@/art/symbols';

const ATTR = /([\w:-]+)="([^"]*)"/g;
const REACT_NAME: Record<string, string> = { class: 'className', 'stroke-width': 'strokeWidth' };

/**
 * Draws one of the trusted SVG strings from src/art (a whole `<svg …>…</svg>`), keeping its
 * attributes on a real <svg> element so the page has the same markup as the legacy one.
 */
export function RawSvg({ markup }: { markup: string }) {
  const m = /^<svg([^>]*)>([\s\S]*)<\/svg>$/.exec(markup);
  if (!m) throw new Error('Not an SVG');
  const attrs = Object.fromEntries([...m[1].matchAll(ATTR)].map(([, k, v]) => [REACT_NAME[k] ?? k, v]));
  return <svg {...attrs} dangerouslySetInnerHTML={{ __html: m[2] }} />;
}

/** The hidden sprite of character and badge drawings, used with <use href="#tuk"/>. */
export function Symbols() {
  const defs = Object.entries(SYMBOLS)
    .map(([id, s]) => `<symbol id="${id}" viewBox="${s.viewBox}">${s.body}</symbol>`)
    .join('');
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute' }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: `<defs>${defs}</defs>` }}
    />
  );
}

/** A character drawing from the sprite */
export const Use = ({ id, viewBox }: { id: string; viewBox?: string }) => (
  <svg viewBox={viewBox} aria-hidden="true">
    <use href={`#${id}`} />
  </svg>
);

/** The character and their line, read out politely by screen readers. */
export const Talk = ({ who, id, children }: { who: string; id: string; children: ReactNode }) => (
  <div className="talk">
    <Use id={who} />
    <p id={id} aria-live="polite">
      {children}
    </p>
  </div>
);

/** The legacy btns(): a set of buttons, the secondary ones with class "two". */
export function Buttons<A>({ list, onPick, disabled }: { list: Button<A>[]; onPick: (a: A) => void; disabled?: boolean }) {
  return list.map((b, i) => (
    <button key={i} className={b.two ? 'two' : ''} disabled={disabled} onClick={() => onPick(b.action)}>
      {b.label}
    </button>
  ));
}

/** A game band: the words on one side, the game card on the other. */
export const Band = ({ id, say, children }: { id: string; say: ReactNode; children: ReactNode }) => (
  <section className="band" id={id}>
    <div className="in">
      <div className="say">{say}</div>
      <div className="game">{children}</div>
    </div>
  </section>
);

/** The "Remember: …" box under a game's introduction */
export const Idea = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="idea">
    <b>{title}</b>
    <p>{children}</p>
  </div>
);
