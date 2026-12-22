# Zoomies: Agent-Driven Development Lifecycle (ADLC)

This is how we build the game, step by step, with Claude Code following one playbook
(`docs/PLAYBOOK.md`). You are the director: you decide what the game should feel
like; Claude designs, builds, checks and polishes it by running the right play.

---

## 1. Tech stack (and why)

| Piece | Choice | Why |
|---|---|---|
| Language | **TypeScript** | Feels familiar coming from Java (types, classes) and you already know some Node/React. |
| Engine | **Phaser 4** (2D WebGL framework, ~1 MB) | Tiny, no editor to install, built for 2D platformers, has shaders for the black hole and parallax for the "3D feel". |
| Build/dev server | **Vite** | Instant reload: save a file, the game updates in the browser. |
| Runs on | Safari or Chrome on your MacBook | Nothing to install for the kids. Later we can wrap it as a Mac app (Tauri) if you want a dock icon. |
| Physics | Phaser Arcade Physics | Simple boxes, perfect for run-and-jump. |
| Levels | **Tiled** map editor (free, small) → JSON | Draw levels visually; optional, we can start with code-made levels. |
| Art | Simple shapes and free kid-friendly sprite packs (e.g. Kenney.nl, CC0) at first | Get it playable before it is pretty. |
| Tests | Vitest for game logic, plus a manual "toddler playtest" checklist | |

**The "2D with 3D aspects" plan (2.5D):** a side-scrolling platformer (like Sonic)
with 4–6 parallax background layers, a big animated black hole shader at the back
(gravitational lensing ring, glowing accretion disk), drop shadows under characters,
slight camera zoom/tilt when zooming at super speed, and speed-line particles.
This gives depth without the complexity of real 3D. Diablo-style isometric is
possible later but is harder for toddlers to steer, so we start side-on.

Only things you need to install: **Node.js (LTS)** and optionally **Tiled**.

---

## 2. One agent, one playbook

There are no separate specialist agents. Claude works as a single agent and follows
`docs/PLAYBOOK.md`, which ties every task back to the original brief and lists a
**play** for each kind of work: Plan, Design, Level, Movement, Gameplay, Visuals,
Audio, QA, Toddler Check and Playtest. Ask for a play by name, e.g.
*"Run the Level play for level 2"*, or just say what you want.

---

## 3. The lifecycle (repeat for every feature)

Each feature (e.g. "super speed dash", "Fire dragon", "Level 1: Black Hole Meadow")
goes through six phases. Small features can move through all six in one sitting.

```
 1 IDEA  ->  2 DESIGN  ->  3 BUILD  ->  4 POLISH  ->  5 CHECK  ->  6 PLAYTEST & SHIP
 (you)      (design)      (build)      (polish)      (qa + toddler)     (you + the kids)
                 ^                                                      |
                 +------------------ what the kids liked/disliked -------+
```

### Phase 1: Idea (Plan play)
- Say it in one sentence: *"Islay can do a spin-jump that bounces on wolves."*
- Claude writes a **feature card** in `docs/features/NNN-name.md`
  (goal, how it feels, brief items, done-when list, which plays are needed).
- **Gate:** you agree the card describes what you want.

### Phase 2: Design (Design and Level plays)
- Rules, numbers (speed, jump height), what the toddler presses, what happens on success/fail.
- Updates `docs/GAME_DESIGN.md`.
- **Gate:** the Toddler Check play approves (controls simple, nothing scary, no fail-states that punish).

### Phase 3: Build (Movement and Gameplay plays)
- Smallest playable version first, using grey boxes if art isn't ready ("greybox").
- Tunable numbers go in `src/config/tuning.ts`, never hard-coded.
- Unit tests for logic (scoring, power-up timers, health).
- **Gate:** `npm run dev` works, `npm test` passes, you can play it.

### Phase 4: Polish (Visuals and Audio plays)
- Art, animation, particles, sounds, screen shake (gentle!).
- **Gate:** still runs at 60 fps on the MacBook.

### Phase 5: Check (QA and Toddler Check plays)
- QA play: tests, type check, lint, the manual checklist, fps check.
- Toddler Check play: final review against the Toddler Rules (below).
- **Gate:** no blocking issues.

### Phase 6: Playtest & ship (you + the kids)
- Play with the kids for 10 minutes. Watch, don't help (unless they ask!).
- Note: where did they get stuck? What made them laugh? What did they ignore?
- Give notes to Claude (Plan play), which turns them into new feature cards.
- Commit with git: `git commit -m "feat: spin jump"`. Tag playable versions (`v0.1`, `v0.2`...).

---

## 4. Toddler Rules (G1–G8 in the playbook)

1. **Controls:** arrows/WASD to move, Space to jump, one more key max (Shift = super-speed dash). Any key works to start / continue.
2. **No losing.** No game over, no lives counter. Getting hit = bounce back + drop a few diamonds (like Sonic rings) that you can grab again.
3. **Baddies are silly, not scary.** Dragon sneezes fire puffs; zombies are slow and goofy; skeletons fall apart and reassemble giggling. No blood, no dark jump scares, no sudden loud noises.
4. **Always forward.** If a toddler stands still for 10 s, a friend shows a big glowing arrow.
5. **Big, bright, readable.** Large sprites, high contrast, no text needed to play (icons + voice/sounds).
6. **Short sessions.** Levels last 2–4 minutes. Frequent celebration (confetti, happy sounds).
7. **Calm volume.** Sounds normalised, no harsh frequencies, music volume 0.5 by default.
8. **Safe to mash.** Hammering keys never breaks anything or opens menus by accident. Quit = hold Esc for 2 s.

---

## 5. Milestones (suggested order)

| # | Milestone | What you get |
|---|---|---|
| M0 | Setup | Vite + Phaser + TS project, a box that runs and jumps. |
| M1 | Movement feel | Logan runs, jumps, super-speed dash, camera follows, character swap (Tab/1/2). |
| M2 | World | Black hole background shader + parallax planet, one greybox level, diamonds to collect. |
| M3 | Baddies | Wolves and skeletons (simple patrols), bounce-on-head, get-hit-drop-diamonds. |
| M4 | Power-ups | Shield bubble, speed boots, sword upgrades, the magic sword. |
| M5 | First friend quest | Friendly ghost's quest, end-of-level celebration. |
| M6 | More content | Monster friend + dinosaur quests, orc, zombies, fire dragon "boss" (friendly ending). |
| M7 | Polish & package | Title screen, music, save progress, optional Mac app wrapper. |

Ship something playable to the kids at the end of **every** milestone.

### Build order (agreed 2026-12-19)
Make it fun with placeholder blocks first, then make it pretty: art is expensive to redo if a level or
mechanic changes.
1. **Gameplay greybox:** friends' quests, baddies, power-ups and a few levels, all as coloured blocks.
   The storyboard is the guide.
2. **Character and world art:** Logan, Islay, the friends, the baddies and the black hole planet, once
   shapes and sizes are settled.
3. **Animation and polish:** run cycles, effects and music last.

**One exception:** the two heroes get early art (right after Wisp's quest), because the kids will love
seeing them. Keep their collision boxes the same size so the levels still fit.

Progress so far: M0, M1 (title, pick, sounds, quit), M1b (Thunder Dash, Star Spin), M2 (L01 with
diamonds and the party). Wisp's quest (M5) comes next, ahead of M3 and M4, then hero art.

---

## 6. Daily routine

1. Open the project in a terminal, run `claude`.
2. "Next play?" → Claude reads `docs/features/` and suggests the next task.
3. Work through the phases above.
4. `npm run dev`, play it, commit.
5. Jot kid feedback in `docs/playtest-log.md`.

## 7. Learning path (for a first game)

- Game loop: `create()` runs once, `update(time, delta)` runs ~60 times a second. Multiply movement by `delta` so speed is the same on any machine.
- Scenes are like screens/pages (Boot → Title → Level → Celebration).
- Physics bodies are invisible boxes; sprites are the pictures on top.
- State machines keep characters sane: `idle → run → jump → fall → dash → hurt`.
- Ask Claude to "explain this like I know Java" and it will.
