# 009: Friends and baddies from the storyboard

**Status:** Built, waiting for playtest.

## What changed
The friends and baddies now use the storyboard's own character pictures (rule A4), instead of the
greybox shapes. Each was exported from the storyboard canvas's Sprite frame as an SVG into `public/art/`
(Wisp, Big Morag, Dougie, Ember with and without her sniffle, Howler wolves, Rattlebones, Snoozombies,
Big Bruno, plus the puppy and flower they turn into). `src/entities/storyArt.ts` loads them and places
them with their feet on the ground. It's our own art from our own storyboard, so there's nothing to credit (A1).

- All the animations still work: wolves trot, skeletons wobble and fall apart (bones in the storyboard's
  bone colour), zombies sway and nap, Bruno stomps and sits laughing, magic makes flowers.
- Friends face left, towards the hero arriving. Ember's sniffle goes away when she's well.
- Touch boxes are unchanged, so every encounter plays the same.

## Not changed
The heroes keep their code-drawn bodies (the developer approved their animation); their colours already
follow the storyboard.

## Skills used
`phaser-core` (SVG loading in Boot's preload, image origins and flips).

## Toddler Check
G3: the storyboard's characters are round, smiling and goofy. G7: no new motion. Sizes read clearly next to the heroes.
