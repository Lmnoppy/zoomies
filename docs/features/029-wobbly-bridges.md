# 029: Wobbly bridges that stay tied on

**Status:** Built 2026-12-23, waiting for the developer to try it. Asked for by the developer: the bridges came off at
the ends and the hero floated over them. Serves B4, B12.

## What it does
- **Every wobbly bridge** (levels 3 and 4, both stages) now hangs between two posts. The ends are tied on and never
  move; the middle sags, sways slowly, and dips a wee bit more under the hero.
- **Feet on the planks:** the hero's picture follows the planks down and up as they walk, zoom or land.
- A rope handrail behind the hero, and a leg down to the ground or loch bed where an end has nothing beside it.

## How it works
The physics body stays flat and still, so landing and jumping are exactly as before. Only the drawing bends, and the
hero's picture is lowered by the same number. The curve is `bridgeDip` in `src/systems/bridges.ts` (tested); drawing is
in `BridgeRunner.ts`. Numbers: `BRIDGE` in `tuning.ts`.

## Toddler Check
**Verdict:** APPROVED. G1 can't fall through or be thrown off. G2 same keys. G4 posts show where a bridge starts and ends.
G6 slow, small sway, no camera movement. G7 no sound or flashing added.
