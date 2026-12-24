# 033: Stage 3, baddies that hit back and friends to the rescue

**Status:** Built 2026-12-24, waiting for the developer to try it. Asked for by the developer: "stronger baddies that
hit back and can damage the player", with the zoom bar they chose on 2026-12-23. Serves B4, B6, B7, B8, B9, B10, B12, B13.

## What it does
- **Eight levels again**, harder than stage 2 (`src/levels/S3L01` to `S3L08`), on a third map page with three stars and
  a red evening sky. Walk past stage 2's level 8 to get there. Notes: `docs/levels/S3-stage-three.md`.
- **The zoom bar:** five lightning bolts under the clock. A bump or a throw takes one, Big Bruno and the Captain take
  two. Every 20 diamonds win one back. A shield bubble still soaks up the first hit. Diamonds are never dropped here.
- **Baddies hit back**, always in the same order: a "!" sign while they stop and wiggle, the move, then a rest.
  | Who | Move |
  |---|---|
  | Wolf | Pounces |
  | Skeleton | Lobs a bone |
  | Zombie | Lobs its pillow |
  | Big Bruno | Stomps up a low dust wave each way: hop over it |
  | Captain Grumbleguts | Lobs banana skins |

  Zooming bursts anything thrown, blocks stop it, moving on dodges it, and a bop in time cancels it.
- **Tougher too:** zombies wear two pots and Big Bruno three, the Captain takes six bops, the yeti three kicks and his
  snowballs cost a bolt. Glowing orange space rocks are hot and cost a bolt; grey ones only nudge you. Ember's sneezes
  stay harmless: friends never hurt you.
- **Friend rescue:** out of bolts, the hero sits down, dizzy, stars round their head. Everything else stops, the clock
  too. A friend hops in with a hug, a piece of shortbread and a kind word, the bar fills up, and off they go from the
  same spot with everything they've collected and 3 seconds when nothing can bump them. It takes about 4 seconds. The
  friends take turns; the one waiting at home in that level stays there. With no floor to stand on, or in space, it's Wisp.
- **Stories and rescue lines** recorded in the friends' usual voices. The first story explains the "!", the bolts and the rescue.
- Stages 1 and 2 play as before. Saved players are untouched; stage 3 is scored separately and open from the start.

Numbers: `STAGES[3]`, `ZOOM`, `RESCUE`, `HITBACK` in `tuning.ts`. Rules (tested): `ZoomBar.ts`, `hitBack.ts`.
Testing shortcut: `?stage=3&level=1`.

## Checked by machine (2026-12-24)
A bot ran every level start to finish; it was lifted to the friends' lost things it had run past, since it can't climb (the
map tests check they can all be reached). Just running and hopping cost 1 to 7 bumps a level and at most one rescue.
318 forced rescues at random spots (ground, ledges, pools, space, on Thistle) all ended with a full bar and nothing lost.

## Toddler Check
**Verdict:** APPROVED, to be confirmed by a playtest. G1 no game over, nothing lost, carry on from the same spot. G2 same
keys. G3 bones, pillows, banana skins; the rescue is a cuddle. G4 same arrows and diamond trails. G5 bolts and "!" are
pictures. G6 same length as stage 2 plus a bit. G7 soft sounds, no shaking or flashing. G8 mashed for 30 s and more on every level.
**Watch for:** do the kids notice the "!"? Is the sit-down upsetting, or do they run into baddies on purpose for the biscuit?
