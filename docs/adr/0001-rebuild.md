# ADR 0001: Rebuild Cyber Islands as a Next.js web app

- **Status:** accepted
- **Date:** 22 December 2026
- **Full plan:** [../REBUILD_PLAN.md](../REBUILD_PLAN.md)

## Context

Cyber Islands is a plain HTML, CSS and JavaScript site: a shell page plus three island pages loaded in iframes, talking through `postMessage`. Game data, art and logic sit inside each page's markup and scripts. Character drawings are copied between files, and the only test is a Playwright smoke test. We want a codebase that is easier to test, change and grow, and that could become a mobile app later.

## Decision

1. **Rebuild as a Next.js web app** (App Router, TypeScript, React components with CSS Modules). The games do not change: same content, rules, wording, look, badges and certificates.
2. **Static export** (`output: 'export'`). No server, no backend, no accounts, as today.
3. **Web only for now.** A React Native app is not planned. Game data (`src/content`), rules (`src/core`) and the PDF wrapper (`src/certificate/pdf.ts`) are kept free of React and the page, enforced by lint, so a mobile app could reuse them later.
4. **No claude.ai artifact support.** The `window.claude` downloads path is dropped. Certificates save through a normal download link only. The `claude:search` meta tags become standard `description` tags with the same text.
5. **New domain**, to be set up later. There are no existing players or certificates, so there is no badge migration. The storage keys (`tuk-shields`, `koki-feathers`, `lulu-leaves`) and game ids still stay the same.
6. **Fonts are self-hosted**, which closes the Google Fonts privacy gap without changing how the site looks.
7. **Parity is proved, not assumed.** Before any new code, we record the legacy site's behaviour (play-throughs, screenshots, certificate output) as golden tests, and the new app must match them.
8. **Design freeze.** No game, text or design changes until the rebuild ships. Ideas go in [../IDEAS.md](../IDEAS.md).

## Consequences

- The legacy site stays in `legacy/site/`, tagged `legacy-html` in git, as the reference and the rollback.
- Adding a game becomes: data in `src/content`, a reducer in `src/core`, and a component. The text counts ("16 games") come from the data.
- The iframe and `postMessage` setup goes away. Game state moves to a store at layout level, so half-played games still survive moving between islands.
- The hash routes (`#tuk-vault`) stay as they are, so old links keep working with no redirects.
- New tooling to maintain: Node, pnpm, Next.js, Vitest, Playwright.

## Amendments

**Phase 3 (22 December 2026).** Building the pages against the golden tests changed three details. The decisions above still stand.

- The site stays **one page with hash routes** (`#tuk`, `#tuk-vault`) instead of separate `/tuk` pages, because the golden tests record those links.
- The legacy CSS was **copied into one file per page and scoped** with `:where([data-island=…])` instead of CSS Modules, so every rule and its weight stay exactly as before.
- Drawings are **SVG strings** in `src/art`, and fonts are plain `@font-face` rules (both from Phase 2).

**Phase 4 (23 December 2026).** One accessibility fix, with no visible change. In legacy each island's `<header>` was the banner of its own iframe document. Now the island and the shell bar share one page, and axe flagged two banners. On an island the shell bar is now a navigation landmark called "Cyber Islands", and the island keeps its banner. On home and grown-ups the bar is still the banner.
