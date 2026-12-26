# Cyber Islands: project notes

Cyber safety website for children of about 6 to 11. Plain HTML, CSS and JavaScript. No framework, build step, backend or accounts.

## Adventure in progress

A voice-guided 3D adventure is being built on top of the Next.js app. Follow `docs/ADVENTURE_PLAN.md` stage by stage.

- It is a web application, not a mobile app. It opens in the browser from a link, on phones first, then tablets and PCs. Nothing to install and no app store.
- Work on the `adventure` branch. Its test address is `/adventure`. Add `?stats` to see the frame rate and draw calls on a real phone.
- The current site stays as the **simple version**, still under the design freeze below and its golden tests. The adventure has its own tests in `tests/e2e/adventure.spec.ts`. They aren't goldens.
- Reuse the games' rules (`src/core`) and words (`src/content`). Don't rewrite them. New spoken lines go in the script (Stage 2), and the owner approves every one before it is voiced.
- All three islands and 16 challenges are playable. "Where things stand" in the plan's section 5 lists what's left.
- The guides' new lines are in `src/content/script/en.ts`. The owner approved them all on 27 December 2026. A new or changed line needs approval before it is voiced.
- Voices: one MP3 a sentence in `public/voice/en`, made by `npm run make` in `scripts/voices` (its own npm project). Changing any game or guide words needs new voice files, or a unit test fails. Captions stay on, because a voice may be missing or off.
- How it fits together: `src/adventure/Adventure.tsx` is the only part that knows the world, the journey and the games. `src/core/journey.ts` works out the next challenge from the badges. `src/adventure/world` (Three.js) knows nothing about game rules. Each island is described in `src/adventure/islands`, and each guide in `src/adventure/guides`.
- The game cards are the simple version's own components, so a change to one shows in both versions and must pass the goldens.
- `public/sw.js` saves the adventure for offline use. It works only on `/adventure` and only in a production build.
- Never record or send a child's voice. Guides speak, and children tap.
- Download budget: under 600 KB on the first visit (tested; 481 KB now). Build everything from shapes in code. No model files, textures or shadows.
- The 3D picture is hidden from screen readers. Everything a child can do is a real page button or card.
- Reduced motion: no camera glides, no idle movement, and no drawing once the scene is still.

## Rebuild (done, live on Cloudflare)

The site was rebuilt as a Next.js web app, with no changes to the games. `docs/REBUILD_PLAN.md` has the phases; Phase 5 (the new domain) and Phase 6 (docs) are still open. Decisions are in `docs/adr/0001-rebuild.md`.

- `main` holds the app. The tag `legacy-html` holds the original site.
- Design freeze for the simple version: no game, text or design changes. Put ideas in `docs/IDEAS.md`.
- The legacy site in `legacy/` is the reference. Don't edit it.
- The rebuild drops the claude.ai artifact (`window.claude`) download path and moves to a new domain with no badge migration.
- Golden tests (`pnpm golden`, see `tests/README.md`) record the legacy behaviour. The new app must pass them unchanged (`pnpm build && pnpm golden:web`). Never re-record them against the new app.
- The new app is in `src/` and runs with `pnpm dev`. How it fits together is in the plan's Phase 3 status.
- The rest of this file describes the legacy site. It gets rewritten in the plan's Phase 6.

## Files

- `legacy/site/index.html`: the shell. Island map, promise, certificates, grown-ups page, certificate dialog and PDF code.
- `legacy/site/tuk.html`: Tuk the turtle, safe gaming (6 games: chat, names, vault, trick, switches, secret)
- `legacy/site/koki.html`: Koki the cockatoo, fakes, scams and bullying (5: fake, photo, kind, pond, apps)
- `legacy/site/lulu.html`: Lulu the cuscus, smart habits (5: trail, rumour, circles, balance, bugs)
- `legacy/tests/smoke.py`: Playwright check of links, badges and a certificate PDF.

## How it fits together

- The shell loads each island page in an iframe. Routes are hashes: `#home`, `#tuk`, `#tuk-vault` (island-game), `#grown-ups`.
- Shell to island: `postMessage({go: gameId})` scrolls to a game.
- Island to shell: `{cyber: islandId, won: [gameIds]}` reports badges; `{cyber: islandId, cert: 1}` asks for the certificate dialog.
- In each island page, `G` lists the game ids, `win(id)` awards a badge and `show()` redraws and reports badges.
- In the shell, `I` lists the islands and games. It drives the map, badge counts, certificates and the grown-ups list.
- Badges are in localStorage: `tuk-shields`, `koki-feathers`, `lulu-leaves`. Keep these keys and the game ids, or children lose their badges.
- Character drawings are SVG `<symbol>`s. Each one is in its island page AND copied into `index.html`; change both.

## Adding a game

1. Add its `<section class="band" id="...">` and script to an island page, a link in that page's nav, and its id to `G`.
2. Add the id, title and skill to that island in `I` in `index.html`.
3. Update numbers written as text: "16 games" in `index.html` (page text, search description, `$('count')` text and `L.all`), and "five/six games" on the island page.

## Certificates

- `paint()` draws an A4 landscape certificate on a canvas, then wraps the JPEG in a one-page PDF by hand. No library.
- `L` holds each certificate's colour and wording.
- On an ordinary website, `window.claude` is missing, so the PDF downloads through a normal link. Inside a claude.ai artifact it uses the `downloads` capability. Keep both paths if the artifact stays in use.

## Rules to keep

- Never save or send a child's name. It is used only to draw the certificate.
- No accounts, ads, chat, analytics or tracking. If any are added, update the privacy text on the grown-ups page and get advice on children's privacy law first.
- Wrong answers explain and let the child try again. Never shame.
- "The secret friend" covers grooming. Keep it gentle, and keep "it's never your fault" and "tell a grown-up".
- Simple words and short sentences. British spelling.
- Don't use Minecraft, Roblox or other brands' characters, logos or artwork.
- Works at 360px wide, by keyboard, in light and dark themes, and with reduced motion.

## Known gaps

- Fonts load from Google Fonts, so visitors' browsers contact Google. Self-host them for privacy and offline use.
- The Papua New Guinea helpline (1-Tok Kaunselin Helpim Lain, 7150 8000) came from published sources. Call to confirm it before launch.
- Not built: read-aloud, two age levels, Tok Pisin version.
