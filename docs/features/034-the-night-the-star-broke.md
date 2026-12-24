# 034: The Night the Star Broke, the big story

**Status:** Built 2026-12-24, waiting for the developer to try it. Asked for by the developer: a story that joins the
whole game together, told by a narrator, with small animations and a bit of space learning. Serves B4, B8, B9, B10, B12.

## What it does
| Part | When | Space fact |
|---|---|---|
| Opening: the star beside the black hole hiccups and bursts into diamonds; the crash wakes the baddies and frightens the yeti | Before stage 1's map | Not even light can get out of a black hole |
| Another burst: the black hole burps, the baddies come back, the Captain wants every diamond | Before stage 2's map | Black holes can burp |
| Friends together: the baddies fight back, and the friends you helped now help you | Before stage 3's map | Astronauts, and their breakfast, float |
| Ending: the yeti was only frightened and the Captain is scared of the dark; the star is mended and he gets a night light | After the party for stage 3's level 8 | The stars are there in the daytime too |

- Each player sees a part once, the first time they reach that map. **B on the map** (the storybook, top right) tells it again.
- Pages turn by themselves when the narrator finishes. Space or → turns now, ← goes back, holding Esc skips to the map. The
  last page goes on by itself.
- A wizard on a wee cloud (`public/art/wizard.svg`, our own drawing) tells every part. The opening is out in space beside the black
  hole, and the diamonds fall from the star down to the planet (the developer's feedback, 2026-12-24). He tells level 1's story too.
- Drawn with the game's own art, one wee animation per page (`TaleScene.ts`). Words: `src/config/tale.ts`. Timing: `TALE_SHOW`.
- Level 1's own story lost its introduction, since the opening now does that job.
- Which parts a player has heard is kept with the stories they've heard (`tale-open` and so on), so old saves just get the
  opening the next time they reach the map.

## Voices
`node scripts/make-voices.ts tale` (standard) and `node scripts/make-elevenlabs-voices.ts make tale` (private, this Mac only).

## Toddler Check
**Verdict:** APPROVED, to be confirmed by a playtest. G2 one key, or none. G3 the baddies wake up sleepy and the yeti is only
frightened. G4 never waits for a key. G5 pictures and voice. G6 27 to 44 seconds a part. G7 slow movements, no flashing: the star
fades as it bursts. G8 mashing turns one page at a time.
**Watch for:** is the opening (about 40 seconds) too long? Do they ask to hear it again?
