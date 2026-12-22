# Cyber Islands

A cyber safety website for children of about 6 to 11. It has 16 mini-games on three islands, badges, and PDF certificates.

## Run it on your computer

From this folder:

    python3 -m http.server 8000 --directory site

(On Windows, use `py` instead of `python3`.) Then open http://localhost:8000. Use a local server like this instead of double-clicking `index.html`, because badges may not carry between pages otherwise.

## Work on it with Claude Code

Open a terminal in this folder and run `claude`. It reads `CLAUDE.md` for how the site works.

## Put it online

The site is plain HTML with no build step. Upload everything inside `site/` to any static web host.

## Test it (optional)

    pip install playwright
    playwright install chromium
    python3 tests/smoke.py
