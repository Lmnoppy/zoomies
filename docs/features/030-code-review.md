# 030: Code review and tidy-up

**Status:** Built 2026-12-24, waiting for the developer to try it. Asked for by the developer: a Sonar-style review (bugs,
clean-up, more tests). Serves B1, B4. The game should look and feel the same, apart from the fixes below.

## Bugs fixed
- **Saved players:** one damaged player no longer wipes everyone. Odd heroes, story lists and shared ids are put right on loading.
- **Blocked storage:** if the browser blocks saved data the game still starts, it just can't remember (`src/systems/storage.ts`).
- **Names:** accents and vowel signs that belong to a letter are kept.
- **Dropped diamonds:** the pool grows when it runs out, so none vanish. Captain Grumbleguts now spills all 30 at the end
  (card 019); only 20 could appear before.
- **Ember's bubbles** keep floating when the hero runs past her, instead of freezing.
- **Leaving a level** always stops the storyteller, and no longer leaves old listeners behind.
- **Music:** each end-of-level tune is unplugged when it's done, and a long freeze no longer plays the missed notes all at once.

## Tidied
- `LevelScene` is about 250 lines shorter: pictures in `entities/levelArt.ts`, the corner display in `entities/LevelHud.ts`,
  dust, sparkles and trail in `entities/HeroEffects.ts`.
- Story pictures are one small painter each in `scenes/storyPictures.ts`; lost things and homes likewise in `Friends.ts`.
- Shared once instead of copied: scene fades (`fade.ts`), frame time (`frame.ts`), star shape (`shapes.ts`), box overlap (`encounter.ts`).

## How it was checked
Old and new versions were played side by side with the same keys and clock: 50 seconds of all 16 levels, every story, menu and
party. The pictures matched exactly. Then ten runs of random keys: no errors.

## Toddler Check
**Verdict:** APPROVED. G1 is better: dropped diamonds can always be picked up again. G7 is better: no burst of notes.
G8 is better: damaged or blocked saves don't stop the game. G2 to G6 are unchanged.
