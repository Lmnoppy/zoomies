# 032: A level map that looks like a map

**Status:** Built, waiting for playtest. Asked for by the developer, 2026-12-24 ("update the level select screen to be more like a map").
Replaces the round stops of card 013. Serves B2, B4, B5, B8, B12, B13.

## Goal
A kid sees the whole planet as a picture map, spots a favourite place, and runs there.

## How it feels
- **One winding road past eight places**, each on a patch of its own land: the mushroom meadow, Wisp's castle and
  crystals, Morag's workshop, Dougie's hut and loch, Ember's volcano, Zog's saucer in the craters, Clover's burrow in
  the woods, the yeti's snowy peaks. Whoever you'll meet stands beside it, and the homes are the ones in the levels.
- The hero **runs along the road** to the chosen place, which grows a little and gets a gold ring.
- After a party they run on from the level just finished to the next one. Turning to the other stage, they run in from the edge.
- The black hole sets behind the hills, at its usual size and place (A4).
- **Stage 2** is the same land with the castle sky's mountains on the horizon, and a cooking pot on the wolf.

## Controls
Unchanged: ←/→ (A/D) along the road, Space plays, 1–8 jump to a level, ↑ then Space for dress-up, → past level 8 for
stage 2, hold Esc to leave. The road always heads right, so → is always onwards.

## Choices made
- Everything on one screen: no scrolling map, so the whole journey shows at once and nothing slides about.
- Every level stays open. The number, tick, diamonds, %, gold for 100% and tunnel badge are all still there, smaller.
- Saved players aren't touched: the map only reads them.

## Code
`MAP` in `tuning.ts` (stops, road, pace), `src/systems/mapPath.ts` (the road as maths, tested), `src/entities/mapArt.ts`
(the drawing), `MapScene.ts`. Registry key `mapFrom`: the level to run in from, used once.
A new stage gets its own page. If its worlds are new, add them to `WHO`, `SCENERY` and `DETAIL` in `mapArt.ts`.

## Toddler Check
**Verdict: APPROVED.** G2: same keys, one at a time. G3: friendly places, bright land. G4: a road to follow. G5: pictures first;
the wee numbers are for the grown-up. G7: only slow pulses, and a run never lasts over 1.2 s. G8: mashing just changes where
the hero is heading.
**Watch for:** do the kids point at places by name? Is the diamond count now too small for the grown-up to read?
