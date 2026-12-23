# 028: Stage 2, trickier levels and tougher baddies

**Status:** Built 2026-12-23, waiting for the developer to try it. Asked for by the developer: "stage 2 should be a
slightly harder version of the current levels, more obstacles, stronger bad guys etc." Serves B4, B6, B7, B8, B9, B10, B12, B13.

## What it does
- **Eight levels again:** the same worlds, friends and rides, with new maps (`src/levels/S2L01` to `S2L08`), more steps,
  crystal walls, bridges and platforms, and more baddies. Notes: `docs/levels/S2-stage-two.md`.
- **Pots on their heads:** the baddies have pinched Big Morag's cooking pots. A bop, zoom or sword swipe knocks a pot
  off with a clang and leaves them dizzy and harmless for 2 seconds; the next one beats them. Big Bruno wears two. The
  magic sword still does the lot in one go.
- **Splash pools:** water to jump over. Fall in and you pop straight back out (never a pit, G1).
- **Everyone else, a bit tougher:** Captain Grumbleguts takes five bops; Grabbers are quicker; Dougie's eggs roll faster
  and further; Ember sneezes three bubbles; the space rocks drift quicker and there are more of them; the yeti throws more
  often and needs two ninja kicks (the first sends him sliding back along the snow).
- **Not harder on the heroes:** a bump costs the same as in stage 1. Hurting the heroes waits for stage 3.
- **Map:** each stage is a page, shown by one star or two. Walk right past level 8 to turn to stage 2, left past its
  level 1 to come back. 1–8 pick a level on the page you're on. Like stage 1, every level is open from the start.
- **Stories:** a short new one for each level, recorded in the friends' usual voices.
- Progress, high scores, treats and secret tunnels work as before, kept separately for each stage's levels.

Numbers: `STAGES` and `POTS` in `tuning.ts`. Rule for pots: `PotStack` in `encounter.ts` (tested).
Testing shortcut: `?stage=2&level=3`.

## Toddler Check
**Verdict:** APPROVED. G1 no new way to lose anything; pools pop you out; after a pot comes off, a baddie can't bump you
until you've stepped away. G2 same keys. G3 pots on heads are silly. G4 same arrows and diamond trails. G5 the pot
shows "one more bop"; stars show the stage. G6 one more section or so per level. G7 soft clang, no flashing. G8 mash-tested for 30 s.
**Watch for:** do the kids work out that a pot means another bop? Is any level too hard for the youngest?
