# 027: The Snowy Mountains and the yeti

**Status:** Built 2026-12-23, waiting for the developer to try it before it's committed and pushed. Asked for by the
developer: "one final level before stage 2 ... in the snowy mountains, where a bad yeti is throwing snowballs at us and
we need to dodge them; he is throwing them at our friends from previous levels, hidden behind cover. We make our way
forward, and when we get close we do a ninja kick to disable him. He has pointy teeth and is hairy." Serves B4, B6, B7, B8, B12, B13.

## What it does
- **Level 8**, the last of stage 1 (map 1–8). No quest door: the yeti stands between you and the flag.
- **The yeti** (`public/art/yeti.svg`, `yeti-dizzy.svg`, our own art): big, shaggy, pointy teeth, cross eyebrows, and a
  daft tartan bobble hat so he's cheeky, not scary (G3).
- **Far away first (2.5D):** he starts as a wee figure on a peak in the distance and gets bigger as you get nearer. His
  snowballs fly out of the background, growing as they come, and a shadow on the ground shows where each will land.
- **Close up** he stands on the path and rolls big slow snowballs along the ground to jump over.
- **He takes turns:** a friend's wall, then the hero. A hero who stands still is never the target of a lob.
- **Friends:** Wisp, Morag, Dougie, Ember, Zog and Clover duck behind snow walls. Reach one and they pop up with a heart
  and light up in the corner. They're on the path, so nobody can be missed. Behind a wall you're safe too.
- **Hit by a snowball:** a soft bump and 3 diamonds to grab again. A shield pops instead; zooming smashes the ball.
- **The ninja kick:** near him the hero puts on a red ninja headband and the Space and Shift keys show overhead. Any jump
  or zoom does the kick. Press nothing and it happens by itself after 2 seconds. One kick: he plops down in the snow,
  dizzy, with a snowball on his own hat, and everyone comes hopping to the flag.
- **Party:** all six friends dance. The score has the friend bonus.
- **Story:** 5 pages by the storyteller, recorded with the Alba voice.

Rules: `src/systems/snowballs.ts` (tested). Drawing: `src/systems/YetiRunner.ts`. Numbers: `YETI` in `tuning.ts`.
Map legend: `H` a hiding friend, `Y` the yeti.

## Toddler Check
**Verdict:** APPROVED. G1 a hit costs 3 diamonds to regrab, and nothing is ever lost for good. G2 same keys, no timing.
G3 goofy face and a silly defeat. G4 the idle arrow points to the yeti, then the flag; the kick can't be missed. G5 pictures
only. G6 a friend every few seconds. G7 slow snow, slow balls, no flashing or shake. G8 mash-tested for 30 s.
**Watch for:** does the face, with its pointy teeth, worry the youngest?
