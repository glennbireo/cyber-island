// Koki's game pictures, copied verbatim from the legacy page (built there by pic() and dol()).
// Trusted, constant SVG markup. Checked by tests/unit/content.test.ts.

/** Real or fake?: one picture per post, in the order of FAKE in src/content/koki.ts */
export const FAKE_PICTURES: string[] = [
  '<svg viewBox="0 0 400 170" aria-hidden="true"><path d="M0 0h400v170H0z" fill="#c8f0a8"/><path d="M0 130h400v40H0z" fill="#6fbf4a"/><path d="M130 88v52M162 95v45M190 95v45M218 95v45M246 88v52" stroke="#7a3fc0" stroke-width="20"/><ellipse cx="190" cy="78" rx="74" ry="42" fill="#9a5be0"/><circle cx="278" cy="62" r="32" fill="#9a5be0"/><ellipse cx="256" cy="62" rx="18" ry="26" fill="#7a3fc0"/><path d="M302 70q22 20 8 52" fill="none" stroke="#9a5be0" stroke-width="15" stroke-linecap="round"/><circle cx="288" cy="54" r="5" fill="#fff"/></svg>',
  '<svg viewBox="0 0 400 170" aria-hidden="true"><path d="M0 0h400v170H0z" fill="#ffe6a3"/><path d="M0 0h400v54q-100 24-200 0T0 60z" fill="#35b8dc"/><g transform="translate(90 110)"><path d="M-26-8l-12-10M26-8l12-10M-24 12l-10 10M24 12l10 10" stroke="#3f9b58" stroke-width="10" stroke-linecap="round"/><circle cy="-24" r="10" fill="#5ec77a"/><ellipse rx="28" ry="24" fill="#8a5a2c"/><path d="M-14 0h28M0-16v32" stroke="#c08a4e" stroke-width="4"/></g><g transform="translate(190 128)"><path d="M-26-8l-12-10M26-8l12-10M-24 12l-10 10M24 12l10 10" stroke="#3f9b58" stroke-width="10" stroke-linecap="round"/><circle cy="-24" r="10" fill="#5ec77a"/><ellipse rx="28" ry="24" fill="#8a5a2c"/><path d="M-14 0h28M0-16v32" stroke="#c08a4e" stroke-width="4"/></g><g transform="translate(290 104)"><path d="M-26-8l-12-10M26-8l12-10M-24 12l-10 10M24 12l10 10" stroke="#3f9b58" stroke-width="10" stroke-linecap="round"/><circle cy="-24" r="10" fill="#5ec77a"/><ellipse rx="28" ry="24" fill="#8a5a2c"/><path d="M-14 0h28M0-16v32" stroke="#c08a4e" stroke-width="4"/></g></svg>',
  '<svg viewBox="0 0 400 170" aria-hidden="true"><path d="M0 0h400v170H0z" fill="#d6ccff"/><rect x="60" y="45" width="280" height="80" rx="40" fill="#fff"/><path d="M92 65l32 20-32 20z" fill="#ff4f8b"/><path d="M150 75v20M170 60v50M190 70v30M210 52v66M230 66v38M250 74v22M270 58v54M290 76v18" stroke="#241046" stroke-width="8" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 400 170" aria-hidden="true"><path d="M0 0h400v170H0z" fill="#ffb8cf"/><path d="M110 170q0-60 60-60t60 60z" fill="#2f5bea"/><circle cx="170" cy="76" r="42" fill="#b9743f"/><path d="M128 74a42 42 0 0 1 84 0" fill="none" stroke="#241046" stroke-width="12"/><rect x="118" y="66" width="18" height="32" rx="8" fill="#ff4f8b"/><rect x="204" y="66" width="18" height="32" rx="8" fill="#ff4f8b"/><circle cx="156" cy="76" r="5"/><circle cx="184" cy="76" r="5"/><path d="M160 98q14 8 26-4" stroke="#241046" stroke-width="5" fill="none"/><path d="M262 60h90v70h-90z" fill="#ffd23f"/><path d="M262 60h90M307 60v70" stroke="#ff4f8b" stroke-width="12"/></svg>',
  '<svg viewBox="0 0 400 170" aria-hidden="true"><path d="M0 0h400v170H0z" fill="#a8e4ff"/><path d="M250 30h110l-18 60H250z" fill="#fff"/><path d="M232 66h160l-24 40H244z" fill="#ff4f8b"/><path d="M0 100q50-14 100 0t100 0 100 0 100 0v70H0z" fill="#1c7fc4"/><path d="M40 104q30-46 78-10l16-8-4 20q-40-4-56 14l-6 10-4-14q-12-6-24-12z" fill="#4a6fa8"/><path d="M140 124q30-46 78-10l16-8-4 20q-40-4-56 14l-6 10-4-14q-12-6-24-12z" fill="#4a6fa8"/></svg>',
];

// Drawings built by functions in the legacy page, copied from its templates.

/** Photo detective: the safe things in the photo, with their hotspot boxes [x, y, width, height] */
export const PHOTO_SAFE_SPOTS: { key: string; label: string; box: [number, number, number, number] }[] = [
  { key: 'dog', label: 'Dog', box: [528, 358, 100, 80] },
  { key: 'sun', label: 'Sun', box: [516, 20, 90, 92] },
];

/** Photo detective: a tappable hotspot, covered with a star sticker once found (legacy hit()). */
export const photoHit = (key: string, label: string, [x, y, w, h]: [number, number, number, number], found: boolean) =>
  `<g data-k="${key}" role="button" tabindex="0" aria-label="${label}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>${found ? `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.max(w, h) / 2}" fill="#ff4f8b"/><path transform="translate(${x + w / 2} ${y + h / 2}) scale(${Math.max(w, h) / 90})" d="M0-32l9 20 22 3-16 16 4 22-19-11-19 11 4-22-16-16 22-3z" fill="#ffd23f"/>` : ''}</g>`;

/** Kindness crew: Mia's face for a mood from 0 (very sad) to 4 (happy) (legacy face()). */
export const miaFace = (m: number) =>
  `<svg viewBox="0 0 120 130" role="img" aria-label="Mia looks ${['very sad', 'sad', 'a bit better', 'better', 'happy'][m]}"><path d="M14 66q-6-60 46-60t46 60l6 44H8z" fill="#3a1f14"/><circle cx="60" cy="64" r="40" fill="#b9743f"/><path d="M20 58q6-38 40-38t40 38q-34-20-80 0z" fill="#3a1f14"/><circle cx="46" cy="66" r="5"/><circle cx="74" cy="66" r="5"/><path d="M44 ${m < 2 ? 90 : 84}q16 ${[-16, -9, 2, 10, 18][m]} 32 0" fill="none" stroke="#241046" stroke-width="5" stroke-linecap="round"/>${m < 2 ? '<path d="M44 74q-8 12 0 14 8-2 0-14z" fill="#7fd8ff"/>' : ''}<path d="M24 130q0-24 36-24t36 24z" fill="#ff4f8b"/></svg>`;

/** Phish pond: a fish in one of the four colours (from legacy of()). */
export const fishPicture = (c: string) =>
  `<svg viewBox="0 0 400 220" aria-hidden="true"><path d="M296 110l92-74q-18 74 0 148z" fill="${c}"/><path d="M296 110l92 74q-10-37-9-74z" fill="#0002"/><path d="M150 26q40-30 90 4z" fill="${c}"/><ellipse cx="170" cy="110" rx="160" ry="92" fill="${c}"/><path d="M14 128q30 74 156 74t156-74q-60 50-156 50T14 128z" fill="#0002"/><circle cx="36" cy="88" r="12" fill="#fff"/><circle cx="34" cy="89" r="6" fill="#241046"/></svg>`;
