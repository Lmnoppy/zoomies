# Zoomies: The Playbook

One Claude, one playbook. Instead of a team of separate agents, Claude does all the
work and follows the right **play** for each kind of task. Every play ties back to
**the original brief** (section 1) and the **guidelines** (section 2).

How to use it: in Claude Code, say what you want and name the play if you like,
e.g. *"Run the Level play for level 2"* or *"Next play?"*. Claude reads this file
(via `CLAUDE.md`) and follows it.

---

## 1. The original brief (the source of truth)

Every decision must trace back to one of these. If a task doesn't serve one, question it.

| ID | Requirement (from the original ask) |
|---|---|
| B1 | Runs only on the developer's MacBook. |
| B2 | Keyboard only: arrow keys or WASD, Space and a few more keys. **No mouse.** |
| B3 | Lightweight: no large 3D engine; a small 2D/3D engine is OK. |
| B4 | For **toddlers**: simple, safe, fun. |
| B5 | Two heroes: **Logan** (Scottish boy) and **Islay** (Scottish girl). Renamed by the developer on 2026-12-22 (card 022). |
| B6 | Super speed like Sonic, the Flash and Superman. |
| B7 | Baddies: bad guys and girls, a **fire dragon**, an **orc**, **wolves**, **zombies**, **skeletons**. |
| B8 | Friends: a **friendly ghost**, a **friendly monster** (Monsters Inc style), a **friendly dinosaur**, each with a name and backstory. |
| B9 | Help each friend with a task that needs speed and jumps. |
| B10 | Collect **diamonds**. |
| B11 | Sonic-style power-ups: **shield bubbles** and others; **stronger swords**; one **super-powerful magic sword**. |
| B12 | Set on a planet with a **giant Interstellar-style black hole** in the background. |
| B13 | 2D game with 3D aspects (2.5D), easy for kids. |

How the plan meets them (keep this table updated):

| ID | Covered by |
|---|---|
| B1, B3 | Phaser 4 + TypeScript + Vite in Safari/Chrome; optional Tauri wrapper later. |
| B2 | Controls in Guideline G2. |
| B4 | Toddler Rules G1–G8. |
| B5, B7, B8 | `docs/GAME_DESIGN.md` cast; storyboard cast sheet. |
| B6 | Run + Shift dash + speed trails (Movement play). |
| B9 | One quest per friend: Wisp's lanterns, Morag's toolbox, Dougie's eggs. |
| B10, B11 | Diamonds, shield bubble, speed boots, magnet, wood→iron→crystal swords, magic sword. |
| B12, B13 | Black hole shader + parallax layers (Visuals play); side-scrolling view. |

---

## 2. Guidelines (always on)

### Toddler Rules (B4)
- **G1 No losing.** No game over, no lives. A hit = bounce back and drop up to 10 diamonds to regrab. In stage 3 a hit takes zoom off the zoom bar instead; when it's empty a friend comes to the rescue and play carries on from the same spot, nothing lost (card 033). Falling lands on a trampoline cloud.
- **G2 Simple controls (B2).** Arrows/WASD move, Space jump, Shift dash, Tab or 1/2 swap hero. Any key starts. Nothing needs precise timing or two keys at once.
- **G3 Silly, not scary.** Baddies are goofy and get funny defeats. No blood, no jump scares, no darkness, no sudden loud sounds.
- **G4 Always forward.** Diamond trails show the way. Stand still 10 s and a friend shows a big glowing arrow.
- **G5 No reading needed.** Icons, pictures and sounds; text is for the grown-up only.
- **G6 Short and rewarding.** Levels 2–4 minutes; something nice at least every ~10 s; every level ends in a party.
- **G7 Calm senses.** Music 0.5, SFX 0.7 by default; nothing flashes faster than 3 times a second.
- **G8 Mash-proof.** Hammering keys never breaks anything or opens menus. Quit = hold Esc for 2 s.

### Engineering guidelines (B1, B3)
- **E1 Stack:** TypeScript, Phaser 4 (Arcade Physics), Vite, Vitest. Ask before adding any other npm package.
- **E2 Structure:** `src/scenes/` (Boot, Title, Settings, Players, NewPlayer, Scores, Pick, Map, DressUp, Level, Story, Tale, Celebrate), `src/entities/`, `src/systems/`, `src/levels/`, `src/config/tuning.ts`.
- **E3 Tuning:** every number someone might tweak lives in `tuning.ts`.
- **E4 Testable logic:** timers, scoring, health, state machines in plain TS classes with Vitest tests.
- **E5 Frame-rate safe:** movement uses `delta`; target 60 fps on the MacBook; pool diamonds, particles, puffs.
- **E6 Greybox first:** coloured boxes until the gameplay feels right, then art.
- **E7 Phaser 4, not 3:** check the `phaser-core` skill and phaser.io docs when unsure; many online examples are Phaser 3.
- **E8 Teach as you go:** the developer knows Java and some Node/React; explain new game ideas briefly with Java analogies.

### Asset guidelines
- **A1** CC0 or clearly licensed art and audio only (e.g. Kenney.nl, OpenGameArt CC0); list every asset in `assets/CREDITS.md`.
- **A2** Keep the game small: texture atlases, ogg + m4a audio, preload per scene.
- **A3** Match the storyboard look (`docs/STORYBOARD.md`): bright, rounded, Fredoka-style type, tartan accents.
- **A4** The storyboard is the visual source of truth. Colours, the black hole's size and position, and
  the HUD look come from `docs/STYLE_GUIDE.md` (code: `src/config/palette.ts`). Don't invent new colours or
  resize the black hole by eye; if the user wants a change, change the guide and palette together and say so.

---

## 2b. Reference skills (the playbook wins)

Four skills from [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)
(Apache 2.0) live in `.claude/skills/`. Claude loads them for engine know-how. They are
**reference only**: when a skill and this playbook disagree, the playbook wins, and the Toddler
Rules (G1–G8) always win.

| Skill | Use it for | Plays | Toddler overrides |
|---|---|---|---|
| `phaser-core` | Game config, scenes, loader, HUD scene, Phaser 3→4 gotchas, stuck keys | Plan (M0), Movement, Gameplay, QA | Rules in plain TS modules tested with Vitest (E4), not `node --test`. |
| `phaser-arcade-physics` | Bodies, colliders vs overlaps, groups, pools, tunnelling | Movement, Gameplay | Collisions with baddies never end play (G1). |
| `platformer` | Jump feel: coyote time, jump buffer, variable height, gap sizing, `scripts/jump_tuner.py` | Movement, Level | Use the forgiving end of every range: coyote 0.15 s, buffer 0.2 s, fall gravity ≤1.5×. Ignore "lethal hazard" and death advice: no deadly pits (G1). No wall jumps or precision sections. |
| `game-feel` | Squash and stretch, landing dust, pickup pops, gentle shake | Visuals, Audio | Small tier only for routine events, medium at most for big ones. No hit-stop over 0.05 s. Never more than 3 flashes a second (G7). No damage numbers. |

Not added, on purpose: `input-systems` and `audio-design` are mostly Godot/Unity and gamepad or
mixing-desk detail this keyboard-only browser game doesn't need; the playbook's G2 and G7 cover
what matters. Anything Godot, Unity, Unreal or three.js is out of scope (B3).

---

## 3. The lifecycle

Every feature goes through the same six steps. Each step has a check before moving on.

| Step | Play used | Done when |
|---|---|---|
| 1 Idea | Plan | You agree the feature card says what you want. |
| 2 Design | Design or Level | Toddler Check passes on paper. |
| 3 Build | Movement / Gameplay | `npm run dev` works, `npm test` passes, it's playable. |
| 4 Polish | Visuals, Audio | Still 60 fps. |
| 5 Check | QA, Toddler Check | No blocking issues. |
| 6 Playtest | Playtest | Kids have played; notes logged; commit and tag. |

Milestones: M0 setup → M1 movement → M2 world + diamonds → M3 baddies → M4 power-ups → M5 Wisp's quest → M6 more friends, orc, zombies, dragon → M7 polish and package. Ship something playable to the kids at the end of every milestone.

**Build order (agreed 2026-12-19, details in `docs/ADLC.md` §5):** gameplay greybox first (quests,
baddies, power-ups, levels as blocks), then character and world art, then animation and polish. The one
exception is early art for Logan and Islay, done right after Wisp's quest. E6 (greybox first) applies to
everything else.

---

## 4. The plays

Each play: **when**, **read first**, **steps**, **output**, **brief items it serves**.

### Play 1: Plan ("what's next?")
- **When:** starting any feature, milestone, or after playtest notes.
- **Read first:** this playbook, `docs/features/`, `docs/playtest-log.md`.
- **Steps:**
  1. Write a feature card `docs/features/NNN-name.md`: Goal (from the toddler's view), How it feels, Controls, Brief items (B-IDs), Done when, Tasks (ordered, each naming the play), Status.
  2. Keep scope tiny: a greybox today beats perfect next week.
  3. For "what's next?", give the top 3 tasks with their play.
- **Output:** a feature card. **Serves:** all.

### Play 2: Design (characters, quests, power-ups)
- **When:** anything about story, characters, friends, baddies, power-ups, numbers.
- **Read first:** `docs/GAME_DESIGN.md`, `docs/STORYBOARD.md`.
- **Steps:**
  1. Explain each mechanic in five words or fewer, and doable with G2 controls.
  2. Give every baddie a funny defeat (G3); every friend a quest needing speed or jumps (B9).
  3. Power-ups: define effect, duration, look and sound in numbers.
  4. Add tuning values as a table ready for `tuning.ts`.
  5. Run the Toddler Check.
- **Output:** changes to `GAME_DESIGN.md`. **Serves:** B5–B11.

### Play 3: Level
- **When:** designing or building a level.
- **Steps:**
  1. Write `docs/levels/LNN-name.md`: theme, friend's quest, beat chart (start → teach → practise → twist → celebrate, 2–4 min).
  2. Draw an ASCII layout with a legend, ready to turn into data or a Tiled map.
  3. Long flat runs and gentle ramps to feel the speed (B6); diamond trails along the path (G4, B10).
  4. Few, slow, clearly signposted baddies; frequent automatic checkpoints; no deadly pits (G1).
  5. Lower routes (secret tunnels) are welcome for extra diamonds, but every way down needs a way back
     up at BOTH ends (a bounce pad), and the bottom 2 rows stay solid. See feature card 015 and `deepen()`.
  6. Water (legend `v`, `+` = a diamond under water) is fine instead of ground: without a water bubble it
     pops you out, with one you swim (card 020). Put the water bubble (`B`) on the path before the water.
  7. A boss (`G`, Captain Grumbleguts) needs a flat patch of 9 tiles or so, away from the start (card 019).
  8. Write the level's story in `src/config/stories.ts`: the friend says hello, what happened, what was lost,
     and asks for help with `{name}`. 3 to 5 pages, short sentences (card 021).
  9. Run `npm test`: the level tests check no pits, every diamond reachable, climbable both ways
     (tunnels and water included), each tunnel's way out, and that every level has a story. Add a test when
     you add a new kind of route.
- **Output:** a level doc and level data. **Serves:** B6, B9, B10, B13.

### Play 4: Movement (the hero feel)
- **When:** player controller, super speed, jumping, camera, hero swap.
- **Steps:**
  1. State machine: idle → run → jump → fall → dash → hurt → celebrate.
  2. Generous jumping: coyote time and jump buffer from `tuning.ts`.
  3. Dash: Shift = burst of speed with trail and slight camera zoom-out; prevent tunnelling through floors at high speed.
  4. Logan's Thunder Dash and Islay's Star Spin; swap with Tab/1/2.
  5. Unit-test the state machine; run `npm run typecheck && npm test`.
- **Output:** code plus "how to try it". **Serves:** B2, B5, B6.

### Play 5: Gameplay (baddies, friends, items)
- **When:** enemies, friends, diamonds, power-ups, swords, quests, saving progress.
- **Steps:**
  1. Simple patrol behaviours; bounce-on-head defeats; hits follow G1.
  2. Diamonds and power-ups from object pools; timers in testable classes.
  3. Sword tiers and the magic sword wave (turns baddies on screen into flowers).
  4. Quest logic per friend with a clear finish and a celebration.
- **Output:** code, tests, "how to try it". **Serves:** B7–B11.

### Play 6: Visuals
- **When:** the black hole, backgrounds, sprites, particles, animation.
- **Steps:**
  1. Black hole: Phaser 4 shader for photon ring and bent accretion disk, slow calm animation, with a cheap layered-image fallback (B12).
  2. 2.5D depth: 4–6 parallax layers, drop shadows, squash and stretch, speed lines (B13).
  3. Heroes keep distinct silhouettes and trail colours (Logan blue lightning, Islay pink-gold sparkles).
  4. Obey G3 and G7. Credit assets (A1). Expose effect strength in `tuning.ts`.
  5. Check every colour and size against `docs/STYLE_GUIDE.md` (A4) before calling art done.
- **Output:** art and effects, still 60 fps. **Serves:** B12, B13.

### Play 7: Audio
- **When:** sounds and music.
- **Steps:** a sound for every action (diamond ding scale, dash whoosh, jump boing, bubble pop, silly baddie noises); Celtic title tune and bagpipe level-end sting; normalise everything, defaults per G7; credit sources (A1).
  Story voices are recorded clips in `public/voices` (card 023), never the Mac's voices: after changing a
  story, re-record with `node scripts/make-voices.ts`, tune each friend's speed and pitch in `VOICE_STYLE`
  (`Voice.ts`), credit the voices in `assets/CREDITS.md`, and keep the "Story voices" switch working.
  On the developer's Mac, `npm run dev` plays the private ElevenLabs clips in `voices-elevenlabs/` instead (re-record
  with `node scripts/make-elevenlabs-voices.ts make <key>`) and uses the hero names in `.env.local`. Both are ignored by
  git and left out of builds: ElevenLabs' approval doesn't allow sharing the clips publicly. Never put either in `public/` or `src/`.
- **Output:** audio files and wiring. **Serves:** B4, B5 (Scottish flavour).

### Play 8: QA
- **When:** after any build step, before calling anything done.
- **Steps:**
  1. Run `npm run typecheck`, `npm test`, `npm run build`; report failures with the exact output.
  2. Look for common game bugs: missing `delta`, listeners or timers not cleaned up on scene shutdown, objects not returned to pools, tunnelling at speed, double-triggered input.
  3. Add tests for any logic touched.
  4. Mash test: hammer every key for 30 s, nothing breaks (G8). Check fps.
     Include the title (tapping S must still start; only a hold opens Settings), the map and the party.
  5. Clear saved data when testing a fresh start: `localStorage.removeItem('zoomies.settings.v1')` and
     `localStorage.removeItem('zoomies.players.v1')`. Keep music and sound off when checking in a browser panel.
  6. Update `docs/playtest-checklist.md`.
  7. **Clean up:** when testing is finished, stop every dev server, browser panel or tab and test process you
     started (an open game tab keeps playing music), and say so in the report. Leave the developer's own
     server alone.
- **Output:** pass/fail report with file, line and fix. **Serves:** B1, B3.

### Play 9: Toddler Check (has veto)
- **When:** after Design and Level, and before anything is marked done.
- **Steps:** check G1–G8 one by one, then ask: could a 3-year-old who can't read work out what to do? Can they get stuck or lose progress? Is anything scary?
- **Output:**
  **Verdict:** APPROVED / APPROVED WITH CHANGES / BLOCKED. **Must fix**, **Should fix**, **Delights** (keep these).
- **Serves:** B4.

### Play 10: Playtest
- **When:** end of every milestone.
- **Steps:** give the grown-up a 10-minute script (what to watch for, don't help unless asked); log in `docs/playtest-log.md`: date, what was played, where they got stuck, what made them laugh, what they ignored; turn notes into feature cards (Plan play); commit and tag (`v0.1`, `v0.2`...).
- **Serves:** B4 and everything else.

---

## 5. Definition of done (every feature)
- [ ] Traces to at least one brief item (B-ID on the feature card).
- [ ] Toddler Check: APPROVED.
- [ ] Typecheck, tests and build pass; mash test passes.
- [ ] 60 fps on the MacBook.
- [ ] Numbers in `tuning.ts`; assets credited.
- [ ] The kids have played it (or it's queued for the next playtest).
