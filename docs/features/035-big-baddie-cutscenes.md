# 035: The big baddies speak, wee cutscenes in the game

**Status:** Built 2026-12-24, waiting for the developer to try it. Asked for by the developer: the game pauses and the big
main baddies (not all of them) say something brief. Serves B4, B7, B8, B10, B12.

## What it does
- When a big baddie first comes into view, black bars slide in, everything else waits, and they say one short line while
  something silly happens to them. The hero answers, and play goes on from the same spot with a safe moment.
- About 7 to 8 seconds, once each time the level is played. Space skips to the next bit (not in the first moments, so mashing
  doesn't lose it). It always ends by itself.

| | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|
| Captain Grumbleguts (level 3) | Slips on his own banana skin | His tummy rumbles | Somebody turns the light down |
| Big Bruno (level 5) | Stomps, and a pot lands on his head | Shows off his helmet | Needs a wee sit down |
| The yeti (level 8) | Hops from one cold foot to the other | His own giant snowball rolls over him | Sad: nobody invited him to the party |

- Every time the yeti is beaten he asks for a cuddle, with hearts.
- All three come to the very last party (stage 3's level 8).
- Words: `src/config/talks.ts`. Scenes and gags: `src/systems/CutScene.ts`. Timing: `TALK` in `tuning.ts`.

## Sounds and voices
Sounds are the game's own (`Sfx.ts`): slip, tummy, roll, sniff, and for the story (card 034) hic, star pop, diamond shower, burp, mend.
Voices: `node scripts/make-voices.ts talk` (standard) and `node scripts/make-elevenlabs-voices.ts make talk` (private, this Mac only).

## Toddler Check
**Verdict:** APPROVED, to be confirmed by a playtest. G1 nothing can bump the hero while someone talks, and nothing is lost.
G2 no new keys. G3 silly, not scary, and friendlier each stage. G4 ends by itself. G5 voice, bubble and acting. G7 the light dims and
comes back slowly, no flashing, no shake. G8 the Space that skips isn't also a jump.
**Watch for:** do they laugh, or do they want to get on with it?
