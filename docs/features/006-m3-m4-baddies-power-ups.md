# 006 M3 + M4: Baddies and power-ups (greybox)

**Status:** Built (greybox), waiting for playtest.

## Goal (from the toddler's view)
"Silly baddies walk about. I zoom through them or jump on their heads and they turn into puppies, fall
apart giggling or go to sleep. I find a shield bubble, swords that get bigger, and a magic sword that
turns everyone into flowers!"

## Baddies (M3)
| Baddie | Where | Walk | Beaten |
|---|---|---|---|
| Wolf (the Howlers) | Meadow ×3 | Trots back and forth | Turns into a puppy, wags and trots away |
| Skeleton (Rattlebones) | Caves ×3 | Wobbles | Bones tumble out giggling, pops back together backwards, wanders off |
| Zombie (Snoozombies) | Caves ×3 | Very slow, sways | Curls up asleep with a "z z z" bubble |

- **Beat one:** dash into it (super speed always wins), land on its head (you bounce up), or get close
  with a sword (it swipes by itself: no attack key, G2).
- **Bumped (G1):** the shield pops if you have one. Otherwise a little hop back, up to 10 diamonds
  spill out to grab again (they never vanish), then a short safe moment with a gentle pulse
  (2.5 times a second, under the G7 limit). No lives, nothing lost for good.
- Baddies walk at most 4 tiles each way and stop at walls and bounce pads. None start near the hero.

## Power-ups (M4)
| Power-up | What it does | How long |
|---|---|---|
| Shield bubble | A see-through bubble; takes one bump with a pop | Until bumped |
| Sword | Wooden → iron → crystal: each one is longer and swipes from further away | The whole game |
| Magic sword (Claidheamh Draoidheil) | Gold star sword; a sparkly wave turns every baddie on screen into a flower, every 1.5 s | 15 s, one in the caves |
| Diamond magnet | Diamonds nearby fly to you | 10 s |

Corner icons (top right) show what you have; timed ones have a shrinking ring instead of numbers (G5).
A new game starts with no sword; the Meadow has the wooden sword and the Caves the next two.

**Left for later:** speed boots (faster running could bring back the motion blur that gave a headache,
so they wait for a calm version), fire/water bubbles (with Ember), the Grabbers, Big Bruno and Ember.

## Controls
No new keys.

## Skills used
`phaser-arcade-physics` (dropped diamonds as a pooled physics group with bounce; overlaps vs colliders),
`game-feel` (bop bounce, swipe arc, squash pops), `platformer` (stomp rule: falling and feet near the top).

## Done when
- [x] Rules in tested classes: `Powers`, `encounter.ts` (touch result, swipe reach, patrol), `DiamondBag.drop`.
- [x] Map tests: baddies on the ground, away from the start, never walking into walls or pads;
      every power-up reachable by both heroes and not inside a block; one magic sword at most, not in level 1.
- [x] Typecheck, 74 tests, build; browser check of bump, bop, sword swipe, dash, shield, magic, magnet; mash test.
- [x] Toddler Check (below).
- [ ] Kids have played it.

## Toddler Check
- G1: no losing; bumps only spill diamonds you can grab again. G2: no new keys; swords swipe by themselves.
- G3: wolves become puppies, skeletons giggle, zombies nap, magic makes flowers. Nobody is hurt.
- G4: baddies never block the way for long (they patrol small areas; dash goes straight through).
- G5: power-ups and timers are pictures. G6: something nice happens at every baddie.
- G7: the safe pulse is under 3 per second; the magic wave is a soft gold ring. G8: mash test passed.
