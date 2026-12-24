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
  (like mice!). Runs the planet's diamond workshop. Quest: find Morag's 4 dropped tools (hammer, spanner, brush, cog)
  and bring them home, over wobbly rope bridges. No timer: the bridges only look wobbly (G1). Level 3 (card 007).
- **Dougie the Dino** (friendly dinosaur): a gentle green long-neck who loves bagpipe music and naps a lot. Quest:
  Dougie's 4 eggs rolled down the hill. They roll away when you come close (slower than you run) and stop
  to wait before the loch, so none are ever lost (G1). Level 4 (card 007).
- **Ember** (the fire dragon, final level): not a baddie after all, just poorly with a cold. Quest: bring Ember 3
  warm honey drinks. Near home Ember sneezes soapy bubbles that just pop with a boing (no fire, per the developer). With the drinks
  Ember is all better and joins the party. Level 5 (card 007).
- **Zog** (friendly space alien, named by the developer): a wee turquoise space lizard with big eyes, glowing antennae,
  orange spots and a curly tail. He flew his little saucer all the way to see the big black hole, bumped the asteroids
  and lost his 3 star sparks, so his saucer can't fly home. Quest: fly your rocket through the asteroids in front of the
  black hole, find the sparks and bring them to his saucer. Bumping a rock is just a soft boing (G1). Level 6 (card 024).
- **Clover** (friendly rabbit) and **Thistle** (the unicorn, Scotland's national animal; names approved by the developer):
  Clover's 4 baby bunnies are playing hide and seek in the bushes of the meadow by the forest and won't come home for
  tea. Quest: ride Thistle (white, rainbow mane, gold horn, tartan saddle) and find the babies; only their wee ears peek
  out of the bushes. Level 7 (card 025).

## Baddies (silly, never scary)
| Baddie | Behaviour | Defeat |
|---|---|---|
| Captain Grumbleguts & the Grabbers (bad guys and girls) | Run off with diamonds; the Captain guards his sack in level 3 | Grabbers: any touch. The Captain: three bops (card 019). Drop diamonds, slip on a banana, run away |
| Wolves (the Howlers) | Trot back and forth, howl off-key | Bounce on head → turns into a puppy and wags away |
| Skeletons (Rattlebones) | Wobble along | Fall apart giggling, reassemble backwards |
| Zombies (Snoozombies) | Very slow, yawn a lot | Tap → fall asleep snoring with a Zzz bubble |
| Orc (Big Bruno) | Big slow stomps (no screen shake: motion comfort) | Bop, dash or sword tickle → laughs till he sits down |
| The yeti (Snowy Mountains) | Big, hairy, pointy teeth, bobble hat. Throws slow snowballs at the hiding friends and at you | One ninja kick → plops down dizzy with a snowball on his hat. Level 8, the last of stage 1 (card 027) |
| Fire Dragon (Ember) | Final level: sneezes soapy bubbles (no fire) | Bring 3 warm drinks → all better, becomes a friend |

**Stage 2 (card 028):** wolves, skeletons and zombies wear one of Big Morag's cooking pots and Big Bruno wears two; each pot is
one more bop. The Captain takes five bops, the yeti two kicks. Bumps cost the heroes no more than in stage 1.

**Stage 3 (card 033):** they hit back, always after a "!" sign: wolves pounce, skeletons lob bones, zombies lob pillows, Big Bruno
stomps up dust waves, the Captain lobs banana skins. Zombies wear two pots and Big Bruno three; the Captain takes six bops, the yeti
three kicks. Bumps take bolts off the zoom bar. When it's empty the hero sits down dizzy and a friend comes with a hug and a biscuit.

## Power-ups
| Power-up | Effect | Duration |
|---|---|---|
| Shield bubble | Absorbs one hit with a pop | Until hit |
| Fire / water bubbles | Ember's sneezes fizzle / swim in the loch (card 020) | The whole level |
| Speed boots (later: needs a calm version, motion comfort) | Even faster, rainbow trail | 10 s |
| Diamond magnet | Pulls nearby diamonds | 10 s |
| Swords | Wooden → Iron → Crystal: bigger swipe and sparkle | Permanent upgrade |
| **Claidheamh Draoidheil** (Magic Sword) | Glowing star sword; swipe sends a wave that turns every baddie on screen into flowers | 15 s, rare |

## Core rules
- Baddies and power-ups greybox: feature card 006. Beat a baddie by dashing, landing on its head, or getting close with a sword (auto-swipe). A new game starts with no sword.
- Diamonds: every 100 (added up per player) = a treat: a new dash-trail colour, ending in rainbow (card 018). Hats too (card 019). Choose any you've won in dress-up, from the map (card 031). Getting hit drops up to 10 diamonds that can be regrabbed.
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
