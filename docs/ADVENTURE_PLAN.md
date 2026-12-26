# Cyber Islands adventure plan: a voice-guided 3D world

**Goal:** turn the 16 games into one adventure. Children travel by boat between three 3D islands. The guides speak to them, and they play one game at a time, in order. Each game's rules and words stay as they are. What changes is how the games are presented.

**Scope:** a web application, not a mobile app. Children open it from a link in the web browser of a phone, tablet or PC. There's nothing to install and no app store. It's free, with no accounts, and built in the same Next.js project and on the same host as today. The current site stays as the **simple version**.

**Status: approved (26 December 2026). Stage 1 in progress** (see its status below).

---

## 1. What we agreed

| Topic              | Decision                                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Who plays          | Children of 6 to 11, mostly in Papua New Guinea, at home or school, with an adult nearby. Mostly on a parent's phone, sometimes on a shared tablet or a PC.                                                              |
| Download           | As small as possible. Data is expensive.                                                                                                                                                                                 |
| The current site   | Stays as the simple version. It's the fallback for old phones, for screen reader users, and for teachers who want to pick any game. Both versions share the same games, badges and certificates.                         |
| Islands            | 3 islands: Tuk's reef, Koki's lookout and Lulu's treehouse. Each game is a **stop** on its island, making 16 stops in all. A **home harbour** is the hub.                                                                |
| Order              | Strict. Finishing a stop opens the next one. Finishing an island opens the boat to the next. The order is Tuk, then Koki, then Lulu, with each island's games in today's order.                                          |
| Progress           | One adventure per browser, saved on the device as today, with no accounts. The next child starts again: a grown-up taps "Start a new adventure".                                                                         |
| Rewards            | A badge for each game, as today. Each finished stop lights up, so the island comes alive. A certificate for each island, and Cyber Hero at the end. The name is typed only to print it, and is never saved.              |
| Difficulty         | One level, as today.                                                                                                                                                                                                     |
| Guides             | Tuk the turtle: calm and steady, like a patient older brother. Koki the cockatoo: quick, chatty and a bit funny, with sharp eyes for fakes. Lulu the cuscus: gentle, warm and thoughtful. No new characters.             |
| Voices             | Generated once and saved as audio files, one voice per guide. English only for now. Files are organised by language, so Tok Pisin can be added later. Human recordings can replace any file later without changing code. |
| Sound and captions | On by default, with a big mute button. Every line can be heard again.                                                                                                                                                    |
| Tone               | Guides react to mistakes kindly, explain, and let the child try again. Nothing shames. "The secret friend" keeps "it's never your fault" and "tell a grown-up", and is spoken gently.                                    |
| Children's voices  | Not recorded. Children answer by tapping. Speech recognition in browsers sends the recording to Google or Apple, and nothing about a child may be sent anywhere.                                                         |
| Look               | Soft, rounded shapes in flat colours, like toys, using today's colours. Light theme is day; dark theme is night, with stars and lanterns.                                                                                |
| Moving around      | Tap to travel. Tap a glowing stop or the boat, and the camera glides there. No joystick.                                                                                                                                 |
| Between islands    | A short boat ride, about 5 seconds, with the next guide waiting on the beach. It can be skipped. With reduced motion, it becomes a fade.                                                                                 |
| Playing a game     | The scene dims and the game opens on a large card, with the guide beside it. The scene still reacts to the child's choices.                                                                                              |
| Offline            | After the first visit it keeps working without internet. It's still a website, with no app store.                                                                                                                        |
| Front door         | The adventure opens first, with a "simple version" link. Until it's finished, it lives only at a test address, and the live site doesn't change.                                                                         |
| First build        | The home harbour and Tuk's reef, fully playable.                                                                                                                                                                         |

---

## 2. A child's journey

1. **Start.** The site opens on the sea: at sunrise in light mode, under the stars in dark mode. There's one big button, "Start the adventure". The tap also lets the browser play sound, since browsers block sound until the first tap. Small links for grown-ups: "Grown-ups" and "Simple version".
2. **Home harbour.**
   - There's a jetty with a boat, and the three islands sit on the horizon. Tuk's reef is open; Koki's and Lulu's islands are misty until their turn.
   - Tuk swims up, welcomes the child, says what the adventure is, and asks them to tap the boat.
   - On a return visit: "Welcome back!", and the boat goes to the next stop the child hasn't finished.
3. **Boat ride.** About 5 seconds, with a "Skip" button.
4. **On the island.**
   - The guide says hello.
   - A path joins the stops. The next stop glows, finished stops are bright, and later stops are dim.
   - Tapping the glowing stop moves the camera there.
5. **At a stop.**
   - The guide says what to do. The question and the choices are read aloud, and each choice has a "hear it" button for children who can't read yet. Captions show every word.
   - A wrong answer: the guide explains kindly, in the game's own words, and the child tries again.
   - A right answer: the guide cheers, with today's "yay" tone.
   - Winning: the badge flies to the counter, the stop lights up, and the guide says, "Let's go to the next one."
6. **End of an island.**
   - The whole island is alive, and the guide celebrates.
   - Then the certificate card: a grown-up helps type the name and taps "Save as PDF".
   - The guide says who's next, and the boat is waiting.
7. **The end.** After Lulu's last stop, all three guides meet at the harbour for the Cyber Hero certificate.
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
  - Opus audio files, which are small and clear for speech, with an AAC copy for older iPhones. Each device downloads only one of them.
  - Lines load one by one, as they're about to be spoken.
  - If the phone's data saver is on, the guide asks once before playing voices. Captions always work.
- **Progress** comes from the same badge keys as today (`tuk-shields`, `koki-feathers`, `lulu-leaves`). Nothing new about the child is stored. The only new saved values are settings: mute and captions.
- **Offline:**
  - A small hand-written service worker saves the site's files in the browser on the first visit. Voices are saved as they're heard.
  - On Wi-Fi, a grown-up can tap "Save voices for offline" on the grown-ups page to fetch them all.
  - Nothing is sent anywhere.
- **Fallback:**
  - Three.js needs WebGL 2. Phones without it go to the simple version automatically.
  - If a phone is too slow at the start, the guide offers the simple version.
- **Security headers** stay as they are. Stage 1 checks that voices and offline saving work under them.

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

---

## 5. Stages

These are called stages so they aren't mixed up with the rebuild's phases.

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

1. The start screen, the harbour and the top bar.
2. Tuk's reef with its 6 stops and their scene reactions, and Tuk in 3D with his moves.
3. Cards for the 6 Tuk games, with captions, "hear it again" and choices read aloud.
4. Strict order, badges, the island coming alive, and the Tuk certificate.
5. The boat to Koki's lookout. In the prototype it says "coming soon".
6. Every part works:
   - by keyboard and with a screen reader
   - with reduced motion
   - in day and night
   - at 360 px, and in portrait and landscape
7. The fallback to the simple version.
8. Tests for all of the above (section 6).

**Exit check:**

- A child can play from "Start" to Tuk's certificate on a cheap phone, a tablet and a PC.
- The tests pass, and you approve the look and feel.
- A few children try it, with an adult watching.

### Stage 4: Koki's lookout and Lulu's treehouse (large)

1. For each island: the script, your approval, then the voices.
2. The scenes, the guides, the stops and the cards.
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
  - strict order and unlocking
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

| Risk                                        | What we do                                                                                                                               |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Cheap phones are too slow                   | Flat shapes and no shadows. Draw only when something moves, at a lower resolution on phones. Fall back to the simple version on its own. |
| Data costs too much                         | The budget test, voices loaded line by line, offline saving, and asking first when data saver is on.                                     |
| Generated voices sound wrong                | You hear samples before anything is built. Human recordings can replace files later.                                                     |
| Guides built from shapes look too plain     | If so, small models made by hand, about 50 KB each. Your call after Stage 1.                                                             |
| New lines change the tone                   | You approve every new line. "The secret friend" gets an extra careful read.                                                              |
| Sound is blocked, or the phone is on silent | The "Start the adventure" tap unlocks sound, and captions are on by default.                                                             |
| Screen readers can't use 3D                 | Stops, cards and captions are real page elements, and the 3D picture is hidden from them.                                                |
| The work grows                              | The 16 game components are reused, and scene reactions stay small.                                                                       |
| Two versions to look after                  | Content, rules, badges and certificates are shared. Only the screens differ.                                                             |

---

## 8. Decided later, along the way

- **The voice tool:** free on this computer, or a paid service. Decided after hearing samples in Stage 1.
- **The new spoken lines:** you approve each island's script, in Stages 2 and 4.
- **A test phone:** a typical, cheap Android phone of the kind parents in Papua New Guinea use.
- **Later:** Tok Pisin voices and words, two age levels, and maybe one or two games played directly in the scene.
