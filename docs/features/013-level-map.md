# 013: Level select map

> The look was replaced by the picture map in card 032. The controls are the same.

**Status:** Built, waiting for playtest. Serves B9 (levels), B4 (kids pick a favourite).

## How it plays
After picking a hero, a little planet map shows the five levels as round stops joined by a dotted path,
each with its friend (or a wolf for the meadow) and a big number. Every level is open.
←/→ (or A/D) walk the hero along the path, Space/Enter plays, and 1–5 jump straight to a level.
It remembers the last level played. Hold Esc to go back to choosing a hero (G8).
After the party, any key comes back to the map with the next level ready (user, 2026-12-19).
A level whose secret tunnel is open shows a small badge (a diamond over a down arrow).

## Code
`src/scenes/MapScene.ts`. Registry keys `lastLevel` and `score` (the score runs across levels and goes back to 0 when a hero is picked).

## Toddler Check
G5: pictures and numbers, no reading. G8: Esc needs a hold.
