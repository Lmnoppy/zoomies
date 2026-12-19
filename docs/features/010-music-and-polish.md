# 010: Music (8-bit) and a little animation polish

**Status:** Built, waiting for playtest.

## Music
All synthesised in the browser (`src/systems/Music.ts`), so there are no files to load or credit (A1, A2).
The developer asked for an **8-bit** sound: a pulse-wave tune, a thin rippling arpeggio and a triangle-wave
bass, like an old games console, softened with a low-pass filter.
- **Title, hero pick and party:** "Zoomies Air", a slow, calm tune in 3/4.
- **Levels:** "The Zoomies Jig", a bouncy 6/8 jig; a touch slower in the Caves and the Volcano.
- **Level end:** a short bagpipe-style flourish with quick grace notes, then the calm air at the party.
The tunes are original (`src/systems/tunes.ts`), in D major with simple D, G and A chords.
Volume follows G7 (music 0.5, well under the sound effects); every tune fades in and out.
Tests check the tunes fill whole bars, end on D, stay out of shrill ranges, and pick matching chords.

## Animation polish
- Grabbing a diamond now gives a tiny four-twinkle burst as well as the pop (one soft burst, G7).
- Squash and stretch, landing dust and friends' happy hops were already in.

## Skills used
`game-feel` (pickup burst), `phaser-core` (Web Audio via the sound manager's context).

## Toddler Check
G7: music is quiet and soft, no sudden loud sounds; nothing flashes. G8: no new keys.
