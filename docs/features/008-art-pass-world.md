# 008: Art pass 1, the planet and the worlds

**Status:** Built, waiting for playtest. All art is drawn in code (no image files, nothing to credit, A1).

## What changed
- **The black hole (B12):** An Cuairteag Mhòr now looks like the Interstellar one, kept soft and calm:
  a halo of light, the glowing disk bent into a ring round the hole, a thin bright photon ring, and the
  flat disk crossing in front. The hole is deep indigo, never pitch black (G3). It only shimmers slowly
  (G7). Settings in `BLACK_HOLE` (tuning.ts); code in `src/systems/BlackHole.ts`. A shader can replace it later.
- **Clouds:** a new slow parallax layer of soft clouds (B13), behind the black hole.
- **Ground per world:** a rounded top layer with a wavy edge and speckled soil, plus little details:
  grass (Meadow), flowers (Dougie's Hill), crystal sprouts (Caves), pebbles (Workshop, Volcano).
- **Crystal walls:** a cluster of shiny faceted crystals instead of a plain box (same size to bump into).
- **Platforms:** rounded wooden planks with nails (crystal slabs in the caves). Bridges stay rope planks.
- **Bounce pads:** big pink spotty mushrooms.
- **Wisp:** a soft glow that breathes slowly.

## Not in yet
A real shader black hole; texture atlases; animation polish; music (next phase).

## Skills used
`phaser-core` (Graphics, containers, scroll factors for parallax), `game-feel` (slow, calm shimmer).

## Toddler Check
- G3: bright and soft everywhere; the black hole is indigo with a warm glow, not dark or scary.
- G7: nothing flashes; the shimmer is a 3 s fade and the glow breathes over 4 s.
- Collision boxes are unchanged, so every test and jump stays the same.

## Change (2026-12-19, developer's request)
Skies take the black hole's colours: soft lavender-indigo at the top fading to its warm golden glow at the
horizon, a little different per world, still light and bright (G3). Clouds are lit warm. The black hole is 10% bigger, then another 15%. Hills and grass shifted to the sky's palette (far hills hazy lilac, near hills warm sage, softer olive grass) in every outdoor world so nothing clashes.

## Friends' homes (2026-12-19)
Each friend's door now sits in a real home (`drawHome` in Friends.ts): Wisp's little castle tower with a
tartan banner (Caves), Morag's diamond workshop with a cog sign and chimney (Workshop), Dougie's straw hut
with nests and eggs (Hills), and Ember's round rock cave with a tartan blanket (Volcano). The door, its holes
and the touch area are unchanged.

## Back to the storyboard (2026-12-19, developer's request)
The developer noticed the Meadow "didn't feel right": the earlier light lavender-gold skies and the bigger
black hole had drifted from the storyboard. Everything now follows `docs/STYLE_GUIDE.md`, copied from the
storyboard canvas: the twilight indigo sky with stars, ringed planet and moon; the black hole at its exact
storyboard size and place; purple, teal and green hill bands; green floors and purple platforms with green
tops; purple flowers; and the dark HUD pills. The earlier sky and size tweaks are replaced by this.
Playbook rule A4 now says to follow the guide.
