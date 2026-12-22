// Character and badge drawings, defined once. In the legacy site each was copied into its
// island page and index.html; those copies were identical. Trusted, constant SVG markup.

export interface Drawing {
  viewBox: string;
  /** Inner SVG markup */
  body: string;
}

export const SYMBOLS = {
  /** from index, lulu */
  lulu: {
    viewBox: '0 0 120 120',
    body: '<circle cx="24" cy="28" r="16" fill="#c96a24"/><circle cx="96" cy="28" r="16" fill="#c96a24"/><circle cx="25" cy="30" r="8" fill="#ffb9a8"/><circle cx="95" cy="30" r="8" fill="#ffb9a8"/><path d="M60 14c34 0 50 24 50 52s-20 48-50 48-50-20-50-48 16-52 50-52z" fill="#f0964a"/><path d="M12 78c4 24 22 36 48 36s44-12 48-36q-48 24-96 0z" fill="#d97a2e"/><path d="M60 14q-8 24 0 44 8-20 0-44z" fill="#c96a24"/><ellipse cx="60" cy="88" rx="28" ry="21" fill="#fff1d9"/><circle cx="36" cy="60" r="18" fill="#fff"/><circle cx="84" cy="60" r="18" fill="#fff"/><circle cx="38" cy="61" r="12" fill="#1f1a4d"/><circle cx="82" cy="61" r="12" fill="#1f1a4d"/><circle cx="42" cy="56" r="4" fill="#fff"/><circle cx="86" cy="56" r="4" fill="#fff"/><path d="M51 78q9-6 18 0-3 9-9 9t-9-9z" fill="#e5566e"/><path d="M48 94q6 6 12-1 6 7 12 1" fill="none" stroke="#1f1a4d" stroke-width="4" stroke-linecap="round"/>',
  },
  /** from index, tuk */
  tuk: {
    viewBox: '0 0 120 120',
    body: '<path d="M60 8c36 0 48 24 48 52S88 114 60 114 12 88 12 60 24 8 60 8z" fill="#5ed17a"/><path d="M14 74q46 26 92 0c-5 25-23 40-46 40S19 99 14 74z" fill="#35a857"/><path d="M30 26q10-11 26-11" fill="none" stroke="#c9f7cf" stroke-width="6" stroke-linecap="round"/><circle cx="40" cy="54" r="16" fill="#fff"/><circle cx="80" cy="54" r="16" fill="#fff"/><circle cx="43" cy="56" r="9" fill="#0d2340"/><circle cx="77" cy="56" r="9" fill="#0d2340"/><circle cx="46" cy="52" r="3" fill="#fff"/><circle cx="80" cy="52" r="3" fill="#fff"/><path d="M42 84q18 15 36 0" fill="none" stroke="#0d2340" stroke-width="5" stroke-linecap="round"/><ellipse cx="25" cy="76" rx="7" ry="5" fill="#ff9a8a"/><ellipse cx="95" cy="76" rx="7" ry="5" fill="#ff9a8a"/>',
  },
  /** from index, koki */
  koki: {
    viewBox: '0 0 120 120',
    body: '<path d="M58 40Q34 20 38 2q14 6 20 20Q62 4 80 0q2 16-6 26 14-8 26-2-8 16-30 20z" fill="#ffd23f"/><path d="M58 40Q50 20 38 2q14 6 20 20z" fill="#f0a800"/><path d="M60 28c32 0 46 22 46 46s-18 42-46 42-46-18-46-42 14-46 46-46z" fill="#fff"/><path d="M14 78c2 22 20 38 46 38s44-16 46-38q-46 28-92 0z" fill="#d9d3ee"/><circle cx="36" cy="66" r="13" fill="#bfe8ff"/><circle cx="84" cy="66" r="13" fill="#bfe8ff"/><circle cx="38" cy="67" r="8" fill="#241046"/><circle cx="82" cy="67" r="8" fill="#241046"/><circle cx="41" cy="64" r="3" fill="#fff"/><circle cx="85" cy="64" r="3" fill="#fff"/><path d="M44 74q16-12 32 0 0 18-16 30-16-12-16-30z" fill="#4a3f63"/><path d="M50 74q8-6 16-4" fill="none" stroke="#8d80ad" stroke-width="4" stroke-linecap="round"/>',
  },
  /** from tuk */
  shield: {
    viewBox: '0 0 40 44',
    body: '<path d="M20 3l16 6v13c0 10-7 16-16 20C11 38 4 32 4 22V9z" stroke="#0d2340" stroke-width="2.500" stroke-linejoin="round"/>',
  },
  /** from koki */
  feather: {
    viewBox: '0 0 40 44',
    body: '<path d="M32 3C12 6 4 18 8 36l-3 6M8 36c18 2 28-12 24-33" stroke="#241046" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>',
  },
  /** from lulu */
  leaf: {
    viewBox: '0 0 40 44',
    body: '<path d="M20 3c18 12 18 26 0 34C2 29 2 15 20 3zM20 14v28" stroke="#1f1a4d" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>',
  },
} satisfies Record<string, Drawing>;

export type SymbolId = keyof typeof SYMBOLS;

/** A whole SVG document for a symbol, for example to draw it on the certificate canvas */
export const svgDocument = (id: SymbolId, size: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${SYMBOLS[id].viewBox}">${SYMBOLS[id].body}</svg>`;
