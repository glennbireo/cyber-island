# Golden tests

These tests record how the original site (`legacy/site/`) behaves, then check that the new Next.js app behaves the same. Each recording is a file in `tests/golden/`, and the same file is used for both sites. That shared file is what "no changes to the game" means in practice.

## Run

    pnpm install
    pnpm golden                 # check the legacy site against the goldens
    pnpm build                  # then, to check the Next.js app:
    pnpm golden:web             # the static export in out/ against the same goldens

`pnpm exec playwright show-report` opens the last report, with side-by-side image diffs.

## What is recorded

| Spec                   | Goldens                                                                  | What it covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `content.spec.ts`      | `content.json`                                                           | Every game's data arrays, taken straight from the legacy scripts. Phase 2 checks `src/content` against it. Legacy only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `games-*.spec.ts`      | `<game>.txt`                                                             | Each of the 16 games played step by step: winning, losing, and the exact win threshold. Each step records the action, the badges and the game card's accessibility tree (every word, label, switch state and disabled button).                                                                                                                                                                                                                                                                                                                                                                      |
| `certificates.spec.ts` | `<k>-no-name.jpg`, `<k>-ari.jpg`, `<k>-ari.pdf`, `<k>-dialog*.{txt,png}` | All four certificates. The date is fixed at 22 December 2026, and the name is "Ari". Also: name rules, the file name, and that the name is never stored.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `shell.spec.ts`        | `*.txt`                                                                  | Routes, scrolling to games, badge counts, clearing badges, half-played games surviving, the 2.6 s certificate, Cyber Hero, and the text of every page.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `visual.spec.ts`       | 192 PNGs                                                                 | Every section at 360, 768 and 1280 px, in light and dark, with reduced motion. Also checks that the `data-theme` override wins over the system theme.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `smoke.spec.ts`        | none                                                                     | A port of `legacy/tests/smoke.py`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `checks.spec.ts`       | `tab-order-*.txt`, `motion-*.txt`, `sound.txt`, `game-top.txt`           | Added in Phase 4. An axe scan of every route in light and dark (must find nothing); the keyboard tab order; which animations run with and without reduced motion; the three sound tones (wave, pitch, timing, volume), and silence until sound is turned on; the room above each game after a game link; the 250 ms certificate debounce; and privacy: the child's name is never stored, put in a URL or sent, and the new app loads nothing from other sites.                                                                                                                                      |
| `adventure.spec.ts`    | none                                                                     | The 3D adventure at `/adventure` (`docs/ADVENTURE_PLAN.md`). New app only. Checks the first visit stays under 600 KB gzipped and loads nothing from other sites. Covers one tap to the first challenge, keyboard use, any island first, all 16 challenges in order, winning and moving on, certificates, Cyber Hero, "Start again", leaving Bug squad, the guides' voices (spoken, heard again, and none fetched with sound off or the data saver on), reduced motion, "Skip", playing offline, devices without WebGL 2, 360px, and an axe scan in light and dark. Not goldens: it records nothing. |

## How the recordings stay the same every run

- **Randomness:** `Math.random` is replaced with the constant `0.999999`. That makes the legacy `mix()` shuffle return arrays in their original order, and every random pick choose the last option. The result doesn't depend on when or how often random is called. The new app only has to use the same shuffle and pick formulas, with `Math.random`.
- **Fonts:** the Google Fonts files are saved in `tests/fixtures/fonts/` and replayed, so the tests work offline. The new app should self-host these same `.woff2` files. To record them again, which needs internet, run `pnpm golden:fonts`.
- **Time:** certificates use a fixed date. Bug squad uses Playwright's fake clock and steps through the spawns one at a time.
- **Tall sections:** before each section screenshot, the viewport grows to fit the whole section. Chromium doesn't paint below the viewport.

## Rules for the new app (Phase 3)

The specs find things by these ids and roles. Keep them, or change the specs and record why:

- Shell: `#home`, `#map`, `#promise`, `#award`, `#count`, `#certs [data-c]`, `.links a` (with `done` class), `#adults`, `#cd`, `#ct`, `#nm`, `#ci`, `#cp`, `#cs`, `#cx`, the "Clear all badges" button, and the header links "Cyber Islands home", "Tuk", "Koki", "Lulu" and "Grown-ups".
- Islands: section ids (`#top`, game ids, `#certificate`, `#rules`), `.game` cards, `header` with `#got` and `#snd`, `#certbtn`, and each game's ids (`#csay`, `#cbtn`, `#sw`, `#parts`, `#vbtn`, `#ad`, `#sbtn`, `#checks`, `#fbtn`, `#snap [data-k]`, `#kbtn`, `#obtn`, `#asks`, `#abtn`, `#tbtn`, `#town`, `#rsay`, `#rnew`, `#acts`, `#bbtn`, `#screen`, `#sreset`, `#nbtn`, `#pbtn`).
- Old hash links (`#tuk-vault`) must keep working, because the tests open games through them.
- Only `tests/e2e/support/fixtures.ts` (`Target`) knows how the two sites differ. Update it there, not in the specs.

## Recording again

Only re-record if the legacy site really changes, which the design freeze rules out:

    pnpm golden:record

A new spec records its missing goldens from the legacy site, without touching the others:

    pnpm golden tests/e2e/<spec>.spec.ts --update-snapshots=missing

Never re-record while testing the new app (`pnpm golden:web`), or the goldens stop meaning anything.
