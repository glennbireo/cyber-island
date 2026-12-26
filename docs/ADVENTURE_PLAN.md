# Cyber Islands adventure plan: a voice-guided 3D world

**Goal:** turn the 16 games into one adventure. Children travel by boat between three 3D islands. The guides speak to them, and they play one game at a time, in order. Each game's rules and words stay as they are. What changes is how the games are presented.

**Scope:** a web application, not a mobile app. Children open it from a link in the web browser of a phone, tablet or PC. There's nothing to install and no app store. It's free, with no accounts, and built in the same Next.js project and on the same host as today. The current site stays as the **simple version**.

**Status (27 December 2026): all three islands and all 16 challenges can be played at `/adventure`.** The script is approved and the guides speak. Still to do: listen to the voices, test on a real phone, test with children, then make it the front door. See "Where things stand" at the start of section 5.

**Revised (26 December 2026), then built at the owner's request:** the home page shows all three islands, and a child can tap any of them. The tap leads straight to a challenge, and the guide then leads from one challenge to the next, with no list to scroll or pick from. This changes the Islands, Order, Moving around and Playing a game rows in section 1, the journey in section 2, and Stages 3 and 4. Section 3 now says how the 3D world and the games connect.

---

## 1. What we agreed

| Topic              | Decision                                                                                                                                                                                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Who plays          | Children of 6 to 11, mostly in Papua New Guinea, at home or school, with an adult nearby. Mostly on a parent's phone, sometimes on a shared tablet or a PC.                                                                                                                                                                                       |
| Download           | As small as possible. Data is expensive.                                                                                                                                                                                                                                                                                                          |
| The current site   | Stays as the simple version. It's the fallback for old phones, for screen reader users, and for teachers who want to pick any game. Both versions share the same games, badges and certificates.                                                                                                                                                  |
| Islands            | 3 islands: Tuk's reef, Koki's lookout and Lulu's treehouse. Each game is a **stop** on its island, making 16 stops in all. The **home harbour** is the home page: all three islands are in view, in full colour, and can be tapped.                                                                                                               |
| Order              | **Any island first; strict order on an island.** All three islands are open from the start. On an island, the guide leads through the games in today's order, and finishing one opens the next. At the end, the guide suggests the next unfinished island. _(Was: islands also in strict order, with Koki's and Lulu's closed until their turn.)_ |
| Progress           | One adventure per browser, saved on the device as today, with no accounts. The next child starts again: a grown-up taps "Start a new adventure".                                                                                                                                                                                                  |
| Rewards            | A badge for each game, as today. Each finished stop lights up, so the island comes alive. A certificate for each island, and Cyber Hero at the end. The name is typed only to print it, and is never saved.                                                                                                                                       |
| Difficulty         | One level, as today.                                                                                                                                                                                                                                                                                                                              |
| Guides             | Tuk the turtle: calm and steady, like a patient older brother. Koki the cockatoo: quick, chatty and a bit funny, with sharp eyes for fakes. Lulu the cuscus: gentle, warm and thoughtful. No new characters.                                                                                                                                      |
| Voices             | Generated once and saved as audio files, one voice per guide. English only for now. Files are organised by language, so Tok Pisin can be added later. Human recordings can replace any file later without changing code.                                                                                                                          |
| Sound and captions | On by default, with a big mute button. Every line can be heard again.                                                                                                                                                                                                                                                                             |
| Tone               | Guides react to mistakes kindly, explain, and let the child try again. Nothing shames. "The secret friend" keeps "it's never your fault" and "tell a grown-up", and is spoken gently.                                                                                                                                                             |
| Children's voices  | Not recorded. Children answer by tapping. Speech recognition in browsers sends the recording to Google or Apple, and nothing about a child may be sent anywhere.                                                                                                                                                                                  |
| Look               | Soft, rounded shapes in flat colours, like toys, using today's colours. Light theme is day; dark theme is night, with stars and lanterns.                                                                                                                                                                                                         |
| Moving around      | Tap an island, and the boat goes there. On the island the guide leads the way to each stop, and the camera follows. A finished stop can be tapped to play it again. No joystick.                                                                                                                                                                  |
| Between islands    | A short boat ride, about 5 seconds, with the next guide waiting on the beach. It can be skipped. With reduced motion, it becomes a fade.                                                                                                                                                                                                          |
| Playing a game     | The scene dims and the game opens by itself on a large card, with the guide beside it. One challenge is on screen at a time. The scene still reacts to the child's choices. After a win, a big "Next challenge" button moves on. It never moves on by itself, so a slow reader can finish.                                                        |
| Offline            | After the first visit it keeps working without internet. It's still a website, with no app store.                                                                                                                                                                                                                                                 |
| Front door         | The adventure opens first, with a "simple version" link. Until it's finished, it lives only at a test address, and the live site doesn't change.                                                                                                                                                                                                  |
| First build        | The home harbour and Tuk's reef, fully playable.                                                                                                                                                                                                                                                                                                  |

---

## 2. A child's journey

1. **Start.** The site opens on the sea: at sunrise in light mode, under the stars in dark mode. There's one big button, "Start the adventure". The tap also lets the browser play sound, since browsers block sound until the first tap. Small links for grown-ups: "Grown-ups" and "Simple version".
2. **Home harbour (the home page).**
   - The three islands are in view, each with its guide's name and how many badges are won there. The jetty and boat are in front.
   - Tuk welcomes the child, says what the adventure is, and asks them to tap an island.
   - On a return visit: "Welcome back!", and an island with challenges left glows.
3. **Boat ride.** About 5 seconds, with a "Skip" button. The island's detail loads during the ride.
4. **Arriving.** The island's own guide says hello on the beach, then leads straight to the first challenge the child hasn't finished. There's nothing to choose.
5. **At a stop.**
   - The game's card opens. The guide says what to do. The question and the choices are read aloud, and each choice has a "hear it" button for children who can't read yet. Captions show every word.
   - A wrong answer: the guide explains kindly, in the game's own words, and the child tries again.
   - A right answer: the guide cheers, with today's "yay" tone.
   - Winning: the badge flies to the counter, the stop lights up, and "Next challenge" appears.
   - "Next challenge": the card closes, the guide hops along the path to the next stop, the camera follows, and the next card opens.
   - "Back to the island" closes the card early. The next stop glows, and tapping it carries on.
6. **End of an island.**
   - The whole island is alive, and the guide celebrates.
   - Then the certificate card: a grown-up helps type the name and taps "Save as PDF".
   - The guide says which friend is waiting. The boat goes there, or home to choose another island.
7. **The end.** After the 16th badge, whichever island it's on, all three guides meet at the harbour for the Cyber Hero certificate.
8. **The next child.** A grown-up taps "Start a new adventure". It asks "Are you sure? This clears all badges on this device", then everything starts again.

During play the screen shows only four things: a Home button, the badge count, mute and captions.

### The 16 stops (proposed)

Each stop gets one scene object and one small reaction to the child's choices. The game itself, its words and its rules don't change. Its own drawings, such as Mia in Kindness crew, stay on the card.

| Island           | Game              | Stop in the scene                    | What the scene does as the child plays                                      |
| ---------------- | ----------------- | ------------------------------------ | --------------------------------------------------------------------------- |
| Tuk's reef       | Chat patrol       | A big shell with speech bubbles      | Safe bubbles float up, unsafe ones pop                                      |
|                  | Name fixer        | Flags on a pier, one per player name | Each flag changes to the safe name                                          |
|                  | Vault builder     | A cave with a vault                  | The wall grows block by block                                               |
|                  | Trick spotter     | A treasure chest with fake sparkle   | The sparkle fades with each trick spotted                                   |
|                  | Shield switches   | A lighthouse with levers             | The shield lights turn on                                                   |
|                  | The secret friend | A quiet bench by the lagoon          | Calm on purpose: Tuk sits beside the child, and a lantern lights at the end |
| Koki's lookout   | Real or fake?     | A lookout tower with a telescope     | Real things glow, fakes get a question mark                                 |
|                  | Photo detective   | Photos pinned to a tree              | Each clue fades from the photo                                              |
|                  | Kindness crew     | A village square                     | Friends gather around Mia                                                   |
|                  | Phish pond        | A pond of fish carrying messages     | Scam fish swim away                                                         |
|                  | App gatekeeper    | A gate with app creatures            | The gate opens only for the right permissions                               |
| Lulu's treehouse | Footprint trail   | Footprints on a sandy path           | Risky footprints wash away                                                  |
|                  | Rumour stopper    | A rope bridge                        | The rumour stops at the bridge                                              |
|                  | Trust circles     | Rings of stepping stones             | People move to the right ring                                               |
|                  | Balance the day   | A sun-and-moon wheel                 | The wheel balances                                                          |
|                  | Bug squad         | A treehouse computer                 | Bugs scurry off                                                             |

---

## 3. How it fits together

```
src/
├─ content/, core/, certificate/  ← unchanged, shared by both versions
├─ core/journey.ts                ← new, pure: which stop is next and what's open, worked out from the badges
├─ components/                    ← the simple version, unchanged. Its 16 game components are reused on the cards
├─ content/script/                ← new spoken lines: welcomes, hints, cheers, hand-overs (approved by you)
└─ adventure/
   ├─ world/     ← Three.js: renderer, camera, sea, sky (day and night), boat, harbour
   ├─ islands/   ← tuk, koki, lulu: shapes, stops and scene reactions. Each loads only when needed
   ├─ guides/    ← Tuk, Koki and Lulu built from shapes, with idle, talk, cheer and think moves
   ├─ ui/        ← React: start screen, top bar, stop buttons, game card, captions, certificate step
   └─ voice/     ← player: queue, replay, mute, captions, mouth movement
public/voice/en/ ← audio files, named after their line, so a changed line needs a new file
public/sw.js     ← offline saving
scripts/voices   ← makes any missing audio files from the script and the game words
```

- **Game rules and words:** reused, not rewritten.
  - Each of the 16 game components is placed on a card as it is.
  - The reducers in `core/` and the words in `content/` are shared with the simple version, and their 66 tests stay.
  - New words go only in `content/script/`.
- **Three.js on its own, without a React add-on.** It's smaller, adds fewer dependencies, and gives full control over when to draw. React draws the cards and buttons on top.
- **Everything is built in code.** Islands, the boat and the guides are made from simple shapes in flat colours, with no textures, shadows or model files. Today's drawings are code in the same way. Moves are code too: bobbing, blinking, cheering, and a mouth or beak that moves with the voice's loudness.
- **The scene works only when something moves.** It stops when nothing changes, and pauses when the tab is hidden.
  - On phones it draws at a lower resolution.
  - Only the current island has full detail. The others are a handful of shapes on the horizon.
  - An island's detail loads when the boat sets off, and is freed when the child leaves.
- **Stops are real page buttons placed over the scene.** That gives large tap targets, keyboard use (Tab and Enter) and screen reader labels. Screen readers skip the 3D picture; the buttons, cards and captions carry everything.
- **Voices:**
  - One small MP3 file for each sentence, because every browser can play MP3.
  - Sentences load one by one, as they're about to be spoken.
  - If the phone's data saver is on, the sound starts switched off. Captions always work.
  - `voice/reading.ts` says what a card reads aloud, from the game's own state. `voice/spoken.ts` finds every sentence a guide can say, by playing the real rules at random. A test fails if one has no file.
  - To add or change a line: get it approved, then run `npm install` and `npm run make` in `scripts/voices`. It makes only the missing files. `npm run check` listens to the files with a speech recogniser and lists the ones that sound different from their words.
- **Progress** comes from the same badge keys as today (`tuk-shields`, `koki-feathers`, `lulu-leaves`). Nothing new about the child is stored. The only new saved values are settings: mute and captions.
- **Offline:**
  - A small hand-written service worker saves the site's files in the browser on the first visit. Voices are saved as they're heard.
  - Not built: a "Save voices for offline" button on the grown-ups page, to fetch them all on Wi-Fi. That page is under the design freeze.
  - Nothing is sent anywhere.
- **Fallback:**
  - Three.js needs WebGL 2. Phones without it go to the simple version automatically.
  - If a phone is too slow at the start, the guide offers the simple version.
- **Security headers** stay as they are. Stage 1 checks that voices and offline saving work under them.

### Connecting Three.js to the games

Three.js is already installed and drawing the test scene at `/adventure`. What's missing is the link to the games. There are three parts, each with one job:

```
World (Three.js)         Journey (plain code)          Games (React, as today)
draws, moves the camera  works out the next stop       the card, the rules,
and the guides           from the badges               the words, the badges
      ▲                         │                             │
      │ go, celebrate           │ next stop                   │ game won
      └─────────────────── Adventure.tsx ◄────────────────────┘
```

`Adventure.tsx` is the only part that talks to all three. The world never knows a game's rules, and a game never knows it's in a 3D world.

A child goes through these phases, kept in `Adventure.tsx`:

```
start → home → sailing → arriving → playing → won
won → walking → playing                     (more challenges on this island)
won → finished → certificate → home         (or sailing, to the next island)
```

What has to change in the code:

| Part                                        | Today                                                                                                                                                      | Change                                                                                                                                                                                                                                   |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/journey.ts`                           | Doesn't exist                                                                                                                                              | New and pure, with unit tests: `nextStop(badges, island)`, `stopStates(badges, island)` and `nextIsland(badges, from)`. The next stop is the first game without a badge, so badges won in the simple version, in any order, still count. |
| `state/app.ts`                              | A game's state is made only when the simple version's island page opens. `startApp()` also takes over links and scrolling, which the adventure mustn't do. | Add small functions beside it: read the badges, open one game fresh, and turn sound on. Opening a game fresh, or leaving it, also stops a Bug squad round still running. Nothing the simple version uses changes.                        |
| Knowing a game is won                       | The rules set `fx.won` on the winning move, then clear it on the next one                                                                                  | The adventure remembers the win until the child moves on. It uses `fx.won`, not the badge, so replaying a finished game also ends properly.                                                                                              |
| Certificate                                 | Opens by itself only on the simple version's island pages                                                                                                  | The adventure opens the same dialog when the guide has finished celebrating.                                                                                                                                                             |
| Game cards                                  | `Chat`, `Vault` and the others already stand alone. Their styles need a `data-island` wrapper, and their drawings need `<Symbols />` on the page.          | Put both on the adventure's card. The game components aren't edited.                                                                                                                                                                     |
| Each game's introduction and "Remember" box | Written inside `TukPage.tsx`, `KokiPage.tsx` and `LuluPage.tsx`                                                                                            | Move the words to `src/content/`, used by both versions. The simple version must look and read the same, and its golden tests check that.                                                                                                |
| `world/scene.ts`                            | One function builds everything, and it knows only Tuk's reef and three stops                                                                               | Split it. The harbour and sea stay. Each island becomes a description in `islands/` (stops, path, guide and shapes), loaded when its boat sets off.                                                                                      |
| `world/world.ts`                            | `go()` and `sail()` assume one island and one guide                                                                                                        | `sail(island)`, `walkTo(stop)`, `celebrate(stop)`, `react(stop, step)` and `showStops(states)`, for done, next and later.                                                                                                                |
| `guides/tuk.ts`                             | The moves are part of Tuk's class                                                                                                                          | Share the moves (idle, wave, face, hop), so Koki and Lulu add only their shapes and small habits of their own.                                                                                                                           |

While a card is open, the scene draws only when it reacts. That saves battery, and keeps cheap phones quick for Bug squad, which is timed.

The home view must fit three tappable islands on a 360 px wide phone held upright. Tuk's reef sits in front, with Koki's and Lulu's behind it to the left and right. From the harbour they are light versions: a few shapes, a landmark and full colour, not mist.

---

## 4. Download budget

These are estimates. Stage 1 measures them on a real phone, and a test then fails if a budget is broken.

| What                                                                                | When                           | Estimate                                      | Limit  |
| ----------------------------------------------------------------------------------- | ------------------------------ | --------------------------------------------- | ------ |
| Ready to play: the site's code, the 3D engine (about 150 KB), the harbour and fonts | First visit                    | 450–550 KB                                    | 600 KB |
| One island's shapes and code                                                        | When the boat sets off         | 30–60 KB                                      | 80 KB  |
| Voices                                                                              | Line by line, as they're heard | About 15 KB a line, 1–2 MB for a whole island | —      |
| The whole adventure, every line heard                                               | Spread over several visits     | 4–6 MB                                        | —      |
| Return visits                                                                       | —                              | Almost nothing: it's saved on the device      | —      |

For comparison, today's home page is 265 KB.

The test scene is 422 KB, which leaves 178 KB. The home view's extra islands are built in code, so they should be small, but `state/app.ts` brings in the rules and words of all 16 games at once. Stage 3a measures this. If it's too much, the cards load with their island.

---

## 5. Stages

These are called stages so they aren't mixed up with the rebuild's phases.

### Where things stand (27 December 2026)

| Stage                                  | State                                                                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Foundations                         | Built, with offline saving. **Not done:** the real phone test and the Cloudflare preview address.                                     |
| 2. The script                          | Written for all three islands, in `src/content/script/en.ts`. **Approved by the owner on 27 December 2026.** All the voices are made. |
| 3. Prototype                           | Built, with voices, "Hear it again" and "Read it to me".                                                                              |
| 4. Koki's lookout and Lulu's treehouse | Built, on the same terms as Stage 3.                                                                                                  |
| 5. Final checks                        | The automated ones pass. **Not done:** real phones, other browsers, a screen reader by hand, and testing with children.               |
| 6. Front door                          | Not started, on purpose. It changes the live site, so it waits for Stage 5.                                                           |

What was built differently from the plan, and why:

- **All three islands load together** instead of one at a time. Their code is small, so it's simpler, and one visit is enough to play all of it offline.
- **The first visit is 481 KB** gzipped, including what is saved for offline use. The limit is 600 KB.
- **The harbour view draws about 57,000 triangles** in 47 draw calls, and a stop about 16,000 to 25,000. Stage 1's scene had 15,000 to 21,000. The phone test decides whether the harbour needs fewer.
- **Captions are always on**, so there is no captions switch.
- **The security headers did not change.** The page fetches a voice like any other file and plays it with Web Audio, so `media-src 'none'` stays.
- **There were no voice samples to choose from first.** The owner asked for the voices straight away and will listen later. They are easy to change: see "The voice tool" in section 8.
- **"Start again"** is on the harbour's top bar. It asks first, then clears the badges.

### Stage 0: Finish the current launch (small, alongside Stage 1)

1. Confirm the Papua New Guinea helpline (7150 8000) by phone. It's already on the live site.
2. Run the golden suite against the live address.
3. Set up the new domain when it's ready. This doesn't hold up Stage 1.

**Exit check:** the live site passes the golden suite, and the helpline is confirmed before children test anything.

### Stage 1: Foundations, tested on a real phone (small to medium)

1. Make a branch, `adventure`, from `main`. Update `CLAUDE.md`:
   - The simple version stays frozen, guarded by its golden tests.
   - The adventure has its own new tests.
2. Add Three.js and build a test scene: sea, one island, one guide made of shapes, a boat, and tap to travel.
3. Measure on a real, cheap Android phone a few years old: smoothness, memory and download size. Set the budgets.
4. Voice samples: three lines in two or three possible voices for each guide, made with a free tool on this computer. You choose. If none are good enough, try a paid service with your own account. It only ever receives the game script.
5. Offline saving, and checks that the security headers allow it.
6. A test address: a Cloudflare preview of the `adventure` branch.

**Exit check:**

- The test scene runs smoothly on the phone, within budget.
- You've chosen the three voices.
- You've approved how the guide looks.

**Status: steps 1 and 2 done (26 December 2026). Steps 3 to 6 still to do.**

- **Branch and notes:** the `adventure` branch is made from `main`. `CLAUDE.md` has a new "Adventure in progress" section.
- **Three.js 0.188.0** has been added, pinned to that exact version.
- **The test scene** is at `/adventure`. It has:
  - the harbour, Tuk's reef with three stops (Chat patrol, Vault builder and The secret friend), and the boat
  - Koki's and Lulu's islands, misty on the horizon
  - Tuk made of shapes, matching his drawing, who bobs, blinks, waves and hops
  - tap to travel, a 5-second boat ride with "Skip", and a test card at each stop
  - day for the light theme, night for the dark theme

  Its words are placeholders.

- **Built for cheap phones:**
  - Each island is one merged mesh, and a whole view takes 11 to 18 draw calls and 15,000 to 21,000 triangles.
  - The scene draws only when something moves, at most 30 times a second when only the idle movement runs. With reduced motion, it doesn't draw once still.
  - Phones draw at no more than 1.5× resolution. If frames stay slow, it drops to 0.75× and then 0.55×, and finally offers the simple version.
  - Without WebGL 2, the page sends children to the simple version without downloading the 3D engine.
- **Download:**
  - The first visit is 422 KB gzipped, under the 600 KB limit and below the 450–550 KB estimate.
  - The 3D engine is 149 KB of that.
  - Nothing comes from other sites.
- **Tests:** `tests/e2e/adventure.spec.ts`, 7 tests:
  - the download budget and no other sites
  - the whole trip by keyboard, with focus and screen reader status at each step
  - reduced motion: instant trips, and no drawing once still
  - "Skip"
  - the no-3D fallback
  - axe in light and dark

  The full suite now has 120 passing tests. The simple version's 113 haven't changed.

- **Still to do:**
  - Step 3: a real phone. Open the test address with `?stats` added and send a screenshot. The numbers so far come from Chrome's software renderer on a PC, which is slower than most phones' graphics chips but says nothing about their memory.
  - Step 4: voice samples.
  - Step 5: offline saving.
  - Step 6: push the branch so Cloudflare makes a preview address.

### Stage 2: The script for the harbour and Tuk's reef (small)

1. Write the new lines:
   - the welcome, the harbour and the boat
   - each stop's introduction, hints and cheers
   - the end of the island, and the hand-over to Koki

   Plain British English, with short sentences. The game's own words are reused unchanged.

2. You approve every new line. "The secret friend" gets an extra careful read.
3. Make the voices for all of Tuk's lines, old and new, and add a test that every spoken line has its file.

**Exit check:** the script is approved, and every Tuk line has a voice.

### Stage 3: Prototype, the harbour and Tuk's reef (large)

Built in four parts, each one playable at `/adventure` before the next begins. Parts 3a to 3c can start before the Stage 2 script is approved: they use the games' own words, plus placeholder captions and no voices.

**3a. One real game in the 3D world**

1. `core/journey.ts` with its unit tests, and the additions to `state/app.ts`.
2. The introductions moved to `src/content/`, with the golden suite passing unchanged.
3. Chat patrol on the card: play it, win it, get the badge, and see the same badge in the simple version.
4. Measure the download.

**3b. Tuk leads the way**

1. All 6 stops on Tuk's reef, joined by a path, with done, next and later looks.
2. Arriving leads straight to the next unfinished challenge. "Next challenge" walks to the one after it.
3. The end of the island, and the Tuk certificate.
4. Leaving in the middle, and coming back later to the right stop.

**3c. The three islands on the home page**

1. The home view with all three islands, their names and badge counts, on a phone and on a PC.
2. The boat route to each island. In the prototype, Koki's and Lulu's islands can be tapped, and say "coming soon".
3. The top bar: Home, badge count, mute and captions.

**3d. Bringing it alive**

1. The scene reactions for Tuk's 6 stops, and Tuk's talk, cheer and think moves.
2. The approved script and Tuk's voices, with captions, "hear it again" and choices read aloud.
3. Every part works:
   - by keyboard and with a screen reader: focus moves to each new card, and "Next challenge" says where it leads
   - with reduced motion: the walk becomes a fade
   - in day and night
   - at 360 px, and in portrait and landscape
4. The fallback to the simple version.
5. Tests for all of the above (section 6).

**Exit check:**

- A child can play from "Start" to Tuk's certificate, without scrolling through a list or choosing a game, on a cheap phone, a tablet and a PC.
- The tests pass, and you approve the look and feel.
- A few children try it, with an adult watching.

### Stage 4: Koki's lookout and Lulu's treehouse (large)

1. For each island: the script, your approval, then the voices.
2. The scenes, the guides, the stops and the cards. The journey, the card and the shared moves from Stage 3 are reused, so each island is mostly shapes and words.
3. The Cyber Hero ending at the harbour, and "Start a new adventure".

**Exit check:** all 16 games can be played in the adventure, and the full journey tests pass.

### Stage 5: Final checks and testing with children (medium)

- Speed and download size on real phones.
- Offline from a cold start.
- Privacy, and accessibility.
- Browsers: Chrome on Android, Safari on iPhone, Chrome and Edge on PC, and Firefox.
- Testing with children, in two groups: 6 to 8 and 9 to 11. An adult sits with each child and writes notes. No names or faces are recorded, and parents agree first.

**Exit check:** the checks pass, and the feedback has been dealt with.

### Stage 6: Make the adventure the front door (small)

1. The adventure goes to `/` and the simple version to `/simple`. Old `#…` links forward to the simple version.
2. Point the golden suite at `/simple`.
3. Update `CLAUDE.md` and the README.
   - If you want the grown-ups page to mention voices and offline saving, that's a deliberate, approved change to its text and its golden.
   - Its privacy text stays true either way.
4. Deploy and run the smoke test.

**Exit check:** the live site opens the adventure, and the simple version passes the golden suite.

---

## 6. Tests

**These stay:**

- the 66 unit tests
- the content check against the legacy words
- the whole golden suite for the simple version

Never re-record the simple version's goldens.

**New tests for the adventure:**

- **Play-throughs:** each stop's card shows the same lines and buttons as that game's recorded play-through.
- **Journey:**
  - any island can be opened first, and the order on an island is strict
  - "Next challenge" always leads to the first game without a badge, including after badges won in the simple version
  - the boat and return visits
  - a certificate for each island
  - Cyber Hero
  - "Start a new adventure"
- **Voices:** every spoken line has a file, and each file stays within its size limit.
- **Download budget:** fails if the first visit goes over 600 KB, or an island over 80 KB.
- **Privacy:**
  - no requests to other sites
  - no microphone
  - the name is never stored or sent
  - the service worker saves only the site's own files
- **Accessibility:**
  - axe on every card
  - every open stop reachable by keyboard
  - reduced motion means no camera glides
  - captions match the voice
- **Speed:** frame times on a slowed-down CPU.
- **Screenshots of the adventure:** recorded once you approve its look. These are new goldens for new screens. No old golden is re-recorded.

**By hand:** a cheap Android phone, an iPhone, a PC, a screen reader, and testing with children.

---

## 7. Main risks

| Risk                                        | What we do                                                                                                                                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cheap phones are too slow                   | Flat shapes and no shadows. Draw only when something moves, at a lower resolution on phones. Fall back to the simple version on its own.                                                          |
| Data costs too much                         | The budget test, voices loaded line by line, offline saving, and asking first when data saver is on.                                                                                              |
| Generated voices sound wrong                | You hear samples before anything is built. Human recordings can replace files later.                                                                                                              |
| Guides built from shapes look too plain     | If so, small models made by hand, about 50 KB each. Your call after Stage 1.                                                                                                                      |
| New lines change the tone                   | You approve every new line. "The secret friend" gets an extra careful read.                                                                                                                       |
| Sound is blocked, or the phone is on silent | The "Start the adventure" tap unlocks sound, and captions are on by default.                                                                                                                      |
| Screen readers can't use 3D                 | Stops, cards and captions are real page elements, and the 3D picture is hidden from them.                                                                                                         |
| A child gets stuck on one stop              | The order on an island is strict, so a stop they can't win blocks the rest. They can go home and try another island, and the simple version has every game. Watch for this when children test it. |
| The work grows                              | The 16 game components are reused, and scene reactions stay small.                                                                                                                                |
| Two versions to look after                  | Content, rules, badges and certificates are shared. Only the screens differ.                                                                                                                      |

---

## 8. Decided later, along the way

- **The voice tool (decided):** Kokoro, which is free, open (Apache 2.0) and runs on this computer. All three voices are British English: Tuk is `bm_george`, Koki is `bm_fable` and Lulu is `bf_emma`. To change a voice, its speed or how a word is said, edit `scripts/voices/list.ts`, raise `TAKE` in `src/adventure/voice/files.ts`, and make the files again.
- **The new spoken lines (decided):** all approved on 27 December 2026. Any new or changed line needs approval again.
- **A test phone:** a typical, cheap Android phone of the kind parents in Papua New Guinea use.
- **Later:** Tok Pisin voices and words, two age levels, and maybe one or two games played directly in the scene.
