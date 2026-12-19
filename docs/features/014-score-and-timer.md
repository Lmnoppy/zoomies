# 014: Score and timer (Mega Drive style)

**Status:** Built, waiting for playtest. Serves B10 (diamonds), B6 (speed matters).

## How it plays
- A clock in the top middle of the screen **counts up** (0:00, 0:01...). It never counts down and never
  ends a level (G1): it only adds bonus points.
- At the party, a score pill counts up each bonus with soft ticks, then the running total (★):
  - Diamonds: 100 each.
  - Time bonus: 10000 at or under par, 5000 under 1.5× par, 3000 under 2×, 1000 under 3×, otherwise 500
    (a slow run still scores; points only ever go up).
  - Friend helped home: 2000. Every diamond found: 5000.
- Par time is worked out from the level's length at full running speed × 2.2, plus 6 s per lost thing.
- The running score carries on level to level; the best score is saved on this Mac.

## Code
`src/systems/Score.ts` (plain TS, tested), all numbers in `SCORE`. HUD clock in `LevelScene.buildHud`;
tally in `CelebrateScene.showTally`.

## Toddler Check
G1: no countdown, no zero, no "you were slow". G5: icons first, numbers for the grown-ups.
G7: count-up ticks are soft dings, nothing flashes.
