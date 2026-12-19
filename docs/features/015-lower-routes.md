# 015: Lower routes (secret tunnels)

**Status:** Built, waiting for playtest. Serves B6 (speed), B10 (diamonds), Sonic-style layered levels.

## How it plays
- In the Crystal Caves (level 2) and the Hills (level 4), the speedway has two holes in the ground.
  Drop down either one and you're in a dark tunnel full of diamonds (the Hills burrow also has a shield
  bubble). A bouncy mushroom at each end springs you back up, so you can go through either way and
  always get back to anything you missed (G1, G4).
- The camera glides gently down to show the tunnel and back up after (a slow up/down follow,
  `CAMERA.followLerpY`), so it's comfortable to watch. On the surface the view is exactly as before.

## How to build one
Draw the tunnel section 5 rows deeper than the others (2 rows of surface, 3 rows of tunnel, 2 rows of
floor, holes 4 tiles wide, a `^` one tile in from each end of the tunnel floor), then build the map with
`joinSections(deepen(SECTIONS, 5), LEVEL.rows + 5)`. `deepen()` adds rock under every other section.

## Tests
- The "climb BOTH ways" test now accepts a drop that's too high to jump only if a bounce pad stands at
  the bottom within 4 tiles of the edge.
- Each tunnel level must have at least 15 diamonds below the surface and a bounce pad out at both ends.
- Still: the bottom 2 rows are solid everywhere (no pits), every diamond is reachable by a plain jump.

## Toddler Check
G1: no pits, never stuck. G3: the tunnel is dark-blue cave, not black, and full of sparkly diamonds.
