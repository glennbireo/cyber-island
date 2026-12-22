# Cyber Islands

A cyber safety website for children of about 6 to 11. It has 16 mini-games on three islands, badges, and PDF certificates.

**Rebuild in progress:** the site is being rebuilt as a Next.js web app, with no changes to the games. See [docs/REBUILD_PLAN.md](docs/REBUILD_PLAN.md). Until the rebuild is done, the working site is the original in `legacy/site/`.

## Run the original site on your computer

From this folder:

    npm run legacy

Then open http://127.0.0.1:4300. (With Python instead: `python3 -m http.server 8000 --directory legacy/site`, then open http://localhost:8000. On Windows, use `py` instead of `python3`.) Use a local server like this instead of double-clicking `index.html`, because badges may not carry between pages otherwise.

## Work on the new app

The new app plays exactly like the original. It still needs a last manual check before launch (see the plan). To play it while you work:

    pnpm install
    pnpm dev

Then open http://localhost:3000.

- `pnpm check` runs lint, typecheck and the unit tests.
- `pnpm build` makes the static site in `out/`.
- `pnpm preview` serves `out/` at http://127.0.0.1:4174.

## Work on it with Claude Code

Open a terminal in this folder and run `claude`. It reads `CLAUDE.md` for how the site works.

## Put the original site online

The original site is plain HTML with no build step. Upload everything inside `legacy/site/` to any static web host.

## Test it

The golden tests need Node 22 or later and pnpm:

    pnpm install
    pnpm exec playwright install chromium
    pnpm golden

They play all 16 games, make every certificate and take screenshots, then compare everything with the recordings in `tests/golden/`. See [tests/README.md](tests/README.md).

The original Python smoke test still works too: `pip install playwright`, `playwright install chromium`, then `python3 legacy/tests/smoke.py`.
