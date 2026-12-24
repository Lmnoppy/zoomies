# Zoomies

Starring Logan and Islay.

A 2.5D side-scrolling super-speed platformer for toddlers, played on a MacBook with the keyboard only.

**Follow `docs/PLAYBOOK.md` for every task.** It holds the original brief (B1–B13), the guidelines
(Toddler Rules G1–G8, engineering E1–E8, assets A1–A3), the lifecycle, and the plays to run.
Pick the matching play for each request; if the user names one, use it. Run the Toddler Check play
before calling anything done. Skills in `.claude/skills/` are reference only (see playbook section 2b);
the playbook and its Toddler Rules win on any conflict.

- Runs in the browser (Safari/Chrome).
- Design source of truth: `docs/GAME_DESIGN.md`. Look and flow: `docs/STORYBOARD.md`.
  Feature cards: `docs/features/`. Levels: `docs/levels/`. Playtests: `docs/playtest-log.md`.
  Things for later: `docs/BACKLOG.md`.
- Controls: arrows or WASD move, Space jump, Shift dash, Tab/1/2 swap hero, hold Esc 2 s to quit.
  Flow: Title → Who's playing? (players, + new, 🏆 scores) → hero pick → level map → level → party → map.
  Title: hold S for Settings (music, sound, voices, key lessons, delete players). Level 1 starts with key lessons. Map: ←/→ or 1–8 pick a level;
  ↑ then Space opens dress-up (hats and trails, `DressUpScene`); B retells the narrator's story (`TaleScene`, words in `src/config/tale.ts`, card 034); → past level 8 turns to stage 2 (trickier versions, ids `S2L01`–`S2L08`, rules in `STAGES`),
  then stage 3 (`S3L01`–`S3L08`): baddies hit back, bumps drain the zoom bar, and a friend comes to the rescue when it's empty (card 033).
  The Captain (level 3), Bruno (5) and the yeti (8) get a short in-game cutscene each go (`CutScene.ts`, words in `src/config/talks.ts`, card 035).
- All tuning numbers live in `src/config/tuning.ts`.
- Testing shortcut (dev only): `http://localhost:5173/?level=2&hero=islay` jumps straight into a level (`&stage=2` or `3` for the later stages).
- **When testing is done, always stop everything you started:** dev servers, browser panels or tabs
  running the game (they keep playing music), and any test processes. Then say that you stopped them.
  Test in a browser with music and sound off, and never stop a server the developer started themselves.
- The developer knows Java well and some Node/React but is new to game dev: explain game ideas briefly,
  with Java analogies when helpful.
