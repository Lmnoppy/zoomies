# 011: The Grabbers

**Status:** Built, waiting for playtest. From GAME_DESIGN (Captain Grumbleguts & the Grabbers) and storyboard panel 4.

## How they play
- Legend `g` in a level map. One in Black Hole Meadow (level 1), one at Morag's Workshop (level 3).
- A Grabber (the storyboard's masked, stripy-jumpered sneak with a sack) tiptoes back and forth.
  When it's on screen and spots a diamond lying nearby on the ground, it tiptoes over and pops it in
  the sack. Little diamonds over its head show how many it has (up to 3). With a full sack it sneaks off
  to the far end of its patch and peeks back at the hero.
- **Touch a Grabber in any way** (bump, bop, dash, swipe): it slips on a banana skin, spins, bumps
  down, spills every diamond (bouncy, grab-again ones), giggles and runs away for good.
- A Grabber never hurts or knocks back the hero and never takes diamonds the hero already has (G1).
- They only nick diamonds while you can see them do it, so it never feels unfair.
- They're slow (70 px/s, 100 when sneaking; the heroes run at 320), so a toddler always catches up.
  Settings in `GRABBERS` (tuning.ts).

## Code
`src/systems/GrabberRunner.ts` (a small state machine per Grabber: wander, fetch, sneak, caught);
the level scene's `scatter()` throws the spilled diamonds. Tests check every Grabber stands on the
ground away from the start and has diamonds within reach.

## Skills used
`platformer` (patrol ranges), `game-feel` (the banana slip).

## Toddler Check
G1: can't lose anything you've collected. G3: goofy, a banana slip and a giggle. G7: no flashing.
