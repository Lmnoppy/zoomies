# 031: Dress-up (choose a hat and a trail)

**Status:** Built, waiting for playtest. Asked for by the developer, 2026-12-24. Finishes "Not yet" in card 018. Serves B2, B4, B10.

## Goal
A kid can put on any hat or trail they've won, and see what's still to win.

## Controls
- **Map:** ↑ (W) steps up to the button in the top left corner (the hero in their hat, a star in their trail
  colour); Space opens it. ↓ (or ←/→) steps back to the path. Shown only when a player is chosen.
- **Dress-up:** ←/→ look along a shelf, ↑/↓ change shelf (hats, trails, green tick). The hero tries on whatever
  is framed. **Space puts it on** and saves it straight away. The green tick, or holding Esc, goes back to the map.

## What it shows
- Every treat from `TREATS`. Unlocked: bright tile. Worn: green tick. Still to win: dim, with a padlock and the
  diamonds still to find.
- "No hat" and the hero's own trail colour are always there, first on each shelf.
- Along the top: every diamond found, the bar to the next treat, and treats won out of all of them.

## Choices made
- **Unlock rules are unchanged** (a treat every 100 diamonds, cards 018 and 019), and so is the save format.
- A treat just won still goes on by itself at the party. Change it back in dress-up.
- One hat and one trail per player, worn by both heroes, as before.
- Looking is not wearing: leaving without Space keeps what was on.

## Code
`wardrobe` and `wear` in `Players.ts` (tested), `DressUpScene.ts`, the button in `MapScene.ts`. `drawHat`
(`HeroPicture.ts`) and `trailTint.ts` are shared with the levels, so the shelf always matches the game.

## Toddler Check
**Verdict: APPROVED.** G1: nothing is ever taken away; a padlocked tile just wiggles. G2: one key at a time.
G5: pictures, ticks and padlocks; words and numbers are for the grown-up. G7: no flashing, the hero runs on the
spot. G8: mashing can only change the hat or trail, never diamonds, scores or progress.
