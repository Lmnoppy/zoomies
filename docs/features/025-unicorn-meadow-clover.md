# 025: Clover's Meadow, riding Thistle the unicorn

**Status:** Built 2026-12-22, waiting for the developer to look before it's pushed. Asked for by the developer: "a
level where we are in a meadow/forest and we are riding a unicorn", the last level of this stage. The unicorn is the
ride and a new rabbit friend needs the help; the developer approved the names **Thistle** (the unicorn, Scotland's
national animal) and **Clover** (the rabbit). Serves B6–B8.

## What it does
- **Level 7** after Zog's Asteroids (map 1–7).
- **Thistle** (`src/entities/Unicorn.ts`): white with a rainbow mane and tail, a gold horn and a wee tartan saddle,
  drawn in code. The hero sits on the saddle. She gallops when running (faster when dashing), tucks her legs in jumps,
  bobs with each stride and swishes her tail. Riding is visual only: the same HeroMotor, so jumps, dashes, Logan's
  crystal smash and Islay's Star Spin all work as normal. `LevelDef.ride = 'unicorn'`.
- **Clover** (`public/art/clover.svg`): a soft brown rabbit with long pink ears, a cream tummy, a white tail and a
  clover leaf by her ear. Her story (5 pages, recorded with the Alba voice): Thistle can gallop like the wind, and her
  4 babies are hiding in the bushes and won't come home for tea. A new story page shows the hero on Thistle.
- **The babies** (item kind `bunny`): four wee bunnies in different colours, each in a bush with only the ears and face
  peeking out. Finding one rustles the bush and fills a corner slot.
- **Clover's burrow** is the finish: a grassy half-dome hill with flowers, a round door and a big tree beside it. At
  the party the four babies hop about beside Clover.
- **Forest backdrop:** two rows of round trees between the meadow hills (`trees()` in Backdrop.ts).

## Toddler Rules
G1 the same safe ground and tunnels as other levels; G3 everything is friendly; G4 the idle arrow points to the nearest
baby; G5 bunnies in the corner slots; G7 gentle gallop bob only.

## Not done
- Thistle only appears in this level. Riding her elsewhere would be easy (`ride: 'unicorn'` on a level) if the kids ask.
