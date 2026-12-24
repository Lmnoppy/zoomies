# Zoomies

AI generated game for toddlers: Logan and Islay zoom across a planet by a giant black hole.

## Play it
1. Install Node.js 20 or newer (nodejs.org).
2. In this folder: `npm install` (first time only), then `npm run dev`. The game opens in your browser at http://localhost:5173.
3. No mouse needed: arrows or WASD run, Space jumps, Shift zooms, Tab or 1/2 swaps hero.
4. On the level map, ↑ then Space opens dress-up: choose a hat and a trail, and see what's still to win.

**Testing shortcut (grown-ups, `npm run dev` only):** add `?level=2` to the address to jump straight into a
level, and `&hero=islay` to play as Islay, e.g. http://localhost:5173/?level=2&hero=islay. Add `&stage=2` for the trickier stage 2 levels, or `&stage=3` for stage 3, where baddies hit back. Without it the game
starts at the title as normal. With the shortcut, finishing the level replays that same level.

Normal flow: Meadow → party → Crystal Caves → party → title. The hero picker remembers the hero you played last.

Other commands: `npm test`, `npm run typecheck`, `npm run build` (makes `dist/`; `npm run preview` serves it).

## Starter kit

What's here:
- `docs/PLAYBOOK.md` the one playbook Claude follows: original brief, guidelines and plays (start here)
- `docs/ADLC.md` background on the workflow, tech choice and milestones
- `docs/GAME_DESIGN.md` heroes, friends, baddies, power-ups
- `docs/STORYBOARD.md` the storyboard panels (link to the visual storyboard inside)
- `.claude/skills/` four reference skills (Phaser core, Arcade physics, platformer, game feel)
- `CLAUDE.md` project rules Claude Code reads automatically (points at the playbook)

## Getting started on your Mac
1. Install Node.js LTS (nodejs.org) and, optionally, Tiled (mapeditor.org).
2. Run `claude` in this folder and ask for the next play, e.g. "Next play?" or "Run the Movement play for M1."

## Licence
Free for anything non-commercial. The code is under the PolyForm Noncommercial License 1.0.0, and the
game's own characters, stories, art, music and sounds are under CC BY-NC 4.0 (credit "Zoomies by
Lmnoppy"). Phaser (MIT) and the story voices (CC BY 4.0 and CC BY-SA 4.0) keep their own licences.
Details: [LICENSE](LICENSE) and [assets/CREDITS.md](assets/CREDITS.md).

