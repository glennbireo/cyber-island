# Cyber Islands

A cyber safety website for children of about 6 to 11. It has 16 mini-games on three islands, badges, and PDF certificates.

**Rebuild in progress:** the site is being rebuilt as a Next.js web app, with no changes to the games. See [docs/REBUILD_PLAN.md](docs/REBUILD_PLAN.md). Until the rebuild is done, the working site is the original in `legacy/site/`.

## Run the original site on your computer

From this folder:

    python3 -m http.server 8000 --directory legacy/site

(On Windows, use `py` instead of `python3`. Without Python, `npx serve legacy/site` also works.) Then open http://localhost:8000. Use a local server like this instead of double-clicking `index.html`, because badges may not carry between pages otherwise.

## Work on it with Claude Code

Open a terminal in this folder and run `claude`. It reads `CLAUDE.md` for how the site works.

## Put the original site online

The original site is plain HTML with no build step. Upload everything inside `legacy/site/` to any static web host.

## Test the original site (optional)

    pip install playwright
    playwright install chromium
    python3 legacy/tests/smoke.py
