# 024: Space level, Zog's Asteroids

**Status:** Built 2026-12-22, waiting for a playtest. Asked for by the developer: a level in space near the black
hole, the hero in a rocket "like those amusement rides" with their head in a glass dome, and a friendly alien who
needs help near asteroids. The developer named him **Zog** and asked for him to look like a lizard. Serves B6–B8, B12.

## What it does
- **Level 6** comes after Ember's Volcano on the map (1–6 or ←/→).
- **The rocket ride** (`src/entities/Rocket.ts`): a chunky fairground rocket in the hero's colours, with a white nose
  cone, a gold star, fins and a gently flickering flame. The hero sits inside; only their head (and hat) shows under
  the glass dome. Tab swaps hero and repaints the rocket.
- **Flying** (`src/systems/RocketMotor.ts`, tested): no gravity. Arrows or WASD fly any way (Space is up as well),
  easing in and out like a fairground ride. Shift is a big zoom forward. Numbers in `ROCKET` (tuning.ts).
- **Space rocks** (`src/systems/AsteroidRunner.ts`): lumpy cratered asteroids that drift slowly up and down and turn.
  Bumping one is harmless: a soft boing, the rock squishes, and the rocket bounces away and glides over or under it,
  so holding an arrow never leaves you stuck. Nothing is lost (G1). Numbers in `ASTEROIDS`.
- **Zog** (`public/art/zog.svg`): a wee turquoise space lizard with big eyes, glowing antennae, orange spots, a pink
  crest, a curly tail and a star belt buckle. His story (5 pages, recorded): he came to see the black hole, bumped his
  saucer on the rocks and lost his 3 star sparks. A new story page shows the hero in their rocket.
- **His saucer** is the finish: a silver saucer with a glass dome and coloured lights, on three legs on a big flat rock.
  The hatch stays shut until all 3 sparks are found. The finish reaches from top to bottom, so you can't fly past it.
- **Voice:** Zog's 6 clips use the northern English voice (CC BY-SA 4.0, credited in LICENSE), played faster and higher
  so he sounds like a cheeky wee alien (`VOICE_STYLE.zog`).

## Toddler Rules
G1 nothing to fall off and rocks are harmless; G3 Zog and the rocks are friendly; G4 the idle arrow points to the
nearest spark; G5 sparks show in the corner slots; G7 slow drift and gentle flame, no flashing or shake.

## Not done
- No secret tunnel in this level (nothing to tunnel under).
- Not playtested with the kids yet: rocket speed (`ROCKET.speed`, `ROCKET.climb`) is the first thing to tune.
