# 020: Water and fire bubbles

**Status:** Built, waiting for playtest. From GAME_DESIGN power-ups ("Fire / water bubbles: immune to Ember's
puffs / swim in the loch"). Serves B9.

## How it plays
- **The loch (level 4, just before Dougie's nest):** a wobbly bridge over the water with a 3-tile gap.
  Running fast skips over the gap.
  - **Without the water bubble** the water is springy: splash in and you pop straight back out. Nothing is lost (G1).
  - **With the water bubble** (a blue bubble on the path just before the loch) you swim: you sink slowly,
    hold jump to swim up, and a jump near the top leaps you out. Little air bubbles rise from the hero.
    Twelve diamonds lie on the bottom.
- **The fire bubble (level 5, before Ember's home):** an orange bubble round the hero. Ember's sneeze
  bubbles just fizzle away on it, with no boing at all.
- Both bubbles last for the whole level, and a bump doesn't pop them (kinder than losing one mid-swim;
  GAME_DESIGN said "until hit", changed for toddlers). Their icons show in the top-right corner.

## Code
- Level legend: `v` water, `+` a diamond under water, `B` water bubble, `R` fire bubble (`parseLevel.ts`,
  `LevelData.water`). `lockTunnels` now only hides things inside a tunnel, so the loch diamonds count on the
  first play too.
- `WATER` in `tuning.ts`; `LevelScene.updateWater()` runs after the motor each frame (like a decorator).
- `Powers.water` / `Powers.fire`; bubbles and icons in `PowerUpRunner`; `FriendQuestRunner` takes a
  `fireProof()` check.
- Tests: the level tests treat water and ground-level bridges as a surface, and check the loch has its bubble first.

## Toddler Check
G1: no drowning, no pits: water either pops you out or lets you swim. G5: pictures only. G7: the water's
surface ripples slowly.
