# 004 M5: Wisp's lantern quest (greybox)

**Status:** Built (greybox), waiting for playtest.

## Goal (from the toddler's view)
"Wisp the friendly ghost lost five lanterns in the crystal caves. I zoom around and find them all, and
each one makes the cave brighter. Then Wisp's door opens and we have a party!"

## How it feels
- **Level 2, Crystal Caves** comes straight after the Meadow's party. A soft lavender cave with
  glowing crystals: dim-ish but never dark (G3).
- **Wisp** (white ghost, tartan bonnet) waits near the start. When you reach Wisp, a picture bubble
  shows five empty lantern shapes and Wisp's little house: "find these, then go home". No words (G5).
- **Wisp follows you**, floating gently behind your hero, and says a soft "woo" when you find a lantern.
- **Lanterns:** five, placed on the way (one on a platform, one after a crystal wall, one on a bouncy
  high shelf, one on top of the cave steps, one between two walls). Each found lantern flies to the
  corner where five lantern slots fill up, the cave gets a little brighter, and a warm chime plays.
- **Wisp's home door** at the end shows five lantern holes. With all five, it glows and swings open:
  touch it for the party, with Wisp dancing too. Reach it early and Wisp shows the bubble again with
  the missing lanterns, and the big arrow points to the nearest one.
- **No timer.** The original idea had lanterns flickering out; that would be a way to fail, so the
  lanterns simply wait for you (G1).

## Controls
No new keys.

## Brief items
B8 (friendly ghost), B9 (a quest needing speed and jumps), B10 (diamonds), G1, G4, G5, G6.

## Done when
- [x] Quest rules in a tested class (`LanternQuest`): count, done, nearest missing lantern.
- [x] Map tests: 5 lanterns, every lantern and diamond reachable by both heroes, no pits.
- [x] Meadow → party → Caves → party → title.
- [x] Typecheck, tests, build; browser run with both heroes; mash test; Toddler Check.
- [ ] Kids have played it.

## Tasks
1. Plan, Design and Level plays: this card, `docs/levels/L02-crystal-caves.md`, GAME_DESIGN update.
2. Gameplay play: `LanternQuest`, Wisp entity, lanterns, door, HUD slots, cave backdrop, level order.
3. QA and Toddler Check.

## Skills used
`phaser-core` (passing level index and results between Level and Celebrate, one runner object per
level), `phaser-arcade-physics` (overlap zones for lanterns and the door), `platformer` (lantern and
diamond reach checked by a test for both heroes), `game-feel` (small tier: lantern pop, Wisp wiggle,
door swing, the cave brightening).

## Toddler Check (2026-12-19)
**Verdict:** APPROVED.
- G1 pass: no timer, no way to lose a lantern; a shut door just makes Wisp remind you.
- G3 pass: the cave starts only slightly dim (22%) and brightens to full; Wisp is round, white and smiley.
- G4 pass: Wisp's bubble shows what's missing; the big arrow now points to the nearest missing lantern,
  even backwards, and appears straight away when you bump a shut door.
- G5 pass: bubble is all pictures (lanterns, arrow, house); corner slots are lantern icons.
- G6 pass: two parties in a row (Meadow, then Caves with Wisp dancing).
- G8 pass: 1200-press mash in the caves, no errors.
**Should fix later:** the bounce pad launches straight up, so you land on the left end of the shelf and
need to walk right to the lantern; fine, but a slight forward push might feel nicer.
**Delights:** each lantern making the cave brighter; Wisp floating after you; the door swinging open.

## QA (2026-12-19)
Typecheck, 48 Vitest tests and build pass (map rules now run on every level). Browser runs: Wisp's
bubble shows on meeting; touching the shut door shows the bubble and a backwards arrow; all 5 lanterns
found as Logan (pad shelf, steps, walls smashed), door opened, party with Wisp; Islay spun over the
wall to the last lantern. Meadow party → Caves; Caves party → title.

## Fix (2026-12-19, grown-up playtest)
One diamond in the arc over the first cave wall sat inside the crystal wall, so only Logan (smashing)
could get it. Removed it (the arc now has a gap over the wall; 90 diamonds). The map test now fails if
any diamond or lantern touches a solid block or a crystal wall, on every level.
