# 015: Lower routes (secret tunnels)

**Status:** Built, waiting for playtest. Serves B6 (speed), B10 (diamonds), Sonic-style layered levels.

## How it plays
- Every level has one secret tunnel under a speedway, with two holes in the ground. Drop down either one
  and you're in a dark tunnel full of diamonds, sometimes with a prize (a shield bubble in the Hills, a
  diamond magnet in the Workshop and the Volcano).
- **Unlocks after a first finish** (user, 2026-12-19): until a level has been finished once, the holes are
  plain ground and the tunnel's diamonds don't count, so "every diamond" is still possible first time.
  After that the holes are open, and the level-select map shows a little badge (a diamond over a down
  arrow) on that level. Finished levels are saved on this Mac (`cleared` in the settings). A bouncy mushroom at each end springs you back up, so you can go through either way and
  always get back to anything you missed (G1, G4).
- The camera glides gently down to show the tunnel and back up after (a slow up/down follow,
  `CAMERA.followLerpY`), so it's comfortable to watch. On the surface the view is exactly as before.

## How to build one
Wrap an ordinary flat section in `withTunnel(section, prize?)`: it adds 2 rows of surface with 4-wide
holes (legend `h`, ground until unlocked), 3 rows of tunnel with diamonds, a `^` one tile in from each end
and 2 rows of floor. It refuses if anything that needs ground stands over a hole. Then build the map with
`joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH)`. `lockTunnels()` makes the
first-time version.

## Tests
- The "climb BOTH ways" test now accepts a drop that's too high to jump only if a bounce pad stands at
  the bottom within 4 tiles of the edge.
- Every level must have at least 15 diamonds below the surface and a bounce pad out at both ends.
- Locked (first time): the surface is flat over the holes and nothing below counts.
- Still: the bottom 2 rows are solid everywhere (no pits), every diamond is reachable by a plain jump.

## Toddler Check
G1: no pits, never stuck. G3: the tunnel is dark-blue cave, not black, and full of sparkly diamonds.
