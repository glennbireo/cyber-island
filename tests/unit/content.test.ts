import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { CERTIFICATES, ISLANDS, TOTAL_GAMES, gameIds } from '@/content/islands';
import * as tuk from '@/content/tuk';
import * as koki from '@/content/koki';
import * as lulu from '@/content/lulu';
import { FAKE_PICTURES } from '@/art/koki';
import { FOOTPRINT, HELPERS } from '@/art/lulu';
import { SYMBOLS } from '@/art/symbols';

// Turns src/content back into the legacy arrays and compares them with what Phase 1
// recorded from the legacy pages. Any changed word, order or answer fails here.
const golden = JSON.parse(fs.readFileSync('tests/golden/content.spec.ts/content.json', 'utf8'));
const n = (b: boolean) => (b ? 1 : 0);

describe('content matches the legacy site', () => {
  it('islands, games and certificate wording (index.html I and L)', () => {
    const I = Object.fromEntries(
      ISLANDS.map((i) => [
        i.id,
        {
          n: i.name,
          t: i.title,
          key: i.storageKey,
          sym: i.symbol,
          about: i.about,
          c: i.colours,
          g: Object.fromEntries(i.games.map((g) => [g.id, [g.title, g.skill]])),
        },
      ]),
    );
    expect(I).toEqual(golden.index.I);
    expect(Object.fromEntries(Object.entries(CERTIFICATES).map(([k, v]) => [k, [v.colour, v.did, v.skills]]))).toEqual(golden.index.L);
    expect(TOTAL_GAMES).toBe(16);
  });

  it('game ids match each island page (G)', () => {
    expect(gameIds('tuk')).toEqual(golden.tuk.G);
    expect(gameIds('koki')).toEqual(golden.koki.G);
    expect(gameIds('lulu')).toEqual(golden.lulu.G);
    expect([...tuk.GAMES]).toEqual(golden.tuk.G);
    expect([...koki.GAMES]).toEqual(golden.koki.G);
    expect([...lulu.GAMES]).toEqual(golden.lulu.G);
  });

  it("Tuk's games", () => {
    expect(tuk.CHAT.map((m) => [m.player, m.text, n(m.fine), m.why])).toEqual(golden.tuk.M);
    expect(tuk.NAMES.map((name) => name.map((p) => (p.leak ? [p.word, p.leak, p.swap] : [p.word])))).toEqual(golden.tuk.N);
    expect(tuk.VAULT.map((v) => (v.weak ? [v.word, v.weak] : [v.word]))).toEqual(golden.tuk.V);
    expect(tuk.TRICK.map((t) => (t.picture ? [t.text, 0, 0] : [t.text, t.style, t.clue]))).toEqual(golden.tuk.T);
    expect(tuk.SWITCHES.map((z) => [z.setting, z.off, z.on, z.reply])).toEqual(golden.tuk.Z);
    expect(tuk.SECRET.map((f) => [f.happens, f.nova, f.right, f.wrong, f.rightReply, f.wrongReply])).toEqual(golden.tuk.F);
  });

  it("Koki's games", () => {
    expect(koki.FAKE.map((p) => [p.headline, n(p.real), FAKE_PICTURES[p.picture], p.checks, p.explanation])).toEqual(golden.koki.Fk);
    expect(Object.fromEntries(koki.PHOTO_CLUES.map((c) => [c.key, [c.label, c.explanation, c.box]]))).toEqual(golden.koki.S);
    expect(koki.PHOTO_SAFE).toEqual(golden.koki.safe);
    expect(koki.KINDNESS.flatMap((k) => [k.says.map((s) => [s.who, s.text]), k.options.map((o) => [o.text, n(o.kind), o.reply])])).toEqual(
      golden.koki.K,
    );
    expect(koki.POND.map((o) => [o.text, n(o.scam), o.why])).toEqual(golden.koki.O);
    expect(koki.FISH_COLOURS).toEqual(golden.koki.hues);
    expect(koki.APPS.map((a) => [a.name, a.asks.map((p) => [p.what, n(p.allow), p.why])])).toEqual(golden.koki.A);
  });

  it("Lulu's games", () => {
    expect(lulu.TRAIL.map((t) => [t.post, t.reveals ?? 0, t.why])).toEqual(golden.lulu.T);
    expect(FOOTPRINT).toBe(golden.lulu.foot);
    expect(lulu.RUMOURS).toEqual(golden.lulu.R);
    expect(lulu.FACT_REPLIES).toEqual(golden.lulu.Q);
    expect(lulu.CIRCLE_CARDS.map((c) => [c.thing, c.circle, c.why])).toEqual(golden.lulu.C);
    expect(lulu.CIRCLES).toEqual(golden.lulu.CN);
    expect(lulu.ACTIVITIES.map((a) => [a.name, a.colour])).toEqual(golden.lulu.A);
    expect(lulu.DAY_PARTS).toEqual(golden.lulu.H);
    expect(HELPERS).toEqual(golden.lulu.help);
    expect(lulu.BUG_REPLIES).toEqual(golden.lulu.BF);
  });

  it('character symbols match the legacy pages', () => {
    for (const [id, page] of [
      ['tuk', 'tuk'],
      ['koki', 'koki'],
      ['lulu', 'lulu'],
      ['shield', 'tuk'],
      ['feather', 'koki'],
      ['leaf', 'lulu'],
      ['tuk', 'index'],
      ['koki', 'index'],
      ['lulu', 'index'],
    ] as const) {
      const html = fs.readFileSync(`legacy/site/${page}.html`, 'utf8');
      const s = SYMBOLS[id];
      expect(html, `${id} in ${page}.html`).toContain(`<symbol id="${id}" viewBox="${s.viewBox}">${s.body}</symbol>`);
    }
  });
});
