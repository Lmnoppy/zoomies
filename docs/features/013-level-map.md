# 013: Level select map

**Status:** Built, waiting for playtest. Serves B9 (levels), B4 (kids pick a favourite).

## How it plays
After picking a hero, a little planet map shows the five levels as round stops joined by a dotted path,
each with its friend (or a wolf for the meadow) and a big number. Every level is open.
←/→ (or A/D) walk the hero along the path, Space/Enter plays, and 1–5 jump straight to a level.
It remembers the last level played. Hold Esc to go back to choosing a hero (G8).
Finishing a level still goes straight on to the next one (no menu in between).

## Code
`src/scenes/MapScene.ts`. Registry keys `lastLevel` and `score` (reset to 0 when a level is chosen here).

## Toddler Check
G5: pictures and numbers, no reading. G8: Esc needs a hold.
