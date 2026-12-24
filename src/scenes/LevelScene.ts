import Phaser from 'phaser';
import { SHADOW, CAMERA, CRYSTAL, DIAMONDS, FX, HERO, HEROES, HIT, JUICE, POWERS, LEVEL, RESCUE, ROCKET, STAGES, TALK, THEMES, VIEW, WATER, WORLD, YETI, ZOOM, type HeroId } from '../config/tuning';
import { STORYBOARD_EXTRAS } from '../config/palette';
import { CUDDLE, CUDDLE_CLIP, talkClip, TALKS, type Talk } from '../config/talks';
import { Hero } from '../entities/Hero';
import { Rocket } from '../entities/Rocket';
import { Unicorn } from '../entities/Unicorn';
import { RocketMotor } from '../systems/RocketMotor';
import { AsteroidRunner } from '../systems/AsteroidRunner';
import { HeroEffects } from '../entities/HeroEffects';
import { drawArrow, drawCrystalWall, drawFlag, drawGroundArt, drawKeyHint, drawMushroom, drawPlatform } from '../entities/levelArt';
import { LevelHud } from '../entities/LevelHud';
import { LEVELS, type LevelDef } from '../levels';
import { lockTunnels, type LevelData, type Rect } from '../levels/parseLevel';
import { currentPlayer, updatePlayers } from '../systems/Players';
import { KeyCard } from '../entities/KeyCard';
import { KeyLessons, type LessonEvent } from '../systems/KeyLessons';
import { lessonClip, lessonLines } from '../config/lessons';
import { settings } from '../systems/Settings';
import { Voice } from '../systems/Voice';
import { buildBackdrop } from '../systems/Backdrop';
import { DiamondBag } from '../systems/DiamondBag';
import { HoldTimer } from '../systems/HoldTimer';
import { groundBelow, shadowScale } from '../systems/groundBelow';
import { FriendQuestRunner } from '../systems/FriendQuestRunner';
import { EscHold } from '../systems/EscHold';
import { HeroMotor } from '../systems/HeroMotor';
import { Music } from '../systems/Music';
import { GrabberRunner } from '../systems/GrabberRunner';
import { BridgeRunner } from '../systems/BridgeRunner';
import { BossRunner } from '../systems/BossRunner';
import { YetiRunner, YETI_FRIENDS } from '../systems/YetiRunner';
import { StoryScene } from './StoryScene';
import { clock, parTime } from '../systems/Score';
import { Sfx } from '../systems/Sfx';
import { BaddieRunner } from '../systems/BaddieRunner';
import { PowerUpRunner } from '../systems/PowerUpRunner';
import { CutScene, type Actor } from '../systems/CutScene';
import { FriendRescue } from '../systems/FriendRescue';
import { Throws } from '../systems/Throws';
import { ZoomBar } from '../systems/ZoomBar';
import { ZoomHud } from '../entities/ZoomHud';
import { rescueLines } from '../config/rescue';
import { fadeIn, fadeOut } from '../systems/fade';
import { frameSeconds } from '../systems/frame';

type Keys = Record<
  'left' | 'right' | 'a' | 'd' | 'up' | 'w' | 'down' | 's' | 'space' | 'shift' | 'tab' | 'one' | 'two',
  Phaser.Input.Keyboard.Key
>;

/**
 * The playable level. Each frame: read keys → ask HeroMotor what to do → apply to the physics body.
 * (Like a game-loop `tick()` that delegates rules to a plain service class.)
 */
export class LevelScene extends Phaser.Scene {
  private hero!: Hero;
  private motor!: HeroMotor;
  private keys!: Keys;
  private effects!: HeroEffects;
  private hud!: LevelHud;
  private shadow!: Phaser.GameObjects.Ellipse;
  /** Everything the hero can stand on (solid blocks and one-way platforms), for the shadow. */
  private floors: Rect[] = [];
  private solidBodies: Phaser.GameObjects.Rectangle[] = [];
  private oneWayBodies: Phaser.GameObjects.Rectangle[] = [];
  private gems!: Phaser.Physics.Arcade.StaticGroup;
  private dropped!: Phaser.Physics.Arcade.Group;
  private power!: PowerUpRunner;
  private baddies!: BaddieRunner;
  private grabbers!: GrabberRunner;
  private boss?: BossRunner;
  private bridges!: BridgeRunner;
  /** The Snowy Mountains (card 027): the yeti, his snowballs and the friends hiding from them. */
  private yeti?: YetiRunner;
  /** The hero is mid ninja kick: their own movement is off for a moment. */
  private kicking = false;
  /** Stage 3 (card 033): the zoom bar, what baddies throw, and the friend who comes when the bar is empty. */
  private zoom?: ZoomBar;
  private zoomHud?: ZoomHud;
  private throws?: Throws;
  private rescue?: FriendRescue;
  /** Out of zoom: 'landing' until their feet are down, then 'sitting' while the friend comes. */
  private resting?: 'landing' | 'sitting';
  private restTime = 0;
  /** A big baddie is talking (card 035): the cutscene, how long it's been on, and where the baddie is. */
  private cut?: CutScene;
  private cutTime = 0;
  private cutX = 0;
  /** This go: the big baddie has had their say, and the yeti has asked for his cuddle. */
  private talked = false;
  private cuddled = false;
  /** A jump, spin or zoom started this frame. */
  private didMove = false;
  /** The space level (card 024): the rocket ride, its flying rules and the space rocks. */
  private rocket?: Rocket;
  private flight?: RocketMotor;
  private asteroids?: AsteroidRunner;
  /** Clover's Meadow (card 025): Thistle the unicorn, carrying the hero. */
  private unicorn?: Unicorn;
  /** The key lessons at the start of level 1 (card 026), while they're on. */
  private lessons?: KeyLessons;
  private keyCard?: KeyCard;
  private wasWet = false;
  private bubbleIn = 0;
  /** Seconds since the level started (counts UP; only ever adds bonus points). */
  private elapsed = 0;
  private tunnelsOpen = false;
  /**
   * Up/down camera offset: on the ground the view sits exactly as in a level with no tunnels; it only
   * glides down when the hero drops into a lower route (levels taller than the screen).
   */
  private get followY(): number {
    return (LEVEL.rows - 2) * this.level.tile - VIEW.height / 2;
  }

  /** Current camera look-ahead in px; glides towards facing × CAMERA.lookAhead. */
  private lookAhead = 0;
  private startHero: HeroId = 'logan';
  private escHold!: EscHold;
  private sfx!: Sfx;
  private leaving = false;
  private sparkleTimer = 0;
  private lastCrystalPush = -1;
  private crystalPushTime = 0;
  private hint!: Phaser.GameObjects.Container;
  private level!: LevelData;
  private levelIndex = 0;
  private def!: LevelDef;
  private quest?: FriendQuestRunner;
  /** Show the big arrow until this time even without idling (e.g. after touching a shut door). */
  private forceArrowUntil = 0;
  private bag!: DiamondBag;
  private idle!: HoldTimer;
  private arrow!: Phaser.GameObjects.Graphics;

  constructor() {
    super('level');
  }

  init(data: { hero?: HeroId; level?: number } = {}): void {
    // Scenes are reused on restart, so reset run state here, not in the constructor.
    this.startHero = data.hero ?? 'logan';
    this.leaving = false;
    this.lookAhead = CAMERA.lookAhead;
    this.sparkleTimer = 0;
    this.lastCrystalPush = -1;
    this.crystalPushTime = 0;
    this.levelIndex = Phaser.Math.Clamp(data.level ?? 0, 0, LEVELS.length - 1);
    this.def = LEVELS[this.levelIndex];
    // Secret tunnels open once the level has been finished once (until then the holes are ground).
    this.tunnelsOpen = currentPlayer()?.levels[this.def.id]?.done ?? false;
    this.level = this.tunnelsOpen ? this.def.data : lockTunnels(this.def.data);
    this.quest = undefined;
    this.rocket = undefined;
    this.flight = undefined;
    this.asteroids = undefined;
    this.unicorn = undefined;
    this.yeti = undefined;
    this.kicking = false;
    this.zoom = undefined;
    this.zoomHud = undefined;
    this.throws = undefined;
    this.rescue = undefined;
    this.resting = undefined;
    this.cut = undefined;
    this.talked = false;
    this.cuddled = false;
    this.wasWet = false;
    this.bubbleIn = 0;
    // Key lessons: level 1, until this player has done them once (or every go, if Settings says so).
    this.lessons = this.levelIndex === 0 && (settings().lessons || currentPlayer()?.extras.keyLessons !== true) ? new KeyLessons() : undefined;
    this.keyCard = undefined;
    this.forceArrowUntil = 0;
    this.elapsed = 0;
    this.bag = new DiamondBag(DIAMONDS.streakGap, Sfx.DING_SCALE.length);
    this.idle = new HoldTimer(LEVEL.idleHintAfter);
  }

  /** The storyteller's lesson lines and the friends' rescue lines, only when they'll be needed (a missing clip stays quiet). */
  preload(): void {
    if (!Voice.on) return;
    if (this.lessons) Voice.load(this, lessonLines().map((l) => l.key));
    if (STAGES[this.def.stage].hitBack) Voice.load(this, rescueLines().map((l) => l.key));
    if (TALKS[this.def.id]) Voice.load(this, [talkClip(this.def.id), ...(this.def.data.yeti ? [CUDDLE_CLIP] : [])]);
  }

  create(): void {
    const lv = this.level;
    const stage = STAGES[this.def.stage]; // stage 2 is trickier (card 028)
    this.physics.world.setBounds(0, 0, lv.width, lv.height);
    buildBackdrop(this, lv.width, this.def.theme);
    // Lower routes: the rock under the ground is a dark cave, so a tunnel reads as a tunnel.
    const surface = (LEVEL.rows - 2) * lv.tile;
    if (lv.height > surface + 2 * lv.tile) {
      this.add.rectangle(0, surface, lv.width, lv.height - surface, STORYBOARD_EXTRAS.caveCeiling).setOrigin(0).setDepth(-10);
    }
    this.sfx = Sfx.for(this);
    // The jig, a touch slower in the calmer, darker worlds.
    Music.for(this).play('level', ['caves', 'volcano', 'space'].includes(this.def.theme) ? 1.12 : 1);
    fadeIn(this, 350);

    const solids = this.buildGround();
    this.solidBodies = solids;

    this.floors = [...lv.solids, ...lv.oneWays];
    this.buildWater();
    // Soft shadow on the floor under the hero (2.5D, B13); placed each frame in placeShadow().
    this.shadow = this.add.ellipse(0, 0, HERO.width * 1.1, 12, 0x000000, THEMES[this.def.theme].shadowAlpha);
    this.hero = new Hero(this, lv.start.x, lv.start.y - HERO.height / 2, this.startHero);
    this.hero.picture.setHat(currentPlayer()?.hat);
    this.motor = new HeroMotor(HERO, HEROES[this.startHero].special);
    this.registry.set('lastHero', this.startHero);
    this.registry.set('lastLevel', this.levelIndex);
    this.physics.add.collider(this.hero, solids);
    if (this.def.flying) this.boardRocket();
    if (this.def.ride === 'unicorn') this.mountUnicorn();
    this.buildOneWays();
    this.bridges = new BridgeRunner(this, lv.bridges, lv.solids, this.hero);
    this.buildCrystals();
    this.buildBouncePads();
    this.buildDiamonds();
    this.buildDropped();
    this.power = new PowerUpRunner(this, lv.powerUps, this.hero, this.sfx, this.registry.get('swordTier') ?? 0);
    if (stage.hitBack) this.buildZoom();
    this.baddies = new BaddieRunner(this, lv.baddies, this.hero, this.power.powers, this.sfx, {
      dropDiamonds: (n) => this.dropDiamonds(n),
      isDashing: () => this.motor.isDashing,
      tire: (n) => this.tire(n),
    }, stage, this.throws);
    this.grabbers = new GrabberRunner(this, lv.grabbers, this.hero, this.sfx, {
      gems: this.gems,
      spill: (x, y, n) => this.scatter(x, y, n),
    }, stage.grabberPace);
    this.boss = lv.boss
      ? new BossRunner(this, lv.boss, this.hero, this.sfx, {
          spill: (x, y, n) => this.scatter(x, y, n),
          isDashing: () => this.motor.isDashing,
          reach: () => this.power.powers.reach,
          facing: () => this.hero.picture.facing,
          bump: (x) => this.baddies.bumpFrom(x, 0, ZOOM.bigBump),
          throws: this.throws,
        }, stage)
      : undefined;
    if (lv.yeti) {
      this.yeti = new YetiRunner(this, lv, this.floors, this.hero, this.sfx, {
        isDashing: () => this.motor.isDashing,
        bump: (x) => this.baddies.bumpFrom(x, YETI.dropPerHit),
        freeze: (on) => this.freezeForKick(on),
        resting: () => !!this.resting,
      }, stage);
    }
    // The scene is reused for every level, so these must come off again at SHUTDOWN (below).
    this.events.on('shieldpop', () => this.power.popShield());
    // Swords are kept for the whole game, so the next level starts with the one you have.
    this.events.on('powerup', () => this.registry.set('swordTier', this.power.powers.swordTier));
    if (this.def.quest) {
      this.quest = new FriendQuestRunner(this, this.def.quest, lv, this.hero, this.sfx, () => this.power.powers.fire, stage);
    }
    if (this.flight) {
      const flight = this.flight;
      this.asteroids = new AsteroidRunner(this, lv.asteroids, this.hero, this.sfx, (vx, vy) => flight.push(vx, vy), 48, stage.rockDriftTime,
        (x) => this.baddies.bumpFrom(x));
    }
    this.buildFinish();
    this.arrow = drawArrow(this);
    this.hint = this.add.container(0, 0).setDepth(50).setVisible(false);

    this.hero.setDepth(10);
    this.effects = new HeroEffects(this, this.hero);
    this.hud = new LevelHud(this, this.hero.heroId, this.level.diamonds.length);
    if (this.zoom) this.zoomHud = new ZoomHud(this);
    if (this.lessons) this.keyCard = new KeyCard(this, VIEW.width / 2, 215);
    this.escHold = new EscHold(this, () => this.backToTitle());

    const cam = this.cameras.main;
    cam.setBounds(0, 0, lv.width, lv.height);
    cam.setRoundPixels(true);
    cam.startFollow(this.hero, true, CAMERA.followLerp, CAMERA.followLerpY);
    cam.setFollowOffset(-this.lookAhead, this.followY);

    // addKey captures the key, so Space won't scroll the page and Tab won't move browser focus (G8).
    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = kb.addKeys({
      left: K.LEFT, right: K.RIGHT, a: K.A, d: K.D, up: K.UP, w: K.W, down: K.DOWN, s: K.S,
      space: K.SPACE, shift: K.SHIFT, tab: K.TAB, one: K.ONE, two: K.TWO,
    }) as Keys;
    // If the window loses focus with a key held, don't leave the hero running forever.
    this.game.events.on(Phaser.Core.Events.BLUR, this.releaseKeys, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.BLUR, this.releaseKeys, this);
      this.events.off('shieldpop').off('powerup');
      this.scene.stop('story');
      Voice.stop();
    });

    // The friend's story first (card 021): the level waits, paused, until it's told.
    if (StoryScene.has(this.def.id)) {
      this.scene.launch('story', { levelId: this.def.id, hero: this.startHero });
      this.scene.pause();
      this.events.once(Phaser.Scenes.Events.RESUME, () => this.releaseKeys());
    }
  }

  update(_time: number, deltaMs: number): void {
    // Clamp dt so a hiccup (tab switch) can't make timers jump wildly.
    const dt = frameSeconds(deltaMs);
    this.escHold.update(dt);
    if (this.leaving) return;
    if (this.resting) return this.rest(dt);
    if (this.cut) return this.playCut(dt);
    if (this.startTalk()) return;
    this.elapsed += dt;
    this.hud.setClock(clock(this.elapsed));
    const k = this.keys;
    const JD = Phaser.Input.Keyboard.JustDown;
    const anyInput = [k.left, k.right, k.a, k.d, k.up, k.w, k.down, k.s, k.space, k.shift].some((key) => key.isDown);
    this.updateIdleArrow(!anyInput && !this.kicking, dt);

    this.handleSwap(JD(k.tab), JD(k.one), JD(k.two));

    const dashing = this.kicking ? false : this.flight ? this.fly(dt) : this.walk(dt);
    if (this.kicking) this.placeShadow();
    this.effects.updateTrail(dt, dashing);
    this.updateHint(dt);
    this.keyCard?.update(dt);
    this.quest?.update(dt, this.hero.picture.facing);
    this.power.update(dt);
    this.baddies.update(dt, this.hero.picture.facing);
    this.throws?.update(dt);
    if (this.resting) return; // that was the last of the zoom
    this.grabbers.update(dt);
    this.boss?.update(dt);
    this.yeti?.update(dt, this.didMove);
    this.asteroids?.update(dt);
    if (this.power.powers.magnet) this.pullDiamonds();
  }

  /* ---------- The big baddies' cutscenes (card 035) ---------- */

  /** Is it time for this level's big baddie to say their piece? Once per go, as soon as they come into view. */
  private startTalk(): boolean {
    if (this.kicking) return false;
    if (this.yeti?.beaten && !this.cuddled) {
      this.cuddled = true;
      return this.beginCut(this.yeti.actor, CUDDLE, CUDDLE_CLIP);
    }
    const talk = TALKS[this.def.id];
    if (!talk || this.talked) return false;
    const view = this.cameras.main.worldView;
    let actor: Actor | undefined;
    if (talk.who === 'bruno') {
      const b = this.baddies.bruno(view);
      if (b) actor = { x: b.x, feet: b.y, height: b.tall, art: b.pose(this.hero.x) };
    } else actor = talk.who === 'captain' ? this.boss?.actor : this.yeti?.actor;
    if (!actor || !view.contains(actor.x, actor.feet - 40) || Math.abs(actor.feet - this.hero.y) > TALK.level) return false;
    if (talk.who === 'captain') this.boss!.pose();
    this.talked = true;
    return this.beginCut(actor, talk, talkClip(this.def.id));
  }

  private beginCut(actor: Actor, talk: Talk, clip: string): true {
    this.arrow.setVisible(false);
    this.hint.setVisible(false);
    this.throws?.clear();
    this.cutTime = 0;
    this.cutX = actor.x;
    this.hero.face(actor.x >= this.hero.x ? 1 : -1);
    this.cut = new CutScene(this, this.hero, actor, talk, clip, this.sfx, () => this.endCut());
    return true;
  }

  /** One frame of a cutscene: the rest of the level waits; the hero comes down to the ground and stands still. */
  private playCut(dt: number): void {
    const body = this.hero.body;
    const k = this.keys;
    this.cutTime += dt;
    body.setVelocityX(0);
    const down = body.blocked.down || this.cutTime > RESCUE.landBy;
    if (down) body.setVelocity(0, 0).setGravityY(0).setAllowGravity(false);
    this.hero.picture.setAlpha(1).setFloat(false);
    this.hero.picture.setPose(down ? 'idle' : 'fall');
    this.hero.picture.tilt(0);
    this.placeShadow();
    if (this.yeti?.beaten) this.yeti.update(dt, false); // his dizzy stars, and the friends running over
    // The camera glides over until the two of them are in the middle.
    this.lookAhead += Phaser.Math.Clamp((this.cutX - this.hero.x) / 2 - this.lookAhead, -TALK.pan * dt, TALK.pan * dt);
    this.cameras.main.setFollowOffset(-this.lookAhead, this.followY);
    this.cut!.update(dt, Phaser.Input.Keyboard.JustDown(k.space));
  }

  /** Off we go again from the same spot, with a safe moment to start with. */
  private endCut(): void {
    this.cut = undefined;
    this.releaseKeys(); // the Space that skipped it isn't a jump
    this.hero.body.setAllowGravity(true);
    this.motor = new HeroMotor(HERO, HEROES[this.hero.heroId].special);
    this.baddies.keepSafe();
  }

  /* ---------- Stage 3: the zoom bar and friend rescue (card 033) ---------- */

  private buildZoom(): void {
    const lv = this.level;
    this.zoom = new ZoomBar(ZOOM.bolts, ZOOM.gemsPerBolt);
    this.throws = new Throws(this, this.hero, this.floors, lv.solids, this.sfx, {
      isDashing: () => this.motor.isDashing,
      isMagic: () => this.power.powers.magic,
      hit: (x) => this.baddies.bumpFrom(x),
    });
    this.rescue = new FriendRescue(this, this.hero, this.floors, lv.solids, this.sfx, {
      busy: this.def.quest,
      floating: !!this.def.flying,
      starsAbove: this.def.flying ? 78 : this.def.ride ? 100 : 46,
    });
  }

  /** A bump landed: some zoom goes. The last of it, and the hero needs a wee sit down. */
  private tire(n: number): void {
    const out = this.zoom!.lose(n);
    this.zoomHud?.set(this.zoom!.left);
    if (!out) return;
    this.resting = 'landing';
    this.restTime = 0;
    this.arrow.setVisible(false);
    this.hint.setVisible(false);
    this.throws!.clear();
    this.sfx.dizzy();
  }

  /**
   * One frame of the sit-down. Everything else in the level waits (no baddies, no clock), so nothing can happen to the hero.
   * They come down first; if they can't (a splash pool, a bounce pad, space) the friend comes to them where they are.
   */
  private rest(dt: number): void {
    const hero = this.hero;
    const body = hero.body;
    this.rescue!.dizzy(true);
    if (this.unicorn) {
      this.unicorn.setPose('idle');
      this.unicorn.update(dt);
    }
    if (!this.flight) this.placeShadow();
    if (this.resting === 'sitting') return;
    this.restTime += dt;
    hero.picture.setAlpha(1).setFloat(false);
    hero.picture.tilt(0);
    hero.picture.setPose('fall');
    body.setVelocityX(this.restTime < HIT.knockTime ? (this.baddies.knockVx ?? 0) : 0);
    const down = this.restTime > 0.1 && body.blocked.down;
    if (!down && !this.flight && !this.inWater() && this.restTime < RESCUE.landBy) return;
    this.resting = 'sitting';
    body.setVelocity(0, 0).setGravityY(0).setAllowGravity(false);
    hero.picture.setPose('idle');
    hero.picture.setSitting(!this.unicorn && !this.flight);
    this.rescue!.begin(() => {
      const full = this.zoom!.fillOne();
      this.zoomHud?.set(this.zoom!.left);
      return full;
    }, () => this.backOnTheirFeet());
  }

  private backOnTheirFeet(): void {
    this.resting = undefined;
    this.hero.picture.setSitting(false);
    this.effects.squash(JUICE.jumpStretch.x, JUICE.jumpStretch.y);
    if (this.flight) this.flight.push(0, 0);
    else this.hero.body.setAllowGravity(true);
    this.motor = new HeroMotor(HERO, HEROES[this.hero.heroId].special);
    this.baddies.keepSafe();
  }

  /** The ninja kick moves the hero itself; afterwards they start fresh, wearing their own hat again. */
  private freezeForKick(on: boolean): void {
    this.kicking = on;
    this.didMove = false;
    this.hero.body.setVelocity(0, 0).setGravityY(0).setAllowGravity(!on);
    this.hero.picture.setAlpha(1).setFloat(false);
    this.hero.picture.tilt(0);
    if (on) return;
    this.motor = new HeroMotor(HERO, HEROES[this.hero.heroId].special);
    this.hero.picture.setHat(currentPlayer()?.hat);
    this.sfx.jingle();
  }

  /** The space level: in the rocket, the arrows fly you any way (no gravity, nothing to fall off). */
  private boardRocket(): void {
    const hero = this.hero;
    hero.remove(hero.picture);
    this.rocket = new Rocket(this, hero.picture, hero.heroId).setScale(ROCKET.scale);
    hero.add(this.rocket);
    hero.setSize(ROCKET.bodyW, ROCKET.bodyH);
    hero.body.setSize(ROCKET.bodyW, ROCKET.bodyH).setOffset(0, 0).setAllowGravity(false);
    hero.picture.setPose('idle');
    this.shadow.setVisible(false);
    this.flight = new RocketMotor();
  }

  /** Clover's Meadow: the hero sits on Thistle. Running and jumping are the same; Thistle gallops. */
  private mountUnicorn(): void {
    const hero = this.hero;
    hero.remove(hero.picture);
    this.unicorn = new Unicorn(this, hero.picture);
    hero.add(this.unicorn);
    // A wider shadow under Thistle's hooves.
    this.shadow.setSize(HERO.width * 2.4, 14);
  }

  /** One frame of flying. Returns true while zooming (for the speed trail). */
  private fly(dt: number): boolean {
    const k = this.keys;
    const JD = Phaser.Input.Keyboard.JustDown;
    const out = this.flight!.step(
      {
        left: k.left.isDown || k.a.isDown,
        right: k.right.isDown || k.d.isDown,
        up: k.up.isDown || k.w.isDown || k.space.isDown,
        down: k.down.isDown || k.s.isDown,
        boostPressed: JD(k.shift),
      },
      dt,
    );
    this.hero.body.setVelocity(out.vx, out.vy);
    this.hero.face(out.facing);
    this.rocket!.fly(out.facing, out.vy, ROCKET.climb, out.boosting);
    this.updateLookAhead(out.facing, dt);
    if (out.boostStarted) this.sfx.dash();
    return out.boosting;
  }

  /** One frame of running and jumping. Returns true while dashing (for the speed trail). */
  private walk(dt: number): boolean {
    const k = this.keys;
    const JD = Phaser.Input.Keyboard.JustDown;
    const body = this.hero.body;
    const out = this.motor.step(
      {
        left: k.left.isDown || k.a.isDown,
        right: k.right.isDown || k.d.isDown,
        // JustDown must be called on each key every frame, so evaluate all three before OR-ing.
        jumpPressed: [JD(k.space), JD(k.up), JD(k.w)].some(Boolean),
        jumpHeld: k.space.isDown || k.up.isDown || k.w.isDown,
        dashPressed: JD(k.shift),
      },
      { onFloor: body.blocked.down, vy: body.velocity.y, gravity: WORLD.gravity },
      dt,
    );

    this.didMove = out.jumped || out.airJumped || out.dashStarted;
    body.setVelocityX(this.baddies.knockVx ?? out.vx);
    if (out.jumpVy !== undefined) body.setVelocityY(out.jumpVy);
    body.setGravityY(out.extraGravity);
    // Cap falling speed only. (Arcade's maxVelocity caps both directions, which would also
    // clip bounce-pad launches, so we clamp downward speed ourselves.)
    if (body.velocity.y > out.maxFallSpeed) body.setVelocityY(out.maxFallSpeed);
    this.updateWater(k.space.isDown || k.up.isDown || k.w.isDown, out.vx, dt);
    this.hero.face(out.facing);
    this.bridges.update(dt);
    if (this.unicorn) {
      // Riding: the hero sits still on the saddle and Thistle does the running.
      this.hero.picture.setPose('idle');
      this.unicorn.face(out.facing);
      this.unicorn.setPose(out.state);
      this.unicorn.update(dt);
    } else this.hero.picture.setPose(out.state);
    this.placeShadow();
    this.updateLookAhead(out.facing, dt);

    if (out.jumped) {
      this.sfx.jump();
      this.effects.squash(JUICE.jumpStretch.x, JUICE.jumpStretch.y);
    }
    if (out.landed) {
      this.sfx.land();
      this.effects.squash(JUICE.landSquash.x, JUICE.landSquash.y);
      this.effects.puffDust();
    }
    if (out.airJumped) {
      this.sfx.spin();
      this.hero.picture.spin(out.facing, CRYSTAL.spinTime);
      for (let i = 0; i < 6; i++) this.effects.sparkle(this.hero.x, this.hero.y, (i / 6) * Math.PI * 2);
    }
    // Flying pose while floating: lean forward into the flight, like a superhero.
    if (!this.unicorn) {
      this.hero.picture.setFloat(out.floating);
      this.hero.picture.tilt(out.floating ? 16 * out.facing : 0);
    } else this.unicorn.angle = out.floating ? -8 * out.facing : 0;
    if (out.floating) {
      this.sparkleTimer -= dt;
      if (this.sparkleTimer <= 0) {
        this.sparkleTimer = 0.09;
        this.effects.sparkle(this.hero.x + Phaser.Math.Between(-20, 20), this.hero.y + HERO.height / 2, Math.PI / 2);
      }
    }
    if (out.dashStarted) this.sfx.dash();
    if (this.lessons) {
      const canSpin = HEROES[this.hero.heroId].special.airJumps > 0;
      this.onLesson(this.lessons.step({ vx: out.vx, jumped: out.jumped, dashStarted: out.dashStarted, airJumped: out.airJumped, canSpin }, dt));
    }
    return out.dashing;
  }

  /** Draw and say what the key lessons ask (card 026). The game never waits for them. */
  private onLesson(e: LessonEvent): void {
    const card = this.keyCard!;
    const lesson = e.show ?? e.nudge;
    if (e.show) card.show(e.show.key, e.show.text);
    if (e.nudge) card.nudge();
    if (lesson && Voice.on) Voice.say(this, lessonClip(lesson.id), 'narrator');
    if (e.done) {
      card.done();
      Voice.stop();
      this.sfx.jingle();
    }
    if (e.finished) {
      if (Voice.on) Voice.say(this, lessonClip('done'), 'narrator');
      this.lessons = undefined;
      // Learned: next time level 1 just starts (Settings can bring the lessons back every go).
      const me = currentPlayer();
      if (me) updatePlayers(() => (me.extras.keyLessons = true));
    }
  }

  /** Diamond magnet: diamonds near the hero fly to them. */
  private pullDiamonds(): void {
    const r2 = POWERS.magnetRadius ** 2;
    for (const obj of this.gems.getChildren()) {
      const gem = obj as Phaser.Physics.Arcade.Image;
      if (!gem.body?.enable) continue;
      if ((gem.x - this.hero.x) ** 2 + (gem.y - this.hero.y) ** 2 > r2) continue;
      gem.disableBody(false, false);
      this.tweens.killTweensOf(gem);
      this.tweens.add({
        targets: gem,
        x: this.hero.x,
        y: this.hero.y,
        duration: 180,
        ease: 'Quad.In',
        onComplete: () => {
          gem.setVisible(false);
          this.countDiamond();
        },
      });
    }
  }

  /** Dropped diamonds (after a bump) are a small pool of bouncy gems that stay until grabbed (G1). */
  private buildDropped(): void {
    this.dropped = this.physics.add.group({ allowGravity: true, bounceY: 0.5, bounceX: 0.4, collideWorldBounds: true });
    for (let i = 0; i < HIT.dropMax * 2; i++) this.addDropped();
    this.physics.add.collider(this.dropped, this.solidBodies);
    this.physics.add.collider(this.dropped, this.oneWayBodies);
    this.physics.add.overlap(this.hero, this.dropped, (_h, obj) => {
      const gem = obj as Phaser.Physics.Arcade.Image;
      if (this.time.now < (gem.getData('grabAt') as number)) return;
      gem.disableBody(true, true);
      this.countDiamond();
    });
  }

  /** One more resting gem for the pool. */
  private addDropped(): Phaser.Physics.Arcade.Image {
    const gem = this.dropped.create(0, 0, 'diamond') as Phaser.Physics.Arcade.Image;
    return gem.setDepth(9).disableBody(true, true);
  }

  private dropDiamonds(n: number): void {
    const lost = this.bag.drop(n);
    this.hud.setCount(this.bag.count);
    this.scatter(this.hero.x, this.hero.y - 20, lost);
  }

  /** Throw `lost` bouncy grab-again diamonds out from (x, y) in a little fan. */
  private scatter(x: number, y: number, lost: number): void {
    for (let i = 0; i < lost; i++) {
      // The pool grows if it runs out, so a diamond is never lost for good (G1).
      const gem = (this.dropped.getFirstDead(false) as Phaser.Physics.Arcade.Image | null) ?? this.addDropped();
      gem.enableBody(true, x, y, true, true);
      gem.setData('grabAt', this.time.now + HIT.regrabAfter * 1000);
      const a = -Math.PI / 2 + ((i / Math.max(lost - 1, 1)) - 0.5) * 2.2;
      gem.setVelocity(Math.cos(a) * 260, Math.sin(a) * 420 - 100);
    }
  }

  private handleSwap(tab: boolean, one: boolean, two: boolean): void {
    let next: HeroId | undefined;
    if (one) next = 'logan';
    else if (two) next = 'islay';
    else if (tab) next = this.hero.heroId === 'logan' ? 'islay' : 'logan';
    if (!next || next === this.hero.heroId) return;

    this.hero.setHero(next);
    this.rocket?.paint(next);
    this.registry.set('lastHero', next);
    this.motor.setSpecial(HEROES[next].special);
    this.hud.setHero(next);
    this.sfx.swap();
    this.effects.squash(FX.swapPopScale, FX.swapPopScale);
  }

  /**
   * Crystal walls (M1b). They block normally. Logan's Thunder Dash smashes them: the collider's
   * "process" callback (like a filter that runs before the collision is resolved) returns false and
   * the wall bursts, so he zooms straight through without even slowing down.
   */
  private buildCrystals(): void {
    const walls: Phaser.GameObjects.Rectangle[] = [];
    for (const c of this.level.crystals) {
      // The physics box is an invisible rectangle; the art is a cluster of faceted crystals on top of it.
      const wall = this.add.rectangle(c.x, c.y - CRYSTAL.height / 2, CRYSTAL.width, CRYSTAL.height, CRYSTAL.colour, 0);
      this.physics.add.existing(wall, true);
      const art = drawCrystalWall(this, c.x, c.y);
      wall.setData('art', art);
      this.tweens.add({ targets: art, alpha: 0.8, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      walls.push(wall);
    }
    this.physics.add.collider(this.hero, walls, undefined, (_hero, wallObj) => {
      const wall = wallObj as Phaser.GameObjects.Rectangle;
      if (HEROES[this.hero.heroId].special.smashesCrystal && this.motor.isDashing) {
        this.smash(wall);
        return false;
      }
      this.lastCrystalPush = this.time.now;
      return true;
    });
  }

  /**
   * Stuck at a crystal wall for a while? Show the key that helps, as a picture (G4, G5):
   * a Shift key with a lightning zigzag for Logan, a wide Space bar with an up arrow for Islay.
   */
  private updateHint(dt: number): void {
    const pushing = this.time.now - this.lastCrystalPush < 150;
    this.crystalPushTime = pushing ? this.crystalPushTime + dt : 0;
    const show = this.crystalPushTime >= CRYSTAL.hintAfter;
    if (show && !this.hint.visible) this.drawHint();
    if (!show && this.hint.visible) {
      this.tweens.killTweensOf(this.hint);
      this.hint.setVisible(false);
    }
    // Follows the hero and bobs gently (one slow bob per second, G7).
    if (show) this.hint.setPosition(this.hero.x, this.hero.y - HERO.height - 30 + Math.sin(this.time.now / 160) * 5);
  }

  private drawHint(): void {
    this.hint.removeAll(true);
    this.hint.add(drawKeyHint(this, HEROES[this.hero.heroId].special.smashesCrystal));
    this.hint.setVisible(true).setScale(0.6);
    this.tweens.add({ targets: this.hint, scale: 1, duration: 300, ease: 'Back.Out' });
  }

  private smash(wall: Phaser.GameObjects.Rectangle): void {
    (wall.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    const art = wall.getData('art') as Phaser.GameObjects.Graphics;
    this.tweens.killTweensOf(art);
    art.setVisible(false);
    wall.setVisible(false);
    this.sfx.smash();
    // Sparkly shards fly forward and fade (rare event, so plain objects are fine; no pool needed).
    const dir = this.hero.body.velocity.x >= 0 ? 1 : -1;
    for (let i = 0; i < CRYSTAL.shards; i++) {
      const shard = this.add
        .rectangle(wall.x, wall.y - CRYSTAL.height / 2 + Math.random() * CRYSTAL.height, 14, 14, CRYSTAL.colour)
        .setStrokeStyle(2, 0xffffff)
        .setAngle(45)
        .setDepth(12);
      this.tweens.add({
        targets: shard,
        x: shard.x + dir * Phaser.Math.Between(60, 200),
        y: shard.y + Phaser.Math.Between(-80, 40),
        angle: 45 + Phaser.Math.Between(-180, 180),
        alpha: 0,
        scale: 0.4,
        duration: CRYSTAL.shardTime * 1000,
        ease: 'Cubic.Out',
        onComplete: () => shard.destroy(),
      });
    }
  }

  private backToTitle(): void {
    if (this.leaving) return;
    this.leaving = true;
    this.sfx.bye();
    this.scene.start('title');
  }

  /** Slide the camera's look-ahead smoothly when the hero turns, instead of whipping across. */
  private updateLookAhead(facing: 1 | -1, dt: number): void {
    const target = CAMERA.lookAhead * facing;
    const maxStep = ((2 * CAMERA.lookAhead) / CAMERA.lookAheadTurnTime) * dt;
    this.lookAhead += Phaser.Math.Clamp(target - this.lookAhead, -maxStep, maxStep);
    this.cameras.main.setFollowOffset(-this.lookAhead, this.followY);
  }

  private buildGround(): Phaser.GameObjects.Rectangle[] {
    const solids: Phaser.GameObjects.Rectangle[] = [];
    const theme = THEMES[this.def.theme];
    const add = (x: number, y: number, w: number, h: number, colour: number) => {
      const r = this.add.rectangle(x + w / 2, y + h / 2, w, h, colour).setStrokeStyle(4, theme.stroke);
      this.physics.add.existing(r, true); // true = static body: it never moves
      solids.push(r);
      drawGroundArt(this, theme, x, y, w, h);
    };
    // Ground (touching the bottom) is darker; raised blocks are lighter.
    for (const r of this.level.solids) add(r.x, r.y, r.w, r.h, r.y + r.h >= this.level.height ? theme.ground : theme.block);
    return solids;
  }

  /**
   * Water (card 020): see-through loch water drawn in front of the hero, with a pale surface line
   * that ripples slowly (calm motion, G7).
   */
  private buildWater(): void {
    for (const w of this.level.water) {
      // Shallow splash pools (stage 2) get a bright bottom, so they look like water and never like a hole.
      if (w.h <= 2 * this.level.tile) this.add.rectangle(w.x, w.y, w.w, w.h, 0x4cc9f0).setOrigin(0).setDepth(-9);
      this.add.rectangle(w.x, w.y, w.w, w.h, 0x2f6fde, 0.42).setOrigin(0).setDepth(12);
      const top = this.add.graphics().setDepth(12);
      const draw = (t: number) => {
        top.clear().fillStyle(0x9bf6ff, 0.8);
        for (let x = w.x; x < w.x + w.w; x += 8) top.fillRect(x, w.y - 3 + Math.sin(x / 40 + t) * 2, 8, 4);
      };
      draw(0);
      this.tweens.addCounter({ from: 0, to: Math.PI * 2, duration: 4000, repeat: -1, onUpdate: (tw) => draw(tw.getValue() ?? 0) });
    }
  }

  private inWater(): Phaser.Geom.Rectangle | undefined {
    const h = this.hero;
    for (const w of this.level.water) {
      if (h.x > w.x && h.x < w.x + w.w && h.y > w.y && h.y < w.y + w.h) return new Phaser.Geom.Rectangle(w.x, w.y, w.w, w.h);
    }
    return undefined;
  }

  /**
   * In the loch: without the water bubble, a splash pops you straight back out (nothing lost, G1).
   * With it you swim: slow sinking, hold jump to swim up, and a jump near the top leaps out.
   * Java analogy: an override applied after the motor's normal step, like a decorator.
   */
  private updateWater(jumpHeld: boolean, vx: number, dt: number): void {
    const w = this.inWater();
    const body = this.hero.body;
    const wet = !!w;
    if (wet && !this.wasWet) {
      this.sfx.splash();
      for (let i = 0; i < 6; i++) this.effects.sparkle(this.hero.x + Phaser.Math.Between(-24, 24), w.y, -Math.PI / 2 + Phaser.Math.FloatBetween(-0.6, 0.6));
    }
    this.wasWet = wet;
    if (!w) return;
    if (!this.power.powers.water) {
      body.setVelocityY(WATER.splashVy);
      return;
    }
    body.setGravityY(-WORLD.gravity * (1 - WATER.gravityScale));
    body.setVelocityX(vx * WATER.swimSlow);
    const nearTop = this.hero.y - HERO.height / 2 < w.y + 12;
    if (jumpHeld && nearTop) body.setVelocityY(HERO.jumpVelocity);
    else if (jumpHeld) body.setVelocityY(-WATER.swimUp);
    else if (body.velocity.y > WATER.sinkSpeed) body.setVelocityY(WATER.sinkSpeed);
    // Little air bubbles rise from the hero now and then.
    this.bubbleIn -= dt;
    if (this.bubbleIn <= 0) {
      this.bubbleIn = 0.5;
      const b = this.add.circle(this.hero.x + 10 * this.hero.picture.facing, this.hero.y - 30, 5).setStrokeStyle(2, 0xffffff, 0.9).setDepth(13);
      this.tweens.add({ targets: b, y: w.y, alpha: 0.2, duration: Math.max(200, (b.y - w.y) * 8), onComplete: () => b.destroy() });
    }
  }

  /**
   * One-way platforms: the hero jumps up through them from below and lands on top. In Arcade
   * Physics that is just "only collide on the body's top face" (checkCollision).
   */
  private buildOneWays(): void {
    const bodies: Phaser.GameObjects.Rectangle[] = [];
    for (const r of this.level.oneWays) {
      const plat = this.add.rectangle(r.x + r.w / 2, r.y + 12, r.w, 24).setVisible(false); // just the box to stand on
      // Wobbly bridges are drawn by BridgeRunner.
      if (!this.level.bridges.some((b) => b.x === r.x && b.y === r.y)) drawPlatform(this, THEMES[this.def.theme], r);
      this.physics.add.existing(plat, true);
      const body = plat.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      bodies.push(plat);
    }
    this.oneWayBodies = bodies;
    this.physics.add.collider(this.hero, bodies);
  }

  /** Bounce pads: touch one and BOING, up you go. Only while not already flying upwards (no double boing). */
  private buildBouncePads(): void {
    const pads = this.level.bouncePads.map((p) => {
      const pad = this.add.container(p.x, p.y, [drawMushroom(this)]);
      pad.setSize(64, 24);
      this.physics.add.existing(pad, true);
      (pad.body as Phaser.Physics.Arcade.StaticBody).setSize(64, 24).setOffset(-32, -24);
      return pad;
    });
    this.physics.add.overlap(this.hero, pads, (_h, padObj) => {
      const pad = padObj as Phaser.GameObjects.Container;
      if (this.hero.body.velocity.y < -100 || this.resting === 'sitting') return;
      this.hero.body.setVelocityY(LEVEL.bounceVelocity);
      this.sfx.bounce();
      this.effects.squash(JUICE.jumpStretch.x, JUICE.jumpStretch.y);
      this.tweens.killTweensOf(pad);
      pad.setScale(1.3, 0.6);
      this.tweens.add({ targets: pad, scaleX: 1, scaleY: 1, duration: 350, ease: 'Back.Out' });
    });
  }

  /** Diamonds (B10). Each one is collected once: its body switches off and it pops away. */
  private buildDiamonds(): void {
    const gems = (this.gems = this.physics.add.staticGroup());
    for (const d of this.level.diamonds) {
      const gem = gems.create(d.x, d.y, 'diamond') as Phaser.Physics.Arcade.Image;
      // A gentle shimmer, out of step from gem to gem so the trail twinkles (slow, G7).
      this.tweens.add({ targets: gem, scale: 1.12, duration: 900, yoyo: true, repeat: -1, delay: (d.x * 3) % 900, ease: 'Sine.InOut' });
    }
    this.physics.add.overlap(this.hero, gems, (_h, gemObj) => this.collect(gemObj as Phaser.Physics.Arcade.Image));
  }

  private collect(gem: Phaser.Physics.Arcade.Image): void {
    if (!gem.body?.enable) return;
    gem.disableBody(false, false);
    this.tweens.killTweensOf(gem);
    this.tweens.add({
      targets: gem,
      y: gem.y - 40,
      scale: 1.6,
      alpha: 0,
      duration: DIAMONDS.popTime * 1000,
      ease: 'Cubic.Out',
      onComplete: () => gem.setVisible(false),
    });
    this.twinkle(gem.x, gem.y);
    this.countDiamond();
  }

  /** Four tiny twinkles spring out from a grabbed diamond and fade (one soft burst, no flashing, G7). */
  private twinkle(x: number, y: number): void {
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      const p = this.add.image(x, y, 'puff').setTint(k % 2 ? 0xb8fbff : 0xffffff).setScale(0.6).setDepth(11);
      this.tweens.add({
        targets: p, x: x + Math.cos(a) * 34, y: y + Math.sin(a) * 34, scale: 0.15, alpha: 0,
        duration: 320, ease: 'Cubic.Out', onComplete: () => p.destroy(),
      });
    }
  }

  /** Add one diamond: ding (rising notes for quick grabs) and bump the counter. */
  private countDiamond(): void {
    const step = this.bag.collect(this.time.now / 1000);
    this.sfx.ding(step);
    this.hud.setCount(this.bag.count);
    this.hud.bumpGem();
    if (this.zoom?.collect()) {
      this.zoomHud?.set(this.zoom.left);
      this.sfx.lantern();
    }
  }

  /**
   * The finish: a tartan flag, or Wisp's door in a lantern-quest level (drawn by the quest runner).
   * Touching it starts the party (G6); a shut door makes Wisp show what's still missing instead.
   */
  private buildFinish(): void {
    const f = this.level.finish;
    // In the rocket you can fly past at any height, so the finish reaches from top to bottom.
    const zone = this.def.flying ? this.add.zone(f.x, this.level.height / 2, 160, this.level.height) : this.add.zone(f.x, f.y - 200, 120, 400);
    this.physics.add.existing(zone, true);
    this.physics.add.overlap(this.hero, zone, () => {
      if (this.resting) return; // up on their feet first
      if (this.quest && !this.quest.tryDoor()) {
        this.forceArrowUntil = this.time.now + 4000;
        return;
      }
      if (this.yeti && !this.yeti.beaten) return; // the yeti first!
      this.finish();
    });
    if (this.quest) return;
    drawFlag(this, f.x, f.y);
  }

  private finish(): void {
    if (this.leaving) return;
    this.leaving = true;
    this.hero.body.setVelocity(0, this.hero.body.velocity.y);
    this.arrow.setVisible(false);
    // The bagpipe sting (Music) is the end-of-level fanfare now.
    Music.for(this).sting();
    this.effects.squash(JUICE.jumpStretch.x, JUICE.jumpStretch.y);
    this.time.delayedCall(1200, () => {
      fadeOut(this, 400, () =>
        this.scene.start('celebrate', {
          hero: this.hero.heroId,
          diamonds: this.bag.count,
          total: this.level.diamonds.length,
          level: this.levelIndex,
          friend: this.quest?.friendId,
          friends: this.yeti ? YETI_FRIENDS : undefined,
          seconds: this.elapsed,
          par: parTime(Math.abs(this.level.finish.x - this.level.start.x), HERO.runSpeed, this.level.items.length),
        }),
      );
    });
  }

  private updateIdleArrow(idle: boolean, dt: number): void {
    this.idle.update(idle, dt);
    const show = (idle && this.idle.progress >= 1) || this.time.now < this.forceArrowUntil;
    if (show && !this.arrow.visible) {
      this.arrow.setVisible(true).setAlpha(0);
      this.tweens.add({ targets: this.arrow, alpha: 1, duration: 400 });
    }
    if (!show) this.arrow.setVisible(false);
    if (!show) return;
    // Points to the finish, or in a lantern quest to the nearest missing lantern (which may be behind
    // you), and nudges that way slowly, once a second.
    const targetX = this.quest ? this.quest.targetX(this.hero.x) : (this.yeti?.targetX ?? this.level.finish.x);
    const dir = targetX < this.hero.x - 20 ? -1 : 1;
    this.arrow.setScale(dir, 1);
    this.arrow.setPosition(this.hero.x + dir * (110 + Math.sin(this.time.now / 160) * 12), this.hero.y - 20);
  }

  /** Keep the shadow on the floor below the hero, smaller and fainter the higher they are. */
  private placeShadow(): void {
    const feetY = this.hero.y + HERO.height / 2;
    const floorY = groundBelow(this.hero.x, feetY, HERO.width / 2 - 4, this.floors);
    if (floorY === undefined) {
      this.shadow.setVisible(false);
      return;
    }
    const s = shadowScale(floorY - feetY, SHADOW.fadeOver, SHADOW.minScale);
    this.shadow
      .setVisible(true)
      .setPosition(this.hero.x, floorY - 2 + this.bridges.dipAt(this.hero.x, floorY))
      .setScale(s)
      .setAlpha(s);
  }

  private releaseKeys(): void {
    this.input.keyboard?.resetKeys();
  }
}
