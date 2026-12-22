# 019: Captain Grumbleguts and hat treats

**Status:** Built, waiting for playtest. From GAME_DESIGN (the Grabbers' boss) and card 018's "Not yet" (hats). Serves B7, B10.

## Captain Grumbleguts (level 3, Morag's Workshop)
- A big, grumpy Grabber in a gold-trimmed captain's hat, pacing in front of his sack of nicked diamonds
  (legend `G`, at most one per level).
- **Three bops and he gives up.** A bop is jumping on him, dashing into him, or a sword swipe. Each bop
  spills 10 diamonds from his sack, pops his hat up, and leaves him dizzy (stars circling) for a moment,
  so one landing never counts twice. He paces a little quicker after each bop, always far slower than the heroes.
- On the third bop he slips on a banana, the sack bursts (30 diamonds), his hat flies off, and he waddles
  away giggling. He never comes back.
- **He never hurts.** Walking into him does nothing at all: no knock-back, no lost diamonds (G1, G3).
- Tuning: `BOSS` in `tuning.ts`. Logic: `BossFight` in `src/systems/boss.ts` (tested); drawing and
  touches: `BossRunner.ts`.

## Hats (diamond treats)
- Treats now alternate trails and hats, one every 100 diamonds: mint trail, **tam o' shanter**, pink trail,
  **crown**, gold trail, **party hat**, purple trail, **wizard hat**, ice trail, rainbow trail (`TREATS.order`).
- The newest hat goes on by itself and is worn on every picture of the player's hero: in the level, the HUD,
  the map, the hero pick, the players page, the scores page and the party.
- At the party a won hat is shown on a big picture of the hero ("New hat!"), and the dancing hero puts it on.
- Drawn in code like the heroes (A1). Save data gains `hat`; old saves load with none.

## Toddler Check
G1: the Captain can't hurt, and bops are generous (any of three ways). G3: silly, never scary (banana slip,
giggle). G5: dizzy stars show it worked; no numbers. G7: no flashing, no screen shake.
