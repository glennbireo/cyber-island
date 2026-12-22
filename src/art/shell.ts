// The island drawings on the home map, copied from legacy/site/index.html (palm() and draw()).
// Trusted SVG markup: the only values put in are the island's own colours and drawing id.

const palm = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0q-6-50 14-92" stroke="#a8683a" stroke-width="13" fill="none"/><path d="M14-92q-40-32-70 10 36-14 70-10zM14-92q34-38 70 2-36-8-70-2zM14-92q-8-38-44-40 22 16 44 40zM14-92q20 28 8 60-20-26-8-60z" fill="#1fae6b"/></g>`;

/** The inside of an island's map picture (viewBox 0 0 390 290): sand, hill, palms and its character. */
export const islandScene = (colours: [string, string], symbol: string) =>
  `<ellipse cx="195" cy="248" rx="188" ry="38" fill="#fff" opacity=".35"/><path d="M22 240q30-52 96-52 40-32 92-24 60-6 90 28 56 6 70 48-70 34-174 34T22 240z" fill="#ffe08a"/><path d="M22 240q80 26 174 24t174-24q-70 34-174 34T22 240z" fill="#e8b95a"/><path d="M76 206q36-62 118-62t122 62q-120 28-240 0z" fill="${colours[0]}"/><path d="M76 206q120 28 240 0-6-12-14-22-110 24-216 0-6 10-10 22z" fill="${colours[1]}"/>${palm(74, 216, 1)}${palm(322, 218, 0.85)}<g class="bobs"><use href="#${symbol}" x="112" y="14" width="172" height="172"/></g>`;
