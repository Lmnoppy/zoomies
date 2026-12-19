# Game Design (starter, updated by the Design play)

## Pitch
Logan and Islay, two Scottish kids with super speed, zoom across the planet **Tìr nan Reul** ("Land of the Stars"),
which orbits a giant black hole called **An Cuairteag Mhòr** ("The Big Whirlpool"). Its pull has scattered the planet's
magic diamonds, and grumpy baddies are grabbing them. Our heroes zoom, jump and help their friends get everything back.

## Heroes
| | Logan | Islay |
|---|---|---|
| Look | Red hair, blue-green tartan scarf, trainers with lightning bolts | Dark curls, purple-pink tartan cape, star hair clip |
| Trail | Blue lightning | Pink-gold sparkles |
| Special | **Thunder Dash**: smashes through crystal walls | **Star Spin**: floaty spin-jump, glides further |
| Catchphrase | "Zoom zoom!" | "Let's go, go, go!" |

Both: run, jump, super-speed dash, sword swipe (auto when bumping baddies at speed). Swap any time with Tab/1/2.

## Friends (each has a quest)
- **Wisp** (friendly ghost): a shy glowing ghost in a little tartan bonnet who lived in an old castle on the planet.
  Wisp lost five lanterns in the Crystal Caves (soft and glowy, never dark); quest: zoom through the caves finding
  the lanterns (each one makes the cave brighter), then open Wisp's door home. No timer: the lanterns wait for you (G1).
  Built as level 2 (feature card 004, `docs/levels/L02-crystal-caves.md`).
- **Big Morag** (friendly monster): a huge, fluffy, teal monster with one horn and three eyes, scared of tiny things
  (like mice!). Runs the planet's diamond workshop. Quest: carry Morag's dropped toolbox pieces back across a wobbly
  bridge before it sways, using big jumps.
- **Dougie the Dino** (friendly dinosaur): a gentle green long-neck who loves bagpipe music and naps a lot. Quest:
  Dougie's eggs rolled down the hill; race ahead at super speed to catch them before they reach the loch.

## Baddies (silly, never scary)
| Baddie | Behaviour | Defeat |
|---|---|---|
| Captain Grumbleguts & the Grabbers (bad guys and girls) | Run off with diamonds | Drop diamonds, slip on a banana, run away |
| Wolves (the Howlers) | Trot back and forth, howl off-key | Bounce on head → turns into a puppy and wags away |
| Skeletons (Rattlebones) | Wobble along | Fall apart giggling, reassemble backwards |
| Zombies (Snoozombies) | Very slow, yawn a lot | Tap → fall asleep snoring with a Zzz bubble |
| Orc (Big Bruno) | Stomps, shakes the ground gently | Tickle with sword → laughs till he sits down |
| Fire Dragon (Ember) | Final boss, sneezes fire puffs | Help Ember with a cold → becomes a friend |

## Power-ups
| Power-up | Effect | Duration |
|---|---|---|
| Shield bubble | Absorbs one hit with a pop | Until hit |
| Fire / water bubbles (later) | Immune to Ember's puffs / swim in the loch | Until hit |
| Speed boots (later: needs a calm version, motion comfort) | Even faster, rainbow trail | 10 s |
| Diamond magnet | Pulls nearby diamonds | 10 s |
| Swords | Wooden → Iron → Crystal: bigger swipe and sparkle | Permanent upgrade |
| **Claidheamh Draoidheil** (Magic Sword) | Glowing star sword; swipe sends a wave that turns every baddie on screen into flowers | 15 s, rare |

## Core rules
- Baddies and power-ups greybox: feature card 006. Beat a baddie by dashing, landing on its head, or getting close with a sword (auto-swipe). A new game starts with no sword.
- Diamonds: 100 = extra treat (a new trail colour or hat). Getting hit drops up to 10 diamonds that can be regrabbed.
- No lives, no game over. Falling bounces you back on a trampoline cloud.
- Level = 2–4 min, ends with the friend's celebration dance.

## Starting tuning (copy to src/config/tuning.ts)
| Name | Value |
|---|---|
| runSpeed | 260 px/s |
| dashSpeed | 900 px/s |
| dashDuration | 0.6 s |
| jumpVelocity | -620 px/s |
| gravity | 1400 px/s² |
| coyoteTime | 0.12 s |
| jumpBuffer | 0.15 s |
| hitInvulnerability | 1.5 s |
| musicVolume / sfxVolume | 0.5 / 0.7 |
