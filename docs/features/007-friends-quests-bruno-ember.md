# 007: Morag, Dougie and Ember's quests, and Big Bruno (greybox)

**Status:** Built (greybox), waiting for playtest. Built while the developer was away (2026-12-19).

## Goal (from the toddler's view)
"Every friend lost something. I zoom about finding it, bring it home, and they come to my party."

## What's new
- **One quest system for every friend** (`FriendQuestRunner`, rules in `FetchQuest`, tested): the friend
  shows a picture bubble (the lost things → their home), the corner slots fill up, the home opens when
  everything is found. Wisp's lanterns (level 2) now run on it too.
  - Wisp floats after you. Morag, Dougie and Ember do a happy hop away and wait by their home.
- **Level 3, Big Morag's Workshop** (mountains, warm sand): 4 tools (hammer, spanner, brush, cog), two
  **wobbly rope bridges** (they sway to look, but landing is always solid), wolves, **Big Bruno the orc**,
  a shield and a sword. Big Bruno is a big round orc in a kilt: bop, dash or sword-tickle him and he laughs
  until he sits down. His stomps are a bounce, no screen shake (motion comfort).
- **Level 4, Dougie's Hill** (green hills, the loch at the far end): 4 eggs on the ground. Each one rolls
  away when you get close, slower than you run, and stops to wait before a hill or the nest. A wolf, a
  sleepy zombie, a bounce pad and a magnet.
- **Level 5, Ember's Volcano** (soft peach sky, a round volcano puffing white clouds): Ember is a little
  fire dragon with a cold (red nose, tissue). She shows you 3 warm honey drinks, then hops home. Near her
  home she sneezes soft round fire puffs that roll slowly along the ground: jump over, dash through, or let
  a shield pop. A puff is a normal bump (hop back, spilled diamonds to grab). With all 3 drinks she's all
  better (big smile), the sneezes stop, and she joins the party. Skeletons, a zombie, Big Bruno, two shields
  and the magic sword.
- The party now shows whichever friend you helped. After level 5 the game goes back to the title.

## Not in yet (later)
Captain Grumbleguts and the Grabbers; Morag's fear of tiny things; Dougie's bagpipes; real art; music.

## Skills used
`platformer` (level layout: climbable heights, bridge spacing), `phaser-core` (scene data to the party
scene), `game-feel` (egg roll and wobble, puff squash, bubble pops).

## Done when
- [x] Map tests for all 5 levels: no pits, 80+ diamonds, every diamond, item and power-up reachable by both
      heroes with a plain jump or a pad, nothing inside blocks, baddies on the ground away from the start,
      3–5 lost things and a friend in every quest level.
- [x] Browser playthrough of levels 2–5 to each friend's party; egg rolling, sneezes and Ember getting well
      checked; mash test.
- [x] Typecheck, 98 tests, build.
- [ ] Kids have played it.

## Toddler Check
- G1: nothing times out; eggs stop and wait; sneeze puffs only spill diamonds you can grab again.
- G2: no new keys. G3: Bruno laughs, Ember is poorly not angry, puffs are soft round clouds.
- G4: the arrow points to the nearest missing thing, then home. G5: bubbles and slots are pictures.
- G6: something nice every few seconds; every level ends in a party with the friend.
- G7: no screen shake anywhere; the slowest, softest wobbles. G8: mash test passed.

## Change (2026-12-19): no fire
The developer asked to leave fire out for now. Ember's sneezes are now soapy bubbles (one low, one
higher) that float towards you; touching one pops it with a little boing upwards. Nothing is lost.

## Fix (2026-12-19): picked-up things vanish
Tools, eggs, lanterns and drinks now pop, float up and disappear when picked up (they show in the
corner slots instead). Tested in `FetchQuest.isShown`; checked in levels 2–5. Sneeze bubbles made bigger.
