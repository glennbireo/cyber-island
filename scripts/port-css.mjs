// One-off: copies the CSS from each legacy page into src/styles/, scoped so the shell and
// the three islands can share one page. Run once in Phase 3; the output is then edited by
// hand (see the notes at the top of each file). Kept for the record.
//
//   node scripts/port-css.mjs
//
// Island rules get a `:where([data-island=x])` prefix. :where() adds no specificity, so
// every rule keeps the exact weight it had in its own page. :root and body rules move to
// the island wrapper, html rules to `:root:has([data-island=x])`, and keyframes get the
// island's name in front so they can't clash.
import fs from 'node:fs';

const read = (f) => fs.readFileSync(new URL(`../legacy/site/${f}`, import.meta.url), 'utf8');
const styles = (html) => [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1].trim()).join('\n');

/** Splits minified CSS into top-level blocks: { head, body } where body is a string. */
function blocks(css) {
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const head = css.slice(i, open).trim();
    let depth = 1,
      j = open + 1;
    while (depth && j < css.length) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    out.push({ head, body: css.slice(open + 1, j - 1) });
    i = j;
  }
  return out;
}

const splitSelectors = (head) => {
  const parts = [];
  let depth = 0,
    cur = '';
  for (const ch of head) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && !depth) {
      parts.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  parts.push(cur.trim());
  return parts;
};

function port(css, island, opts = {}) {
  const scope = `:where([data-island=${island}])`;
  const names = new Map();
  for (const b of blocks(css))
    if (b.head.startsWith('@keyframes')) names.set(b.head.split(/\s+/)[1], `${island}-${b.head.split(/\s+/)[1]}`);
  const decls = (body) => {
    let d = body.replace(/animation:([\w-]+)/g, (m, n) => (names.has(n) ? `animation:${names.get(n)}` : m));
    if (opts.font) d = d.replace(/\bNunito,/g, `${opts.font},`);
    return d;
  };
  const rules = (list) =>
    list
      .map(({ head, body }) => {
        if (head.startsWith('@media')) return `${head}{${rules(blocks(body))}}`;
        if (head.startsWith('@keyframes')) return `@keyframes ${names.get(head.split(/\s+/)[1])}{${body}}`;
        const sels = splitSelectors(head)
          .filter((s) => !/^:root\[data-theme/.test(s) && s !== '*')
          .map((s) => {
            if (s === ':root' || s === 'body') return scope;
            if (s === 'html') return `:root:has([data-island=${island}])`;
            return `${scope} ${s}`;
          });
        if (!sels.length) return '';
        return `${sels.join(',')}{${decls(body)}}`;
      })
      .filter(Boolean)
      .join('\n');
  return rules(blocks(css));
}

for (const [island, opts] of [
  ['tuk', { font: '"Nunito Tuk"' }],
  ['koki', {}],
  ['lulu', {}],
]) {
  const out = port(styles(read(`${island}.html`)), island, opts);
  fs.writeFileSync(new URL(`../src/styles/${island}.css`, import.meta.url), out + '\n');
}

// The shell keeps its global rules; only the page-level layout is limited to the home and
// grown-ups views (an island page scrolls with the window instead).
fs.writeFileSync(new URL('../src/styles/shell.css', import.meta.url), styles(read('index.html')) + '\n');
console.log('Wrote src/styles/{shell,tuk,koki,lulu}.css');
