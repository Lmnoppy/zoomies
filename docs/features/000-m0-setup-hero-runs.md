# 000 M0: Setup, and a hero who runs and jumps

**Status:** Built (greybox), waiting for first playtest.

## Goal (from the toddler's view)
"I press a key and my hero zooms! I press space and they jump! I can be Logan or Islay."

## How it feels
Bright greybox meadow with a big friendly swirl (the black hole placeholder) far away. The hero is a
coloured block: blue for Logan, pink for Islay. Running is instant and quick. Space always gives the
same big jump (no short hops, so timing never matters). Shift is a whoosh of super speed with a trail.
There are no pits and nothing to lose.

## Controls (G2)
| Key | Does |
|---|---|
| ← → or A D | Run |
| Space (also ↑ or W) | Jump |
| Shift | Super-speed dash |
| Tab, 1, 2 | Swap hero (1 = Logan, 2 = Islay) |

## Brief items
B1, B2, B3 (stack), B4 (toddler rules), B5 (two heroes), B6 (speed), B13 (parallax depth hint).

## Done when
- [x] `npm run dev` opens the game in Safari/Chrome on the MacBook.
- [x] Hero runs, jumps, dashes and swaps with the keyboard only.
- [x] Movement rules live in a plain TS class with Vitest tests (E4); numbers in `tuning.ts` (E3).
- [x] `npm run typecheck`, `npm test`, `npm run build` pass.
- [x] Toddler Check approved.
- [ ] Kids have played it (queued for the next playtest).

## Tasks
1. Plan: this card.
2. Build (Movement play, minimal): Vite + TS + Phaser 4 project; Boot and Level scenes; `HeroMotor`
   state machine (idle/run/jump/fall/dash) with coyote time and jump buffer; dash trail; hero swap; camera.
3. QA play: typecheck, test, build, mash test.
4. Toddler Check play.

## Left for M1 (Movement play)
Title and Pick scenes (any key starts), hold Esc 2 s to quit, Thunder Dash and Star Spin, landing dust,
squash and stretch, sounds, idle hint arrow (G4).

## Toddler Check (2026-12-19)
**Verdict:** APPROVED WITH CHANGES (changes are M1 work, nothing blocks M0).

- G1 No losing: pass. No pits (ground runs the full width), world edges are walls, nothing can hurt you.
- G2 Simple controls: pass. One key per action, jump height never depends on how long Space is held,
  jump buffer 0.2 s and coyote 0.15 s forgive early and late presses.
- G3 Silly, not scary: pass. Bright sky and hills; the black hole placeholder is a small soft swirl.
- G4 Always forward: not yet (no diamond trail or idle arrow until M2). Fine for a greybox.
- G5 No reading: pass. The only HUD is a coloured hero badge.
- G6 Short and rewarding: n/a for M0.
- G7 Calm senses: pass. No sound yet; no flashing; dash zoom is gentle (0.9×).
- G8 Mash-proof: pass. Space, Tab and arrows are captured so the page never scrolls or loses focus;
  dash has a cooldown; keys reset when the window loses focus. Browser mash test passed (300 random
  presses, game loop still running, no errors).

**Must fix:** none.
**Should fix (M1):** title screen with "any key starts"; hold Esc 2 s to quit; a sound for jump and dash;
landing dust and squash so jumps feel alive; bigger, friendlier faces on the heroes.
**Delights (keep):** instant run, the swap "pop", the coloured dash trail, the camera looking ahead.

## QA (2026-12-19)
Typecheck, 14 Vitest tests and build pass. Found and fixed in the browser: Phaser 4.3 camera `zoomTo`
crashed the game loop when given an ease *string* ('Sine.Out'); now passes ease functions.
