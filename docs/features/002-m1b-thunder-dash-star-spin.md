# 002 M1b: Logan's Thunder Dash and Islay's Star Spin

**Status:** Built, waiting for playtest.

## Goal (from the toddler's view)
"Logan zooms so fast he SMASHES the crystal walls! Islay spins up into the sky like a star and floats down!"

## How it feels
- **Thunder Dash (Logan):** his Shift dash smashes through crystal walls. The wall bursts into
  sparkly pieces with a crystal *clink*. Without dashing the wall just stops him, gently.
- **Star Spin (Islay):** press Space again in the air for one extra spin-jump (she twirls once and
  leaves pink-gold sparkles). Keep holding Space while falling and she floats down slowly. Mashing
  Space just works: jump, spin, float.
- **Crystal walls** are too tall for a normal jump (220 px vs about 165 px). Logan dashes through and
  Islay spins over, so **both heroes can always get past** (G1, G4), and swapping (Tab) is always there.

## Controls (G2)
No new keys. Shift = dash (Logan's smashes), Space in the air = Star Spin (Islay), hold Space = float (Islay).

## Brief items
B5 (distinct heroes), B6 (super speed), B2/B4 (G2 no new keys, G8 mash-proof).

## Numbers (in `tuning.ts`)
| Name | Logan | Islay |
|---|---|---|
| Air jumps | 0 | 1 (Star Spin, -600 px/s) |
| Float fall speed (Space held) | n/a | 140 px/s |
| Smashes crystal walls on dash | yes | no |
| Crystal wall | 40 × 220 px | |

## Done when
- [x] Logan's dash smashes walls; Islay's spin and float get her over them.
- [x] Specials unit-tested in `HeroMotor` (air jump once, resets on landing, float only when held and falling).
- [x] Typecheck, tests, build pass; browser check; Toddler Check approved.
- [ ] Kids have played it.

## Never stuck (G4)
Pushing against a crystal wall for 1.5 s shows a picture hint above the hero: a Shift key with a lightning
zigzag for Logan, a wide Space bar with an up arrow for Islay. It goes away when they stop pushing.

## Skills used
`phaser-arcade-physics` (collider with a process callback so the dash passes through instead of
bouncing; static bodies disabled on smash), `game-feel` (small tier: one twirl, 6 sparkles, shards that
fade; no shake, no flash), `platformer` (wall taller than the normal jump, reachable with the spin).

## Toddler Check (2026-12-19)
**Verdict:** APPROVED.
- G1/G4 pass: both heroes can always pass every wall, plus the picture hint after 1.5 s of pushing.
- G2 pass: no new keys; the spin is just "press Space again", float is "keep holding Space".
- G3/G7 pass: smash is soft clinks and fading shards, no crash sound, no flashing.
- G8 pass: 500-press mash at the walls kept the game running; hero always back to normal pose and scale;
  swapping hero mid-air can't refill spins.
**Should fix later:** the hint is a greybox key drawing; make it a proper key icon in the Visuals play.
**Delights:** Logan bursting through without slowing down; Islay's float with sparkles.

## QA (2026-12-19)
Typecheck, 25 Vitest tests and build pass. Browser run: Logan stopped by the wall at x 1926, dashed
through to 2276 (wall gone). Islay stopped by the next wall, jumped and spun over to 3812 (wall intact).
Float holds her fall at 140 px/s; releasing Space falls normally. Islay's dash doesn't smash.
