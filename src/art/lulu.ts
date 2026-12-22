// Lulu's game pictures, copied verbatim from the legacy page.
// Trusted, constant SVG markup. Checked by tests/unit/content.test.ts.

/** Footprint trail: one footprint. Replace COL with the colour. */
export const FOOTPRINT =
  '<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="38" rx="14" ry="17" fill="COL"/><circle cx="13" cy="20" r="6" fill="COL"/><circle cx="25" cy="12" r="6" fill="COL"/><circle cx="38" cy="12" r="6" fill="COL"/><circle cx="49" cy="21" r="6" fill="COL"/></svg>';

/** Bug squad: the two helper icons (a lock and an update) */
export const HELPERS: string[] = [
  '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M24 38V26a16 16 0 0 1 32 0v12" fill="none" stroke="#fff" stroke-width="8"/><rect x="14" y="36" width="52" height="36" rx="9" fill="#ffd23f"/><path d="M40 48v12" stroke="#1f1a4d" stroke-width="8" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M16 40a24 24 0 0 1 42-16M64 40a24 24 0 0 1-42 16" fill="none" stroke="#8ff0b4" stroke-width="9" stroke-linecap="round"/><path d="M64 8v24H40zM16 72V48h24z" fill="#8ff0b4"/></svg>',
];

// Drawings built by functions in the legacy page, copied from its templates.

/** Rumour stopper: person i, who has not heard (0), believes the rumour (1) or knows the facts (2) (legacy person()). */
export const person = (i: number, s: number) => {
  const sk = ['#8a5230', '#b9743f', '#d99a66', '#6f4024'][(i * 7) % 4],
    hr = ['#1f1a4d', '#3a1f14', '#5b2f18'][i % 3],
    sh = ['#4f7bff', '#8f7bff', '#36a8c0', '#e5566e'][(i * 3) % 4];
  return `<svg viewBox="0 0 80 80" aria-hidden="true">${(i * 3) % 5 < 2 ? `<path d="M16 34q0-28 24-28t24 28v28H16z" fill="${hr}"/>` : ''}<path d="M12 80q0-26 28-26t28 26z" fill="${sh}"/><circle cx="40" cy="36" r="22" fill="${sk}"/><path d="M18 34q0-26 22-26t22 26q-22-14-44 0z" fill="${hr}"/><circle cx="32" cy="37" r="3"/><circle cx="48" cy="37" r="3"/>${s === 1 ? '<ellipse cx="40" cy="48" rx="6" ry="6" fill="#1f1a4d"/>' : '<path d="M32 46q8 7 16 0" fill="none" stroke="#1f1a4d" stroke-width="3.500" stroke-linecap="round"/>'}${s === 2 ? '<circle cx="64" cy="16" r="14" fill="#14744c"/><path d="M57 16l5 6 9-11" fill="none" stroke="#fff" stroke-width="4"/>' : ''}</svg>`;
};

/** Bug squad: the three bug colours */
export const BUG_COLOURS = ['#ff5b45', '#b06bff', '#36d1c0'];

/** Bug squad: a bug in a colour (legacy bug()). */
export const bug = (c: string) =>
  `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M20 30L6 20M18 44H3M22 58L8 70M60 30l14-10M62 44h15M58 58l14 12M32 18L24 5M48 18l8-13" stroke="#fff" stroke-width="5" stroke-linecap="round"/><ellipse cx="40" cy="46" rx="24" ry="28" fill="${c}"/><path d="M40 34v40" stroke="#1f1a4d" stroke-width="4"/><path d="M17 36q23-34 46 0-23 10-46 0z" fill="#1f1a4d"/><circle cx="31" cy="28" r="6" fill="#fff"/><circle cx="49" cy="28" r="6" fill="#fff"/><circle cx="32" cy="29" r="3"/><circle cx="48" cy="29" r="3"/><circle cx="29" cy="54" r="5" fill="#1f1a4d"/><circle cx="51" cy="54" r="5" fill="#1f1a4d"/></svg>`;
