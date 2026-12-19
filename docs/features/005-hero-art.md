# 005: Early art for Logan and Islay

**Status:** Built, waiting for playtest.

## Goal (from the toddler's view)
"That's ME zooming! Logan has red spiky hair and a tartan scarf. Islay has big curls, a star clip
and a tartan cape that flaps when she runs."

## What changed
- Both heroes are drawn in code (`src/entities/HeroPicture.ts`): big round heads, big eyes, rosy
  cheeks, a smile. Same size and shape for both, so neither is "better" (G6).
  - **Logan:** red spiky hair, blue jumper, blue-green tartan scarf, white trainers with a lightning mark.
  - **Islay:** dark brown curls with a gold star clip, pink jumper, purple-pink tartan cape, pink trainers.
- **Poses:** idle (breathing, blinking), run (legs and arms swing), jump (arms up), fall (arms out),
  dash (leans forward, scarf or cape streams back). Star spin and squash still work on top.
- **Used everywhere:** the level, title screen, hero picker, party screen, and a new round corner badge
  that swaps with Tab/1/2 (it replaces the coloured square).
- The physics box is unchanged (48×72), so all jumps and level tests stay the same.

## Skills used
`game-feel` (squash and lean stay on the picture, never the physics body), `phaser-core`
(containers, Graphics, scene UPDATE events cleaned up on destroy).

## Assets
No files: all art is drawn with Phaser Graphics in code, so there is nothing to credit or license (A1–A3).

## Done when
- [x] Both heroes drawn, same size, readable at game size and at picker size.
- [x] Poses follow the motor state; corner badge follows swaps.
- [x] Typecheck, 50 tests, build; browser check of title, picker, level (jump, dash, swap), party.
- [x] Toddler Check (below).
- [ ] Kids have played it.

## Toddler Check
- G1 no fail states: unchanged. G2 big and clear: heroes are bigger-headed and easy to spot.
- G3 no scary bits: friendly faces, soft colours, no fast flashing. G4 instant feedback: poses react
  the same frame as the keys. G5 no reading: the corner badge is a picture of who is playing.
- G6 both heroes equal: same size, same detail. G7/G8 keyboard only, Esc hold still quits.
- Motion comfort: no new camera movement; the flutter and leans are gentle.

## Playtest fixes (2026-12-19)
- Logan's scarf tail is about twice as long, with a fringe, so it streams out when he runs.
- Facing left, both heroes now lean forward (the lean was mirrored the wrong way).
- The shadow stays on the floor under the hero and shrinks and fades as they jump higher
  (`src/systems/groundBelow.ts`, tested). It is kept in the caves, a little softer, because it shows
  toddlers where they will land.
- Islay's Star Spin float now has a flying pose: she leans forward into it, front arm reaching ahead,
  legs trailing with a little kick, a gentle bob, and her cape (now with a flared hem) stretches out
  and ripples behind her. Before, she tilted back and looked like she was skidding.
