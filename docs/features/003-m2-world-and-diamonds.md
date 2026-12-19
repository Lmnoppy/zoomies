# 003 M2: A proper level with diamonds

**Status:** Built, waiting for playtest.

## Goal (from the toddler's view)
"I zoom along and grab ALL the shiny diamonds, ding ding ding! I bounce on the pink pads up to the sky,
and at the end there's a party with confetti and stars!"

## How it feels
- **L01 Black Hole Meadow** (`docs/levels/L01-black-hole-meadow.md`): 10 sections, 12000 px wide,
  144 diamonds, 3 crystal walls, 3 bounce pads, one-way platforms, hills, two speedways and a finish flag.
  No pits anywhere.
- **Diamonds:** grabbing them quickly plays a rising ding scale (like Sonic rings); a pause starts it
  again. The corner shows a diamond and the count, which pops on each pickup.
- **Bounce pads:** touch one and BOING, high into the air (one pad reaches a bonus shelf of diamonds).
- **One-way platforms:** jump up through them from below, land on top.
- **Finish flag** in tartan colours: touching it starts the party.
- **Party (Celebrate screen):** confetti, the hero dancing, the diamond tally and 3 stars, always 3. After
  a moment any key plays the level again (it also starts again by itself after 15 s). Hold Esc for the title.
- **"Go this way" arrow (G4):** no keys for 10 s and a big yellow arrow appears beside the hero, pointing
  towards the finish. Any key hides it.

## Brief items
B6 (speedways), B10 (diamonds), B12/B13 (backdrop), G1 (no pits), G4 (trails and arrow), G6 (party).

## How levels are made
Levels are ASCII maps in code (`src/levels/L01-meadow.ts`), one character per 40 px tile. A small
parser (`src/levels/parseLevel.ts`, unit-tested) turns them into platforms, diamonds, walls and pads,
merging solid tiles into big rectangles so the hero never snags on seams (platformer skill). Editing a
level is editing text, like a Java resource file. Tests check the real map against the Toddler Rules:
ground under every column, at least 100 diamonds, walls and pads standing on ground, no buried diamonds.

## Done when
- [x] Level loads from the map; start → finish playable with either hero.
- [x] Diamonds, ding scale, counter; bounce pads; one-way platforms; finish party; idle arrow.
- [x] Typecheck, tests, build; browser run; mash test; Toddler Check.
- [ ] Kids have played it.

## Skills used
`platformer` (`jump_tuner.py` measured reach: about 4 tiles high, 7 tiles across, used to size every
jump on the main path to 3 tiles or less; merged collision shapes), `phaser-arcade-physics` (static
groups, overlaps for pickups and pads, one-way platforms via `checkCollision`), `phaser-core` (passing
data between scenes, Celebrate scene), `game-feel` (small tier: diamond pop, pad squash, HUD pop).

## Toddler Check (2026-12-19)
**Verdict:** APPROVED WITH CHANGES.
- G1 pass: no pits (tested on the map), nothing can hurt you, the party always gives 3 stars.
- G2 pass: no new keys. G3 pass. G5 pass: icons plus a number for the grown-up.
- G4 pass: diamond trails along the whole path, arcs over walls show Islay's spin, 10 s idle arrow,
  wall hint from M1b.
- G6 partly: there is something nice every few seconds, but a fast run is short. A bot holding right
  and dashing finished in 22 s, and Islay jumping all the way took 36 s. A toddler exploring and
  swapping heroes will take longer, but probably about 1 minute, under the 2–4 minute target.
- G7 pass: soft dings (peak 0.4 of the 0.3 cap), slow shimmer, confetti falls gently.
- G8 pass: 1500-press mash across Level and Celebrate, no errors, the game kept running.
**Must fix:** none.
**Should fix:** make L01 longer (or add L02) to reach 2–4 minutes once kids have played it and we know
what they enjoy most; a proper diamond sprite and flag art in the Visuals play.
**Delights:** the ding scale on the speedway, the bounce pad up to the bonus shelf, the party.

## QA (2026-12-19)
Typecheck, 37 Vitest tests and build pass. Browser runs: Logan (dashing) finished with 94/144 diamonds,
walls smashed; Islay (spinning) finished with 41/144, walls left standing. Bounce pad lands her on the
high shelf (feet at y 320). One-way platform: jumped up through and landed on top. Idle arrow shows after
10 s and hides on any key. Bug found and fixed: the fall-speed cap also capped upward speed, so bounce pads
couldn't reach the shelf; now only falling is capped.

## Fix (2026-12-19, grown-up playtest)
Logan couldn't reach the top 3 diamonds of the arc over the first crystal wall (they needed Islay's
Star Spin). Not intended. The arc is now one row lower, and a new test checks that **every diamond can be
reached by both heroes** with a plain jump or a bounce pad, so a toddler playing either hero never meets a
diamond they can't get.

## Decision (2026-12-19)
The grown-up is happy with L01's length as the learn-the-game first level. The 2–4 minute target applies
to later levels; L01 stays short.
