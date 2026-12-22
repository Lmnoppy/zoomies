# 018: Diamond treats (new trail colours)

**Status:** Built, waiting for playtest. From GAME_DESIGN core rules ("100 diamonds = extra treat"). Serves B10.

## How it plays
- Every diamond a player picks up counts towards their next treat, added up across all their games.
- Every 100 diamonds earns a new dash-trail colour: mint, pink, gold, purple, ice, then **rainbow**
  (slowly drifts through all the colours, a smooth blend, never a flash: G7). The newest one switches on
  by itself, for both heroes.
- At the party a small bar under the score fills towards the next treat, with the diamonds still to go.
  When a treat is earned, a big star in the new colour pops up with a swirl of puffs and a "woo".
- All colours are from the storyboard palette (A4). Order and timing are in `TREATS` (tuning.ts).

## Code
`addGems`, `treatsFor` and `toNextTreat` in `src/systems/Players.ts` (tested). Player save data gains
`gemsEver` and `trail`; old saves load with 0 and no trail. `LevelScene.trailColour()` and
`CelebrateScene.showTreat()`.

## Not yet
Choosing an older trail or hat again (the newest is always on). Hats were added in card 019.

## Toddler Check
G1: treats are only ever earned, never lost. G5: a star and a colour, no reading needed. G7: no flashing.
