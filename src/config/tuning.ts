import { HERO_NAMES } from './heroNames.ts';
/**
 * Every number someone might want to tweak lives here (playbook E3).
 * Units: pixels, seconds. Gravity is px/s², speeds px/s.
 */
export const VIEW = {
  width: 1280,
  height: 720,
} as const;

export const WORLD = {
  gravity: 1400,
} as const;

/** Levels are ASCII maps of 40 px tiles (see src/levels/parseLevel.ts). */
export const LEVEL = {
  tile: 40,
  rows: 18,
  /** Upward speed a bounce pad gives: enough for about 9 tiles (the high shelf in L01 needs 8). */
  bounceVelocity: -1100,
  /** Stand still this long and a big arrow shows the way (G4). */
  idleHintAfter: 10,
} as const;

export const DIAMONDS = {
  size: 32,
  /** Gaps shorter than this keep the ding scale climbing; a longer gap starts it again. */
  streakGap: 0.8,
  popTime: 0.3,
  /** Every this many diamonds (added up over all play) a player earns a treat (GAME_DESIGN core rules). */
  treatAt: 100,
} as const;

/**
 * Treats, one every DIAMONDS.treatAt diamonds in the `order` below: new dash-trail colours and hats
 * (drawn on the hero; both heroes wear the player's hat). Colours are from the storyboard palette (A4).
 * 'rainbow' slowly drifts through all the trail colours (calm, no flashing, G7).
 */
export const TREATS = {
  trails: [
    { id: 'mint', colour: 0x8fe388 },
    { id: 'pink', colour: 0xff8ac0 },
    { id: 'gold', colour: 0xffd34d },
    { id: 'purple', colour: 0xc58cff },
    { id: 'ice', colour: 0x7ef0ff },
    { id: 'rainbow', colour: 0xffffff },
  ],
  hats: ['tammy', 'crown', 'party', 'wizard'] as readonly string[],
  /** The order treats are earned in: a trail, then a hat, and so on. */
  order: ['mint', 'tammy', 'pink', 'crown', 'gold', 'party', 'purple', 'wizard', 'ice', 'rainbow'] as readonly string[],
  /** Seconds for the rainbow trail to drift once through every colour. */
  rainbowTime: 6,
} as const;

/** Hero movement. Forgiving end of every range (playbook 2b, platformer overrides). */
export const HERO = {
  width: 48,
  height: 72,
  runSpeed: 320,
  jumpVelocity: -680,
  /** Falling pulls a bit harder than rising so jumps feel snappy, not floaty (≤1.5×). */
  fallGravityMultiplier: 1.4,
  maxFallSpeed: 900,
  /** Grace after running off a ledge where Space still jumps. */
  coyoteTime: 0.15,
  /** Space pressed this long before landing still counts. */
  jumpBuffer: 0.2,
  /** Stops one press turning into a double jump while the body is still touching the floor. */
  jumpLockTime: 0.1,
  dashSpeed: 900,
  dashDuration: 0.6,
  dashCooldown: 0.25,
  minAirTimeForLanding: 0.12,
} as const;

/**
 * The space level's rocket ride (card 024): no gravity, the arrows fly you any way you point. Speeds
 * ease in and out, so it glides like a fairground ride rather than snapping about (G7).
 */
export const ROCKET = {
  /** Forward and back speed, a touch quicker than running so it still feels super fast. */
  speed: 360,
  /** Up and down speed. */
  climb: 300,
  /** How fast the rocket eases to the speed you ask for (higher = snappier). */
  ease: 6,
  /** Shift: a big zoom forward. */
  boostSpeed: 820,
  boostTime: 0.6,
  boostCooldown: 0.3,
  /** Size of the rocket's touch box (px), roomier than the hero standing up. */
  bodyW: 120,
  bodyH: 84,
  /** How big the rocket (with the hero in it) is drawn. */
  scale: 1.25,
} as const;

/**
 * Space rocks (card 024). They drift slowly up and down and turn; bumping one is harmless: the rocket
 * bounces softly away with a boing and nothing is lost (G1).
 */
export const ASTEROIDS = {
  /** Radius of a small and a big rock (px). */
  small: 34,
  big: 62,
  /** How far they drift up and down (how long one drift takes: STAGES). */
  drift: 46,
  /** How hard a bump pushes the rocket away. */
  bumpSpeed: 340,
} as const;

/** Wobbly rope bridges (card 029). Distances px, times seconds; the sway is slow (G7) and only in the picture. */
export const BRIDGE = {
  sag: 8,
  sway: 3,
  ripple: 2,
  weight: 9,
  swayTime: 2.2,
  /** How quickly it gives under the hero, and how quickly their feet settle on the planks (higher = snappier). */
  loadRate: 9,
  settleRate: 45,
  plank: 20,
  postHeight: 38,
} as const;

/** Hold Esc this long to go back to the title (G8). */
export const QUIT_HOLD_SECONDS = 2;

/** Squash and stretch, small tier only (game-feel skill, playbook 2b). Scale of the picture, not the body. */
export const JUICE = {
  jumpStretch: { x: 0.85, y: 1.15 },
  landSquash: { x: 1.2, y: 0.82 },
  squashTime: 0.18,
  dustPuffs: 3,
  dustPoolSize: 12,
  dustTime: 0.35,
} as const;

export const CAMERA = {
  /** Fraction of the gap the camera closes each 60 Hz frame. Higher = steadier hero on screen. */
  followLerp: 0.2,
  /** How far ahead of the hero the camera looks, so toddlers see what's coming. */
  lookAhead: 140,
  /** Seconds to glide the look-ahead across when the hero turns round (no sudden whip pans). */
  lookAheadTurnTime: 0.9,
  /** Up/down follow is gentler, so dipping into a secret tunnel is a slow glide, never a lurch. */
  followLerpY: 0.08,
  /** Zoom stays at 1: zooming scales the whole picture and softens every edge. */
} as const;

export const FX = {
  /** Seconds between dash after-images. */
  trailInterval: 0.07,
  trailPoolSize: 8,
  trailFadeTime: 0.25,
  /** Kept light so the trail reads as a streak, not a smeared copy of the hero. */
  trailAlpha: 0.35,
  swapPopScale: 1.25,
} as const;

export type HeroId = 'logan' | 'islay';

/** Each hero's special move (M1b). Logan: Thunder Dash smashes crystal walls. Islay: Star Spin + float. */
export interface HeroSpecial {
  /** Extra jumps allowed in the air (Islay's Star Spin). */
  airJumps: number;
  airJumpVelocity: number;
  /** Max fall speed while Space is held (Islay's float); 0 = no float. */
  floatFallSpeed: number;
  /** Dash smashes crystal walls (Logan's Thunder Dash). */
  smashesCrystal: boolean;
}

export const HEROES: Record<HeroId, { name: string; body: number; trim: number; trail: number; special: HeroSpecial }> = {
  logan: {
    name: HERO_NAMES.logan, body: 0x2f6fde, trim: 0x2a9d8f, trail: 0x6ec6ff,
    special: { airJumps: 0, airJumpVelocity: 0, floatFallSpeed: 0, smashesCrystal: true },
  },
  islay: {
    name: HERO_NAMES.islay, body: 0xe0559b, trim: 0x8e44ad, trail: 0xffd166,
    special: { airJumps: 1, airJumpVelocity: -600, floatFallSpeed: 140, smashesCrystal: false },
  },
};

export const CRYSTAL = {
  width: 40,
  /** Taller than a normal jump (~165 px) so it needs a special move. */
  height: 220,
  colour: 0x9bf6ff,
  shards: 10,
  shardTime: 0.7,
  /** Pushing against a wall this long shows a key hint over the hero (G4: never stuck). */
  hintAfter: 1.5,
  /** Seconds for Islay's one twirl. */
  spinTime: 0.4,
} as const;

export const AUDIO = {
  musicVolume: 0.5,
  sfxVolume: 0.7,
  /** Loudest any single synth note gets before sfxVolume (keeps everything soft, G7). */
  notePeak: 0.3,
  /** Seconds to fade a note in, so nothing starts with a click or a bang. */
  attack: 0.01,
} as const;

/** The key lessons at the start of level 1 (card 026). Seconds. */
export const LESSONS = {
  /** After the story, a short breath before the first key shows. */
  startAfter: 0.8,
  /** Run this long (not just a tap) to finish the run-right and run-back lessons. */
  runFor: 0.45,
  /** The green tick shows this long before the next key. */
  cheerFor: 1.3,
  /** Not done yet? Say it again, kindly, after this long, at most `nudges` times. */
  nudgeAfter: 12,
  nudges: 2,
  /** The pretend key press on the card: one slow press per this many seconds (G7). */
  pressTime: 1.1,
} as const;

export const MENUS = {
  /** Ignore keys this long after a menu appears, so a key still held from before can't skip it. */
  inputGuard: 0.5,
  /** Slow pulses only (well under 3 per second, G7). */
  pulseTime: 0.9,
} as const;

/** The narrator's big story (card 034), in seconds. */
export const TALE_SHOW = {
  /** After the voice finishes a page, and on the last page before going on to the map. */
  pause: 0.7, lastPause: 2,
  /** With voices off: time to read a page aloud. */
  readBase: 2.2, readPerLetter: 0.055,
  /** Keys do nothing this soon after a page turns. */
  mashGuard: 0.6,
} as const;

/** The big baddies' cutscenes (card 035). Times in seconds, sizes px. */
export const TALK = {
  /** The bars slide in and the camera glides over before anyone speaks. */
  lead: 0.9,
  /** After the line and its gag; then how long the hero's answer shows. */
  pause: 0.4, answer: 1.2,
  /** Space does nothing this soon after each bit starts. */
  mashGuard: 0.8,
  /** With voices off: time to read the line aloud. */
  readBase: 1.6, readPerLetter: 0.055,
  /** Height of the black bars, and how far above or below the hero a baddie can be and still speak up. */
  bar: 64, level: 240,
  /** How fast the camera glides to show them both, px per second. */
  pan: 700,
} as const;

/** The level map (card 032): one screen per stage, its places joined by a winding road. Px, and times in seconds. */
export const MAP = {
  /** Where the hero stands at each level. Always further right, so → is always onwards. */
  stops: [
    { x: 110, y: 510 }, { x: 261, y: 382 }, { x: 412, y: 512 }, { x: 563, y: 380 },
    { x: 715, y: 512 }, { x: 868, y: 382 }, { x: 1019, y: 512 }, { x: 1168, y: 380 },
  ],
  /** The road carries on off the screen to the other stage. */
  roadIn: { x: -60, y: 420 }, roadOut: { x: 1340, y: 500 },
  roadWidth: 26,
  /** The hills on the horizon; the lower half of the black hole sets behind them. */
  horizon: 276,
  /** Running from one level to the next, and the longest run (jumping right across the map). */
  runPerStop: 0.5, runLongest: 1.2,
  /** Wait for the map to fade in before running in. */
  runInDelay: 0.35,
  /** The chosen place grows a little. */
  chosenScale: 1.14,
} as const;

/** Wisp and the lantern quest (feature card 004). */
export const WISP = {
  /** How quickly Wisp floats after the hero (higher = snappier). Frame-rate safe. */
  followRate: 3,
  followBehind: 80,
  followAbove: 70,
  /** Seconds the picture bubble stays up. */
  bubbleTime: 4.5,
  /** Show the bubble when the hero comes this close to Wisp at the start. */
  meetDistance: 220,
  /** How dim the caves start (0 = full brightness); each lantern brightens a fifth. Kept low, never dark (G3). */
  startDim: 0.22,
} as const;

/** Colours per level theme. */
/** The hero's shadow stays on the floor below them and shrinks and fades as they go higher. */
export const SHADOW = {
  /** Height (px) over which the shadow shrinks to its smallest. */
  fadeOver: 320,
  minScale: 0.45,
} as const;

/**
 * Ground looks per world, from the storyboard (docs/STYLE_GUIDE.md, src/config/palette.ts):
 * the floor is the scene's near-ground colour, raised blocks and platforms its darker body, with the
 * bright edge colour on top.
 */
export const THEMES = {
  meadow: { ground: 0x4cbf62, block: 0x6b4aa0, stroke: 0x2b1a66, shadowAlpha: 0.22, top: 0x8fe388, detail: 'flower' },
  caves: { ground: 0x3b4f8a, block: 0x2b2f5e, stroke: 0x141436, shadowAlpha: 0.25, top: 0x7ea0f0, detail: 'crystal' },
  workshop: { ground: 0x4caf6a, block: 0x5a5f8a, stroke: 0x33205e, shadowAlpha: 0.22, top: 0x86d98a, detail: 'pebble' },
  hills: { ground: 0x4cbf62, block: 0x6b4aa0, stroke: 0x2b1a66, shadowAlpha: 0.22, top: 0x8fe388, detail: 'grass' },
  volcano: { ground: 0x6b4a3a, block: 0x8a3b2a, stroke: 0x3a1a22, shadowAlpha: 0.25, top: 0xc0804a, detail: 'pebble' },
  forest: { ground: 0x4cbf62, block: 0x6b4aa0, stroke: 0x2b1a66, shadowAlpha: 0.22, top: 0x8fe388, detail: 'flower' },
  snow: { ground: 0xc4cbe0, block: 0x9fb0dd, stroke: 0x5a5f8a, shadowAlpha: 0.2, top: 0xffffff, detail: 'snow' },
  space: { ground: 0x5a5470, block: 0x6e6888, stroke: 0x2a2440, shadowAlpha: 0, top: 0x9a94b8, detail: 'pebble' },
} as const;

/**
 * Grabbers (Captain Grumbleguts' gang): they tiptoe to nearby diamonds and pop them in a sack.
 * Touching one in any way makes them slip on a banana and spill everything (never hurts the hero, G1).
 */
/**
 * Captain Grumbleguts, the Grabbers' boss (level 3): a big grumpy Grabber in a captain's hat pacing
 * in front of his sack of nicked diamonds. Three bops (jump on him, dash, or a sword) and he gives up.
 * He never hurts or knocks back the hero (G1): touching him from the side does nothing at all.
 */
export const BOSS = {
  hits: 3,
  /** Pacing speed (px/s), a little quicker after each bop, but always far slower than the heroes (320). */
  speed: [60, 80, 100] as readonly number[],
  /** Seconds he's dizzy after a bop (can't be bopped again, stands still with stars). */
  dizzyTime: 1.4,
  /** Diamonds that fly out of his sack per bop, and all at once when he gives up. */
  spillPerHit: 10,
  spillAtEnd: 30,
  patrolTiles: 9,
  /** Touch box (px) and art size: about 1.7 × a Grabber, still low enough to jump right over. */
  width: 80,
  height: 120,
  artBox: 170,
} as const;

/**
 * The yeti in the Snowy Mountains (card 027). His snowballs are big, slow and soft: one is only a wee bump
 * that drops a few diamonds to grab again (G1). Distances px, times seconds.
 */
export const YETI = {
  /** The first throw waits a little (how often after that: STAGES); only every other one is meant for the hero. */
  firstThrow: 2.5,
  /** How long a lob is in the air (slow: time to see its shadow and move), and how high it arcs. */
  flightTime: 1.9,
  arc: 190,
  /** A hero standing still is always missed by at least this much. */
  safeGap: 260,
  ballRadius: 28,
  dropPerHit: 3,
  /** He aims at a friend's wall when it is this close ahead of the hero. */
  friendRange: 900,
  /** This close, he stands on the path himself and rolls the balls along the ground instead. */
  nearDistance: 900,
  rollRange: 900,
  /** The hero can kick from here; right next to him, or after a short wait, it happens by itself. */
  kickDistance: 270,
  touchDistance: 110,
  kickWait: 2,
  kickTime: 0.6,
  /** Needs another kick? He slides this far back along the snow, and it takes this long. */
  slideBack: 400,
  slideTime: 1.3,
  /** Snow walls: size, how far in front of the friend, and how far behind it is still safe. */
  wallWidth: 72,
  wallHeight: 112,
  wallAhead: 62,
  shelterBehind: 110,
  meetDistance: 90,
  artBox: 260,
  /** The far-off yeti: where on the screen, and how big at the start and just before you meet him. */
  farX: 1130,
  farY: 470,
  farScale: [0.55, 1.15] as readonly number[],
} as const;

export const GRABBERS = {
  /** Wandering and fetching speed (px/s): slow enough that a toddler always catches up. */
  speed: 70,
  /** Sneaking-off speed with a full sack: still far slower than the heroes (320). */
  sneakSpeed: 100,
  /** How far they can spot a diamond (px, sideways) and how far above their feet it may be. */
  spotRange: 260,
  spotHeight: 110,
  /** Most diamonds in one sack. */
  carryMax: 3,
  /** Touch box (px). */
  width: 50,
  height: 74,
  /** Picture size (px square). */
  artBox: 100,
} as const;

/** Baddies (M3): silly, never scary (G3). Sizes are the touch box in px; speed is the patrol speed. */
export type BaddieKind = 'wolf' | 'skeleton' | 'zombie' | 'orc';
export const BADDIES = {
  wolf: { speed: 90, width: 60, height: 44 },
  skeleton: { speed: 55, width: 40, height: 64 },
  zombie: { speed: 25, width: 44, height: 66 },
  /** Big Bruno the orc: big and slow, stomps (a puff of dust, no screen shake: motion comfort). */
  orc: { speed: 35, width: 76, height: 96 },
  /** How far a baddie walks each way from where it starts (tiles), stopping at walls and pads. */
  patrolTiles: 4,
  /** Landing on a baddie's head counts if your feet are within this many px of its top. */
  bopSlack: 20,
  bopBounce: -620,
} as const;

/**
 * How tricky each stage is (card 028). Stage 2 has the same worlds and friends with more to jump over and
 * tougher baddies. Only in stage 3 (card 033) do baddies hit back and wear the hero's zoom bar down.
 * Everything still moves far slower than the heroes run (HERO.runSpeed), so a toddler can always catch up.
 */
export type StageId = 1 | 2 | 3;
export interface StageRules {
  /** Cooking pots on each baddie's head: every pot is one more bop before it's beaten. */
  pots: Record<BaddieKind, number>;
  /** How much quicker baddies and Grabbers walk. */
  baddiePace: number;
  grabberPace: number;
  /** Captain Grumbleguts: bops needed, and how much quicker he paces. */
  bossHits: number;
  bossPace: number;
  /** Dougie's eggs: rolling speed (px/s) and how far they go. */
  eggSpeed: number;
  eggRollMax: number;
  /** Ember: seconds between sneezes, bubbles in each, and how fast they float (px/s). */
  sneezeEvery: number;
  sneezeBubbles: number;
  puffSpeed: number;
  /** Seconds for a space rock to drift one way. */
  rockDriftTime: number;
  /** The yeti: ninja kicks needed, seconds between far throws and near rolls, rolling speed (px/s). */
  yetiKicks: number;
  throwEvery: number;
  rollEvery: number;
  rollSpeed: number;
  /** Stage 3: baddies hit back, and bumps cost zoom (the zoom bar and friend rescue) instead of diamonds. */
  hitBack: boolean;
}
export const STAGES: Record<StageId, StageRules> = {
  1: {
    pots: { wolf: 0, skeleton: 0, zombie: 0, orc: 0 },
    baddiePace: 1, grabberPace: 1,
    bossHits: BOSS.hits, bossPace: 1,
    eggSpeed: 140, eggRollMax: 360,
    sneezeEvery: 3.2, sneezeBubbles: 2, puffSpeed: 130,
    rockDriftTime: 3.4,
    yetiKicks: 1, throwEvery: 2.6, rollEvery: 3.2, rollSpeed: 210,
    hitBack: false,
  },
  2: {
    pots: { wolf: 1, skeleton: 1, zombie: 1, orc: 2 },
    baddiePace: 1.25, grabberPace: 1.3,
    bossHits: 5, bossPace: 1.2,
    eggSpeed: 190, eggRollMax: 480,
    sneezeEvery: 2.5, sneezeBubbles: 3, puffSpeed: 160,
    rockDriftTime: 2.7,
    yetiKicks: 2, throwEvery: 2.1, rollEvery: 2.6, rollSpeed: 240,
    hitBack: false,
  },
  3: {
    pots: { wolf: 1, skeleton: 1, zombie: 2, orc: 3 },
    baddiePace: 1.35, grabberPace: 1.5,
    bossHits: 6, bossPace: 1.4,
    eggSpeed: 220, eggRollMax: 520,
    sneezeEvery: 2.2, sneezeBubbles: 3, puffSpeed: 180,
    rockDriftTime: 2.4,
    yetiKicks: 3, throwEvery: 1.9, rollEvery: 2.3, rollSpeed: 240,
    hitBack: true,
  },
};

/** The zoom bar (stage 3, card 033): lightning bolts at the top of the screen. Bumps take them, diamonds win them back. */
export const ZOOM = {
  bolts: 5,
  /** This many diamonds give one bolt back. */
  gemsPerBolt: 20,
  /** Bolts a bump costs. The two big ones cost more. Throws always cost 1. */
  bump: 1,
  bigBump: 2,
} as const;

/** A friend comes to the rescue when the zoom bar is empty (card 033). Seconds and px. */
export const RESCUE = {
  /** If the hero hasn't landed by now, the friend comes to them wherever they are. */
  landBy: 1,
  /** Sitting dizzy before the friend hops in, the hop, the hug, and each bolt filling up. */
  dizzyTime: 0.7,
  hopTime: 0.7,
  hugTime: 0.7,
  perBolt: 0.16,
  /** Then nothing can bump the hero for this long. */
  safeTime: 3,
  /** Where the friend stands, next to the hero. */
  beside: 95,
} as const;

/**
 * How baddies hit back in stage 3 (card 033): a "!" first, then the move, then a rest. Slow enough to see and jump, zoom
 * through or walk away from. Distances px, speeds px/s, times seconds.
 */
export const HITBACK = {
  /** They go for a hero this close, sideways and up/down. The first try waits a moment. */
  range: 480,
  height: 190,
  firstWait: 0.4,
  times: {
    /** The wolf pounces, the skeleton throws a bone, the zombie its pillow, Big Bruno stomps up a dust wave. */
    wolf: { windUp: 0.75, strike: 0.6, rest: 2.6 },
    skeleton: { windUp: 0.8, strike: 0.2, rest: 3 },
    zombie: { windUp: 1, strike: 0.2, rest: 3.6 },
    orc: { windUp: 1.1, strike: 0.3, rest: 3.4 },
    /** Captain Grumbleguts lobs banana skins. */
    boss: { windUp: 0.9, strike: 0.2, rest: 3 },
  },
  pounceSpeed: 235,
  pounceHeight: 46,
  /** Bones, pillows and bananas: how long in the air and how high they arc. */
  flightTime: 1.15,
  arc: 130,
  throwRadius: 18,
  /** Bruno's dust wave rolls along the ground both ways: low enough to hop over. */
  waveSpeed: 200,
  waveRange: 380,
  waveWidth: 44,
  waveHeight: 34,
} as const;

/** A baddie wearing cooking pots (stage 2, card 028). Seconds. */
export const POTS = {
  /** Just bopped: can't be bopped again for a moment, so one landing never counts twice. */
  guardTime: 0.45,
  /** Then dizzy with stars: stands still, never bumps you, easy to bop again. */
  dizzyTime: 2.2,
} as const;

/** Getting bumped (G1): a little hop back, drop some diamonds to grab again, then a safe moment. */
export const HIT = {
  knockX: 300,
  knockY: -420,
  knockTime: 0.35,
  /** Seconds you can't be bumped again (the hero gently pulses, under 3 times a second, G7). */
  safeTime: 1.6,
  dropMax: 10,
  /** Dropped diamonds can be grabbed again after this many seconds (so they visibly fly out first). */
  regrabAfter: 0.6,
} as const;

/** Power-ups (M4). Swords are permanent for the whole game; magic and magnet run on a timer. */
export type PowerKind = 'shield' | 'sword' | 'magic' | 'magnet' | 'water' | 'fire';
export const POWERS = {
  /** Sword swipe reach in front of the hero's body (px) for none, wooden, iron, crystal. */
  swordReach: [0, 36, 64, 96] as readonly number[],
  swordColours: [0, 0xc08552, 0xadb5bd, 0x7ae7ff] as readonly number[],
  magicTime: 15,
  magicReach: 130,
  /** While the magic sword glows, a wave turns every baddie on screen into flowers this often (s). */
  magicWaveEvery: 1.5,
  magnetTime: 10,
  magnetRadius: 230,
  size: 44,
} as const;

/**
 * Water (card 020): the loch in level 4. Without the water bubble the water is springy: you splash
 * and pop straight back out (nothing lost, G1). With it you swim: sink slowly, hold jump to swim up,
 * and at the top a jump leaps you out.
 */
export const WATER = {
  /** Upward pop when you splash in without a water bubble (px/s). */
  splashVy: -820,
  /** Fraction of normal gravity under water with the bubble. */
  gravityScale: 0.15,
  sinkSpeed: 90,
  swimUp: 240,
  /** Sideways speed under water, as a fraction of the normal one. */
  swimSlow: 0.7,
} as const;

/** Dougie's eggs roll away when you come close (how fast and far: STAGES; slower than you run, so you always catch them). */
export const EGGS = {
  startDistance: 420,
} as const;

/** Ember's sneezes: soapy bubbles that float towards you and just pop with a boing (no fire). How often: STAGES. */
export const EMBER = {
  /** Ember only sneezes when you're this close (and still poorly). */
  wakeDistance: 900,
  puffRange: 700,
  puffSize: 48,
} as const;

/** The black hole in the sky (B12): slow shimmer only (G7). Its look and size come from the storyboard (src/config/palette.ts). */
export const BLACK_HOLE = {
  shimmerTime: 3.2,
  /** Seconds for a hot clump of gas to go once round the disk (slow: calm, never dizzy). */
  orbitTime: 16,
  /** How many glowing clumps ride the disk. */
  clumps: 7,
  /** Seconds for the bright glint to creep once round the photon ring. */
  glintTime: 24,
} as const;
