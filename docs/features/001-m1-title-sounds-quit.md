# 001 M1: Title screen, pick your hero, sounds, hold Esc to quit

**Status:** Built, waiting for playtest.

## Goal (from the toddler's view)
"The game says hello with a big swirly picture. I press any key and choose my hero. When I jump it goes
*boing*, and when I zoom it goes *whoosh*!"

## How it feels
- **Title:** sky, the black hole swirl, the big ZOOMIES logo, and both heroes zipping in. A big
  pulsing key icon means "press a key". Any key (except Esc) starts.
- **Pick:** two big hero cards. Left/right moves a glowing frame, each move plays a little chime
  (Logan's is lower, Islay's higher). Space or Enter picks; 1 and 2 pick directly.
- **Sounds:** soft synthesised blips, made in code with Web Audio (no downloads, nothing to credit):
  jump *boing*, landing *thump*, dash *whoosh*, swap *pop-chime*, start jingle. Volume follows G7
  (SFX 0.7, gentle attack, no sudden loud sounds).
- **Feel (game-feel skill, small tier only):** stretch on jump, squash on landing, 3 little dust puffs.
  Effects scale only the hero's picture, never its physics body.
- **Quit:** hold Esc for 2 s anywhere to go back to the title. A ring fills while held; letting go
  empties it. Tapping or mashing Esc does nothing (G8).

## Controls (G2)
Same as M0, plus: any key on the title, ←/→ + Space/Enter (or 1/2) on Pick, hold Esc 2 s to go back.

## Brief items
B2, B4 (G2, G5, G7, G8), B5 (pick screen), B6 (dash whoosh), B12/B13 (title swirl).

## Done when
- [x] Title → Pick → Level → (hold Esc) → Title loop works with keyboard only.
- [x] `HoldTimer` and landing detection unit-tested (E4).
- [x] Every action has a sound; volumes in `tuning.ts`.
- [x] Typecheck, tests, build pass; mash test passes.
- [x] Toddler Check approved.
- [ ] Kids have played it.

## Tasks
1. Plan: this card.
2. Build (Movement play): `TitleScene`, `PickScene`, `HoldTimer` + `EscHold` ring, `Sfx` synth,
   `landed` event in `HeroMotor`, squash/stretch and dust on a visual-only child of `Hero`.
3. QA and Toddler Check.

## Later (M1b, Movement play)
Logan's Thunder Dash, Islay's Star Spin, Celtic title tune and recorded catchphrases (Audio play).

## Skills used
`phaser-core` (scene lifecycle: reset state in `init`, remove listeners on shutdown, transitions with
`start`), `game-feel` (small tier only: squash/stretch on a visual-only child, 3 dust puffs, ease back to
rest, no shake, no hit-stop, no flashes), `platformer` (landing needs real air time so tiny bumps don't fire).

## Toddler Check (2026-12-19)
**Verdict:** APPROVED.
- G1 pass: nothing to lose; quitting is a grown-up action (2 s hold).
- G2 pass: any key starts; Pick takes arrows, A/D, Space, Enter, 1 or 2.
- G3 pass: bright screens, soft rounded sounds.
- G5 pass: the only words are the ZOOMIES logo (decoration). "Press a key" is a key icon.
- G7 pass: SFX at 0.7 with notes capped at 0.3 and a 10 ms fade-in; pulses are 0.9 s (about 0.5 per second).
- G8 pass: keys captured for the whole game; menus ignore keys for 0.5 s after appearing; Esc taps do nothing.
  Browser mash test (600 random presses across Title, Pick and Level) kept the game running with no errors.
**Should fix later:** mashing Tab plays many swap chimes in a row (soft, but busy); consider a short swap cooldown.
**Delights:** the zip-in on the title, the chimes on Pick, landing dust.

## QA (2026-12-19)
Typecheck, 19 Vitest tests and build pass. Browser run: Title → Pick (chose Islay) → Level → hold Esc → Title.
