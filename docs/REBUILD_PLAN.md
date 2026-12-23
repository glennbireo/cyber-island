# Cyber Islands rebuild plan: Next.js web app

**Goal:** rebuild the site as a Next.js web app. The games stay exactly as they are: same content, rules, wording, look, badges and certificates. Only the technology changes.

**Scope:** web only. A React Native app may come later, so the code is organised to allow it (see section 6), but no mobile work is planned now.

**How we prove nothing changed:** before writing new code, record how the current site behaves (Phase 1). The new app must match that record.

---

## 0. What exists today

| Part | Today | Notes for the rebuild |
|---|---|---|
| Shell | `site/index.html` (149 lines) | Map, promise, certificates, grown-ups page, certificate dialog, PDF builder, hash router |
| Islands | `tuk.html` (6 games), `koki.html` (5), `lulu.html` (5) | Each loads in a hidden iframe and talks to the shell with `postMessage` |
| Game data | JS literals inside each page (`M`, `N`, `V`, `T`, `Z`, `F`, `Fk`, `S`, `K`, `O`, `A`, `R`, `C`, …) | Pure data that can be moved out almost unchanged |
| Art | Inline SVG, `<symbol>`s copied into 2 files, SVG built in template strings | Uses `light-dark()` and `<use href>` |
| Styling | Plain CSS, `light-dark()`, `clamp()`, grid `auto-fit`, `data-theme` override | Each island has its own heading font: Chango (Tuk), Luckiest Guy (Koki), Baloo 2 (Lulu), Titan One (shell), with Nunito for body text |
| Sound | Web Audio oscillator beeps (`yay`, `hmm`, `tick`), off by default, one toggle per island | Carries over directly |
| Certificate | Canvas, 2338×1654 JPEG, one-page PDF written by hand, two save paths (normal link or `window.claude` downloads) | Canvas and PDF carry over directly. Only the normal download link is kept; the `window.claude` path is dropped |
| Storage | `localStorage` keys `tuk-shields`, `koki-feathers`, `lulu-leaves` (JSON arrays of game ids) | Keys and ids must not change. The new domain starts with no badges (see Phase 5) |
| Tests | `tests/smoke.py` (Playwright: links, badges, PDF) | Must be ported and extended |

There is no git repository yet. Fix that before anything else (Phase 0).

---

## 1. Target architecture

One Next.js app. The game rules and data live in plain TypeScript folders that don't import React or touch the page, so they can be tested alone and reused by a mobile app later.

```
cyber-islands/
├─ legacy/site/              ← the current HTML site, frozen as the reference
├─ src/
│  ├─ app/                   ← Next.js routes, layouts, pages (React + CSS Modules)
│  ├─ components/            ← shell, island and game components
│  ├─ content/               ← all wording and game data, islands list (today's `I`, `L` and per-game arrays)
│  ├─ core/                  ← pure game logic (reducers), badge store, storage interface, shuffle with injectable RNG
│  ├─ art/                   ← character symbols and scene drawings, defined once
│  ├─ certificate/           ← certificate layout spec, canvas painter, hand-written PDF wrapper
│  └─ styles/                ← global variables (today's :root blocks), fonts
├─ public/fonts/             ← self-hosted font files
├─ tests/
│  ├─ golden/                ← behaviour recorded from the legacy site (Phase 1)
│  ├─ unit/                  ← Vitest, for content, core and certificate
│  └─ e2e/                   ← Playwright, replaces smoke.py
└─ docs/
```

**Rule:** `content/`, `core/` and `certificate/pdf.ts` must not import React, Next.js or anything from the page (`document`, `window`, `localStorage`). An ESLint rule enforces this.

**Tooling:** Next.js (App Router), TypeScript (strict), ESLint, Prettier, Vitest, Playwright. Use the current stable versions when you start, and pin them. No monorepo tooling is needed until a second app exists.

### Decisions

1. **UI:** React components with CSS Modules, keeping today's CSS and class names almost line for line. *(Decided: web only.)*
2. **Output:** `output: 'export'` (static files). This keeps "no backend" and lets you use the same static host. *(Recommended.)*
3. **claude.ai artifact:** not needed. *(Decided.)* Drop the `window.claude` downloads path and the status messages that only it uses. The certificate is saved through the normal download link only. Replace the `claude:search` meta tags with a standard `description` meta tag that uses the same text.
4. **Domain:** the app moves to a new domain, to be set up later. *(Decided.)* Badges live in `localStorage`, which belongs to one domain, so they don't carry over on their own. Phase 5 covers the options.

---

## 2. Behaviours that must not change

Use this as the acceptance checklist. Every item needs a test or a manual check by the end of Phase 5.

Ticked in Phase 4. After each item, in brackets, is the spec that checks it, on both sites against the same goldens (in `tests/e2e/` unless it is a unit test). Real devices and a screen reader are still checked by hand: see the Phase 4 status.

**Badges and storage**
- [x] Same keys (`tuk-shields`, `koki-feathers`, `lulu-leaves`) and the same JSON array format. *(every play-through reads the stored badges; `badges.test.ts`)*
- [x] Unknown ids are filtered out on read, and bad JSON is ignored. *(shell: "unknown ids and broken data are ignored")*
- [x] "Clear all badges" (grown-ups) and "Clear my shields" (Tuk footer only) behave as today. The shell version also resets games that are part-way through. *(shell: the two "Clear" tests)*
- [x] The privacy text stays true: badges are saved only in this browser, and nothing is sent anywhere. *(checks: privacy; grown-ups page text golden)*

**Navigation**
- [x] `#home`, `#tuk`, `#tuk-vault`, `#grown-ups` keep working. (They are still the routes: see the Phase 3 status.) *(shell: routes)*
- [x] Clicking the same game link again scrolls to it again. *(shell)*
- [x] Moving between islands keeps each island's half-played games (today the iframes stay loaded and are only hidden). *(shell)*
- [x] Scrolling to a game leaves room for the sticky header (`scroll-padding-top: 72px`). *(checks: each game lands the same distance below the bar as in legacy, 72 px on Tuk and 0 on Koki and Lulu, and nothing covers it)*

**Certificates**
- [x] The certificate stays locked until its island is complete. The Cyber Hero certificate needs all 16 games. *(shell: home and island goldens with no, some and all badges)*
- [x] Finishing an island's last game opens its certificate dialog after 2.6 s, but only if the child is still on that island. *(shell)*
- [x] Closing an island certificate when all 16 games are won opens Cyber Hero, once per session. *(shell)*
- [x] The preview draws without a name. "Save as PDF" is enabled only once a name is typed. Input waits 250 ms (debounce) before redrawing. *(certificates; checks: debounce, with a paused clock)*
- [x] Name: at most 28 characters, spaces trimmed and collapsed, **never stored or sent**. *(certificates: name rules; checks: privacy)*
- [x] Same layout, colours, text and date format (`en-GB`, e.g. "22 December 2026"), A4 landscape, file name `Cyber Islands certificate - <Tuk|Koki|Lulu|Cyber Hero>.pdf`. *(certificates: JPEGs pixel for pixel, PDFs byte for byte)*
- [x] After saving, the message keeps its exact wording: "Your PDF is in your downloads. Open it to print." (The other status messages belonged to the dropped `window.claude` path.) *(certificates)*

**Games (rules and thresholds)**

| Game | Win rule | Randomness |
|---|---|---|
| Chat patrol | ≥ 6 of 8 | message order shuffled |
| Name fixer | fix all leaks in 3 names | none |
| Vault builder | 4 blocks, none weak | tile order shuffled |
| Trick spotter | find 5 clues (gem picture is a decoy) | none |
| Shield switches | all 6 on | none |
| The secret friend | right choice in all 4 parts, wrong = explain + choose again | option order shuffled |
| Real or fake? | ≥ 4 of 5, needs at least 2 checks before deciding | post order shuffled |
| Photo detective | 5 clues (dog and sun are safe) | none |
| Kindness crew | right choice in 4 parts, Mia's face changes | option order shuffled |
| Phish pond | ≥ 5 of 7 | fish order shuffled |
| App gatekeeper | all permissions right in 3 apps | none |
| Footprint trail | ≥ 6 of 7 | idea order shuffled |
| Rumour stopper | rumour stops with ≤ 6 believers (5×4 grid, 2 facts a turn, spreads to neighbours) | starting person, rumour text, reply text |
| Trust circles | ≥ 5 of 7 | card order shuffled |
| Balance the day | no "hard" tips left | none |
| Bug squad | ≥ 10 bugs, ≤ 2 helpers tapped; slow 1500 ms or fast 850 ms, each lasts ×1.7 | spawn order, cell, colour |

Every rule, threshold and wrong-answer path in the table is played through by `games-tuk`, `games-koki` and `games-lulu` (win, lose, and the exact threshold), and by the unit tests of the reducers.

**Feel and access**
- [x] Every wrong answer explains and lets the child try again. No shaming text is added. *(the play-throughs record every word after each wrong answer)*
- [x] Sound is off by default, with one toggle per island and the same three tones. *(shell: sound toggle; checks: sound, which logs wave, pitch, timing and volume of every note)*
- [x] Every Tuk/Koki/Lulu line, `aria-live` region, `aria-label`, switch role and focus return (Photo detective and App gatekeeper put focus back on the item tapped) works as today. *(accessibility trees in every play-through and page golden; games-koki: focus return)*
- [x] Works at 360 px, by keyboard, in light and dark themes (including the `data-theme` override), and with reduced motion. *(visual: 360/768/1280 in light and dark, and the override; checks: tab order, reduced motion, axe in light and dark)*
- [x] British spelling. Every word is copied, not retyped. *(content: data taken from the legacy scripts; every page's text golden)*

---

## 3. Phases

Each phase ends with a check. Don't start the next phase until that check passes.

### Phase 0: Prepare (small)
1. `git init`, commit the current project as the baseline, and tag it `legacy-html`.
2. Move `site/` to `legacy/site/`. It stays runnable with `python -m http.server`.
3. Write the decisions from section 1 as a short ADR in `docs/adr/0001-rebuild.md`.
4. Agree that the rebuild is frozen: no game, text or design changes until it ships. Keep a list of ideas for afterwards.

**Exit check:** the baseline is tagged, the decisions are written down, and the legacy smoke test still passes.

**Status: done (22 December 2026).** The baseline is on `main`, tagged `legacy-html`. Work continues on the `rebuild` branch. Added `.gitattributes` to keep LF line endings, so golden files match byte for byte. Python isn't installed on the dev machine, so the exit check ran as a one-off Node copy of `smoke.py` (Playwright, same checks), which passed twice. Phase 1 tooling uses Node and TypeScript Playwright.

### Phase 1: Record today's behaviour (medium, the most important phase)
1. **Content snapshot:** a one-off script loads each legacy page in Playwright, captures every game's data arrays (for example by evaluating the page scripts with a seeded `Math.random`) and writes `tests/golden/content.spec.ts/content.json`. This is the source of truth that `src/content` is checked against.
2. **Visual baseline:** screenshots of every section at 360, 768 and 1280 px, in light and dark, with reduced motion on. Store them in `tests/golden/visual.spec.ts/`.
3. **Play-throughs:** for each of the 16 games, a Playwright script with a fixed random seed plays a winning path and a losing path, and records the sequence of character lines, button labels and badge state. Store as JSON.
4. **Certificate:** save the PNG of the canvas and the PDF for each of the four certificates with the name "Ari" and a fixed date.
5. **Shell flows:** auto-open after 2.6 s, Cyber Hero after closing, clear badges, same-link rescroll, hash routes.

**Exit check:** the golden suite runs green against the legacy site twice in a row (no flakiness).

**Status: done (22 December 2026).** 93 tests, green twice in a row (1.2 and 1.5 minutes). Deliberately breaking a text golden and an image golden made both fail, so the checks bite. How it works is in [tests/README.md](../tests/README.md). Notes for later phases:
- Goldens live in `tests/golden/<spec file>/`. Content is in `tests/golden/content.spec.ts/content.json`, and the certificate JPEGs and PDFs are in `tests/golden/certificates.spec.ts/`.
- **For Phase 2:** shuffles and random picks must use the same formulas as legacy (`mix()` Fisher–Yates, and `Math.random()*n|0`) and call `Math.random`. The tests replace it with a constant, so the order matches whenever the algorithm matches. An injectable RNG is fine as long as it defaults to `Math.random`.
- **For Phase 2:** self-host the font files saved in `tests/fixtures/fonts/`. They are the exact files the goldens were drawn with.
- **For Phase 3:** keep the ids and roles listed in tests/README.md, and keep old hash links working. Only `Target` in `tests/e2e/support/fixtures.ts` needs a web version, and it is already sketched.
- Screenshots compare exactly on this machine. Phase 3 may need a small tolerance (for example `maxDiffPixelRatio`) for font hinting. Set it in the config and write down why.

### Phase 2: Project setup and framework-free code (medium)
1. Create the Next.js app (App Router, TypeScript, `output: 'export'`), ESLint (including the import rule from section 1), Prettier, Vitest, and CI (lint, typecheck, unit tests, build).
2. **`src/styles`:** global variables copied from every `:root` block, so `light-dark()` and `data-theme` keep working. Self-host the five fonts with `next/font/local`. This also closes the "Google Fonts" known gap without changing how the site looks.
3. **`src/content`:** move `I`, `L` and every game array over verbatim, typed. Add a test that deep-equals them with `tests/golden/content.spec.ts/content.json`. Derive counts like "16 games" from the data, so the wording stays the same but can't drift.
4. **`src/core`:**
   - `shuffle(arr, rng)` with the same Fisher–Yates as `mix()`, and an injectable RNG for tests.
   - A storage interface (`get/set/remove` by key) with a `localStorage` adapter. The keys live here only.
   - A badge store (`won(island)`, `win(island, game)`, `clear()`, `tally(k)`), with the legacy filtering rules.
   - One reducer per game, written as pure `(state, action) → state` functions that hold the rules, scores and the text each step shows. For example, the rumour spread, the balance tips, the Bug squad schedule (timings as data, with timers left to the components).
   - Unit tests for every reducer that replay the Phase 1 play-throughs and match their text exactly.
5. **`src/art`:** each drawing defined once as a React component (characters, island scenes, heroes, game pictures). The copied `<symbol>`s become one component each, which removes the "change both copies" rule. Keep `light-dark()` in styles exactly as today.
6. **`src/certificate`:**
   - `layout.ts`: every shape, text line, position, font and colour from `paint()` written as data (waves, dashed border, coloured hill, characters, text with fit-to-width, signature lines, rosette and star).
   - `pdf.ts`: the hand-made PDF wrapper moved over unchanged, taking JPEG bytes and returning PDF bytes. Test it byte for byte against the legacy output for the same JPEG.

**Exit check:** all unit tests are green, and content and reducer text match the golden files exactly.

**Status: done (22 December 2026).** 61 unit tests are green. Lint, typecheck and `pnpm build` are clean. CI (`.github/workflows/ci.yml`) runs the same four checks on push and on pull requests. Breaking a content line and the PDF builder on purpose made the tests fail, so they bite. What changed from the plan, and notes for Phase 3:
- **Fonts:** self-hosted with plain `@font-face` rules in `src/styles/fonts.css`, not `next/font/local`. The recorded files are split by `unicode-range`, which `next/font/local` can't express, and the goldens were drawn with exactly these files. `scripts/vendor-fonts.mjs` made them from `tests/fixtures/fonts/`. Tuk's page was served a different build of Nunito, so it is kept as the family `Nunito Tuk`, used only inside `[data-island=tuk]`. Add the OFL licence file before launch (see `public/fonts/README.md`).
- **Art:** the drawings are kept as SVG strings (`src/art`), not React components, so the core and the certificate can use them too. There is still one copy of each, so the "change both copies" rule is gone. Island scenes, heroes and other page-only art move over with their pages in Phase 3.
- **Games:** `src/core/games/<id>.ts` has `start()` and `act(state, action)` for each game. Each state carries `say` (the character's line) and `fx` (sounds to play, and whether the game was just won). Components play the sounds and award the badge. Bug squad gives a `timeline()`. The component sets the timers and sends `spawn`, `expire` and `finish`.
- **Certificate:** `pdf.ts` matches all four golden PDFs byte for byte. `layout.ts` holds the wording, positions and the date format, and `paint.ts` draws them on a canvas in the legacy order. Pixel parity with the golden JPEGs can only be checked in a browser, so it is checked in Phase 3 when the dialog is built.

### Phase 3: Build the web app (large)
Order: shell first, then the islands one by one, then the certificate.

1. **Routes:** `/` (map, promise, certificates), `/tuk`, `/koki`, `/lulu`, `/grown-ups`. Each game is an anchor (`/tuk#vault`). On `/`, a small client script maps legacy hashes (`#tuk-vault` → `/tuk#vault`, `#grown-ups` → `/grown-ups`).
2. **Shared layout:** the header with `aria-current`. Game state lives in a store at layout level (React context or Zustand), so half-played games survive moving between islands, as the hidden iframes do today. The `postMessage` protocol is replaced by direct calls to the badge store.
3. **Shell pages:** port the HTML and CSS sections as components with the same markup and class names. The map, badge links (`done` state) and certificate cards come from `content` and the badge store.
4. **Islands:** one component per island page (hero, nav, bands, certificate band, rules, footer, sound toggle, badge icons in the header). Each island keeps its own heading font. Then **one game at a time**, simplest first:
   Shield switches → Trick spotter → Name fixer → Vault builder → Chat patrol → Phish pond → Trust circles → Footprint trail → Real or fake? → App gatekeeper → The secret friend → Kindness crew → Balance the day → Photo detective → Rumour stopper → Bug squad.
   For each game: wire the reducer to the component, port its CSS, then run its golden play-through and screenshots. Don't move on until it matches.
5. **Focus and live regions:** today's code redraws with `innerHTML` and then puts focus back by hand. In React, use stable keys so elements aren't replaced, and keep the explicit focus return where legacy has it.
6. **Timers:** the Bug squad loop and the 2.6 s certificate delay go in effects that cancel when the component unmounts.
7. **Sound:** a `useSound()` hook with the same oscillator settings. The `AudioContext` is created only on the first toggle (as today).
8. **Certificate dialog:** native `<dialog>`, the same text, a canvas painter that reads `layout.ts`, `pdf.ts` for the bytes, and a normal download link. No `window.claude` code. Name state lives only in component memory.
9. **Metadata:** titles, plus a standard `description` meta tag (same text as today's `claude:search` tags) for each page, through the Next metadata API.
10. **Port `smoke.py`** to TypeScript Playwright against the static export, and add the full golden suite.

**Exit check:** the golden suite (play-throughs, screenshots within a small pixel tolerance, certificate image and PDF) passes against the static export. A manual pass by keyboard, with a screen reader, at 360 px and in dark mode finds no differences.

**Status: built, golden suite green (22 December 2026).**
- **Golden suite:** `pnpm build && pnpm golden:web` passes all 92 golden tests against the static export, five runs in a row. The legacy suite is still green too.
- **No tolerance was needed:** every screenshot matches the legacy one exactly, the certificate JPEGs match pixel for pixel, and the PDFs byte for byte.
- **Still to do for the exit check:** the manual pass by keyboard, with a screen reader, at 360 px and in dark mode.

What changed from the plan above, and why:
- **One page with hash routes, not `/tuk` pages.** The goldens record the links themselves (`#tuk`, `#tuk-vault`, and `#vault` inside an island), so the routes stay exactly as they were. The app draws the home page, the grown-ups page or one island, like the legacy shell showing one iframe. For the web, `Target` in `tests/e2e/support/fixtures.ts` opens islands through the hash.
- **Islands scroll with the window**, as each iframe scrolled on its own. The shell bar sticks to the top. `--bar` (56 px) is added to each island's scroll padding, so a game lands where it did, just below the bar.
- **CSS:** `scripts/port-css.mjs` copied each legacy page's CSS into `src/styles/`, then it was edited by hand (notes at the top of each file).
  - Island rules are scoped with `:where([data-island=…])`, which adds no specificity, so every rule keeps its legacy weight. This is used instead of CSS Modules, so the CSS stays line for line.
  - The shell bar is a `div` (marked `data-bar`), so an island's `<header>` is still the page's first `header`. It is the banner on home and grown-ups. On an island it is a navigation landmark called "Cyber Islands", because the island's header is the banner (changed in Phase 4, see its status).
- **State:** `src/state/app.ts` is a small store outside React. It holds:
  - the badges
  - each island's game states and sound switch, kept while the child visits other islands, as the hidden iframes did
  - the certificate dialog
  - the Bug squad timers, which keep running on another page, as they did in a hidden iframe

  "Clear all badges" also resets every half-played game, as removing the iframes did.
- **Focus:**
  - Buttons keep their element between turns, so focus stays where the child was instead of dropping to the page.
  - The photo hotspots put focus back after each find, as legacy did.
  - Following `#home` focuses the home page's scrolling area, as the browser did in legacy.
- **Links:** shell links change the hash with `pushState` instead of the browser's jump, and links inside an island scroll within it. That keeps each island's place, also with the back and forward buttons.
- **Without JavaScript** the page shows a one-line message. Legacy showed some static text, but none of the games worked.
- **Gotcha for later:** JSX splits text around `{…}`. Chrome then shapes the pieces separately, which moved some glyphs by a pixel. Where legacy had one text node, the components build one string.

### Phase 4: Final checks (medium)
- Go through every checkbox in section 2.
- Run the golden suite in CI. Its screenshots were recorded on Windows, so either run it on a Windows runner or keep CI to text, PDF and play-through checks and run screenshots locally. Never re-record against the new app.
- Run an axe scan on every route, and fix anything new compared with legacy.
- Check performance: export size and Lighthouse scores, compared with legacy.
- Check privacy: no network calls apart from the site's own files. The fonts now load from the site, not Google. No analytics or tracking, as CLAUDE.md requires.
- Test in Chrome, Safari, Firefox and Edge, plus on a real phone and a tablet.

**Status: automated checks done (23 December 2026). The checks by hand are still to do.**
- **Section 2:** every item is ticked, each with the test that checks it. A new spec, `tests/e2e/checks.spec.ts`, covers the gaps: axe, tab order, reduced motion, the three tones, the room above each game, the 250 ms debounce and privacy. Its text goldens were recorded from the legacy site. The full suite is 114 tests, and it passes on both sites.
- **CI:** a new `golden` job runs `pnpm build && pnpm golden:web` on `windows-latest`. GitHub's Windows Server may draw text slightly differently from the Windows 11 machine that recorded the screenshots. If its screenshots fail, look at the diffs in the uploaded report. Never re-record.
- **Axe** (`@axe-core/playwright`, a new dev dependency): legacy has no problems on any route, in light or dark. The new app had one problem on the islands: two banner landmarks, the shell bar and the island's header. In legacy the iframe kept them in separate documents. Fixed: on an island the bar is now a navigation landmark called "Cyber Islands" (see the ADR amendment). Nothing changes on screen, and every golden still passes.
- **Privacy:** the new app loads only its own files: no Google Fonts, analytics or other sites. The child's name never appears in a request, a URL, storage or a cookie. Legacy loads its fonts from Google.
- **Size:** legacy is 114 KB of HTML and loads its fonts from Google. The export is 1.4 MB, which is mostly the 30 self-hosted font files (718 KB) and the JavaScript (656 KB).

  What a visitor downloads, gzipped as a real host serves it:

  | Page | Legacy | New app |
  |---|---|---|
  | Home | 61 KB | 265 KB |
  | Tuk | 85–127 KB | 310 KB |

  About 430 KB of the JavaScript (before compression) is React and Next.js, and about 100 KB is the app.
- **Lighthouse** (mobile, slow 4G, CPU slowed 4×, gzipped, two runs each; scores vary by about 10 between runs):

  | Score | Legacy | New app |
  |---|---|---|
  | Performance | 84–90 | 69–87 |
  | Accessibility | 100 | 100 |
  | Best practices | 96 | 96 |
  | SEO | 90 | 100 |

  - **First paint:** the new app is faster, 1.6–1.9 s against 2.9–3.4 s, because legacy waited for Google Fonts.
  - **Largest paint:** about the same, around 3 s.
  - **Total blocking time:** the new app is slower, 0.3–1.3 s against 0 ms. The app draws the whole page in one script task. On home, most of that time is the browser laying out the page when the home area gets focus.
  - **Optional fix:** prerender the home page into the HTML, so the browser draws it while parsing, as legacy did.
- **Browsers:** the suite ran in Edge, Firefox and WebKit (Playwright's Safari engine) on both sites. No test fails on the new app that passes on legacy.

  Some tests fail on both sites, with the same error:
  - Screenshots and certificate images: each engine draws slightly differently.
  - Tab order in Firefox and WebKit: by default they don't stop on every link.
  - Sound in Playwright's WebKit on Windows, which has no audio.
  - A few Firefox accessibility-tree details.
  - Bug squad's fake-clock test in Firefox.

  Chrome is the main target, and it passes everything.
- **Still to do by hand:**
  - a keyboard and screen reader pass (NVDA or VoiceOver)
  - real Safari on a Mac or iPhone
  - a real phone and a tablet

  These were also part of the Phase 3 exit check.

### Phase 5: Launch on the new domain (small)
1. Set up the new domain and a static host, with HTTPS.
2. Deploy the static export to a preview URL and run the golden suite against it.
3. Deploy to the new domain and run the smoke test against it.
4. No badge migration: there are no existing players or certificates to carry over *(decided)*. Everyone starts fresh on the new domain.
5. Keep the `legacy-html` tag for rollback.
6. Confirm the Papua New Guinea helpline number before launch (already a known gap).

**Exit check:** the new domain passes the smoke test.

**Status: host chosen (23 December 2026).** Cloudflare Workers, built from git, serving `out/` as static files with no Worker script.
- **Config:** `wrangler.jsonc`. Without it, `wrangler deploy` guesses a Next.js server set-up (OpenNext), and the build fails looking for `pages-manifest.json`.
- **Headers:** `public/_headers` adds a content security policy that allows only the site's own files, which also blocks injected beacons, plus no-referrer and long caching for hashed files.
- **Tested:** the full golden suite passes against `wrangler dev` serving `out/` with those headers.
- **Cloudflare settings:**
  - build command `pnpm build`
  - deploy command `npx wrangler deploy`
  - variable `NEXT_TELEMETRY_DISABLED=1`
  - Web Analytics and Workers Logs off

### Phase 6: Docs (small)
- Rewrite `CLAUDE.md` for the new structure: where content lives, how to add a game (content + reducer + component), how to run and test, and how to update the golden tests. Remove the note about keeping the `window.claude` download path, and the "Google Fonts" known gap (fixed in Phase 2).
- Update `README.md`: install, run, test and deploy.
- Delete `legacy/` only once the new site has been live for a while. Keep the git tag.

---

## 4. Main risks

| Risk | Why | What to do |
|---|---|---|
| Small visual drift | CSS rewritten as CSS Modules | Port the CSS nearly verbatim, keep the class names, and use screenshot diffs per game |
| Certificate drift | Canvas code split into layout data + painter | The golden PNG and the byte-for-byte PDF test |
| Badges break after launch | Changed storage keys or game ids would wipe children's progress | Keep the keys and ids only in `core`, with a test that pins them |
| Half-played games reset when switching islands | Route changes unmount pages, unlike hidden iframes | Keep game state at layout level, and cover it in the Phase 1 golden tests |
| Focus and live-region regressions | React re-renders instead of `innerHTML` swaps | Stable keys, explicit focus return, and a screen reader pass in Phase 3 |
| Static export limits | No server redirects or middleware | Handle legacy hash links on the client (Phase 3, step 1) |
| Scope creep | "While we're here…" | The Phase 0 freeze and an ideas list |

---

## 5. Order of work at a glance

1. Phase 0: git, freeze, decisions
2. Phase 1: golden tests on legacy
3. Phase 2: Next.js setup, then content → core → art → certificate
4. Phase 3: pages and games, one at a time against the golden tests
5. Phase 4: final checks
6. Phase 5: launch on the new domain
7. Phase 6: docs, and retire legacy

---

## 6. Later: a mobile app (not planned now)

Nothing here is scheduled. These choices just keep the door open:

- `content/`, `core/` and `certificate/pdf.ts` stay free of React and the page, so a React Native app could reuse them unchanged. At that point, move them into a monorepo (for example pnpm workspaces) as shared packages.
- What a mobile app would still need: React Native views for every game, `react-native-svg` for art (`light-dark()` and `<use>` would need resolving), a native way to play the three tones, and `react-native-skia` to draw the certificate from `layout.ts`.
- App store rules for children's apps (parental gates, privacy reviews) and the CLAUDE.md step to get advice on children's privacy law would apply.
