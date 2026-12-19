import Phaser from 'phaser';
import { CAMERA, FX, HERO, HEROES, JUICE, WORLD, type HeroId } from '../config/tuning';
import { Hero } from '../entities/Hero';
import { MEADOW_PLATFORMS, MEADOW_START } from '../levels/meadow';
import { buildBackdrop } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { HeroMotor } from '../systems/HeroMotor';
import { Sfx } from '../systems/Sfx';

type Keys = Record<
  'left' | 'right' | 'a' | 'd' | 'up' | 'w' | 'space' | 'shift' | 'tab' | 'one' | 'two',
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
  private trail: Phaser.GameObjects.Rectangle[] = [];
  private trailTimer = 0;
  private hudFace!: Phaser.GameObjects.Rectangle;
  /** Current camera look-ahead in px; glides towards facing × CAMERA.lookAhead. */
  private lookAhead = 0;
  private startHero: HeroId = 'logan';
  private dust: Phaser.GameObjects.Image[] = [];
  private escHold!: EscHold;
  private sfx!: Sfx;
  private leaving = false;

  constructor() {
    super('level');
  }

  init(data: { hero?: HeroId } = {}): void {
    // Scenes are reused on restart, so reset run state here, not in the constructor.
    this.startHero = data.hero ?? 'logan';
    this.dust = [];
    this.leaving = false;
    this.trail = [];
    this.trailTimer = 0;
    this.lookAhead = CAMERA.lookAhead;
  }

  create(): void {
    this.physics.world.setBounds(0, 0, WORLD.width, WORLD.height);
    buildBackdrop(this);
    this.sfx = Sfx.for(this);
    this.cameras.main.fadeIn(350, 205, 239, 253);

    const solids = this.buildGround();

    this.hero = new Hero(this, MEADOW_START.x, MEADOW_START.y, this.startHero);
    this.motor = new HeroMotor(HERO);
    this.physics.add.collider(this.hero, solids);

    this.buildTrailPool();
    this.buildDustPool();
    this.buildHud();
    this.escHold = new EscHold(this, () => this.backToTitle());

    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD.width, WORLD.height);
    cam.setRoundPixels(true);
    cam.startFollow(this.hero, true, CAMERA.followLerp, CAMERA.followLerp);
    cam.setFollowOffset(-this.lookAhead, 0);

    // addKey captures the key, so Space won't scroll the page and Tab won't move browser focus (G8).
    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = kb.addKeys({
      left: K.LEFT, right: K.RIGHT, a: K.A, d: K.D, up: K.UP, w: K.W,
      space: K.SPACE, shift: K.SHIFT, tab: K.TAB, one: K.ONE, two: K.TWO,
    }) as Keys;
    // If the window loses focus with a key held, don't leave the hero running forever.
    this.game.events.on(Phaser.Core.Events.BLUR, this.releaseKeys, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.BLUR, this.releaseKeys, this);
    });
  }

  update(_time: number, deltaMs: number): void {
    // Clamp dt so a hiccup (tab switch) can't make timers jump wildly.
    const dt = Math.min(deltaMs / 1000, 1 / 20);
    this.escHold.update(dt);
    const k = this.keys;
    const JD = Phaser.Input.Keyboard.JustDown;

    this.handleSwap(JD(k.tab), JD(k.one), JD(k.two));

    const body = this.hero.body;
    const out = this.motor.step(
      {
        left: k.left.isDown || k.a.isDown,
        right: k.right.isDown || k.d.isDown,
        // JustDown must be called on each key every frame, so evaluate all three before OR-ing.
        jumpPressed: [JD(k.space), JD(k.up), JD(k.w)].some(Boolean),
        dashPressed: JD(k.shift),
      },
      { onFloor: body.blocked.down, vy: body.velocity.y, gravity: WORLD.gravity },
      dt,
    );

    body.setVelocityX(out.vx);
    if (out.jumpVy !== undefined) body.setVelocityY(out.jumpVy);
    body.setGravityY(out.extraGravity);
    this.hero.face(out.facing);
    this.updateLookAhead(out.facing, dt);

    if (out.jumped) {
      this.sfx.jump();
      this.squash(JUICE.jumpStretch.x, JUICE.jumpStretch.y);
    }
    if (out.landed) {
      this.sfx.land();
      this.squash(JUICE.landSquash.x, JUICE.landSquash.y);
      this.puffDust();
    }
    if (out.dashStarted) this.sfx.dash();
    this.updateTrail(dt, out.dashing);
  }

  private handleSwap(tab: boolean, one: boolean, two: boolean): void {
    let next: HeroId | undefined;
    if (one) next = 'logan';
    else if (two) next = 'islay';
    else if (tab) next = this.hero.heroId === 'logan' ? 'islay' : 'logan';
    if (!next || next === this.hero.heroId) return;

    this.hero.setHero(next);
    this.hudFace.setFillStyle(HEROES[next].body);
    this.sfx.swap();
    this.squash(FX.swapPopScale, FX.swapPopScale);
  }

  /** Squash/stretch the hero's picture (never the body), then spring back to rest (game-feel skill). */
  private squash(sx: number, sy: number): void {
    const pic = this.hero.picture;
    this.tweens.killTweensOf(pic);
    pic.setScale(sx * Math.sign(pic.scaleX || 1), sy);
    this.tweens.add({ targets: pic, scaleX: 1, scaleY: 1, duration: JUICE.squashTime * 1000, ease: 'Back.Out' });
  }

  private puffDust(): void {
    const feetY = this.hero.y + HERO.height / 2 - 4;
    for (let i = 0; i < JUICE.dustPuffs; i++) {
      const puff = this.dust.find((d) => !d.visible);
      if (!puff) return;
      const dir = i - (JUICE.dustPuffs - 1) / 2;
      puff.setPosition(this.hero.x + dir * 14, feetY).setScale(0.8).setAlpha(0.7).setVisible(true);
      this.tweens.add({
        targets: puff,
        x: puff.x + dir * 26,
        y: feetY - 10,
        scale: 1.6,
        alpha: 0,
        duration: JUICE.dustTime * 1000,
        ease: 'Sine.Out',
        onComplete: () => puff.setVisible(false),
      });
    }
  }

  private buildDustPool(): void {
    for (let i = 0; i < JUICE.dustPoolSize; i++) {
      this.dust.push(this.add.image(0, 0, 'puff').setTint(0xf1f5e1).setVisible(false).setDepth(11));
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
    this.cameras.main.setFollowOffset(-this.lookAhead, 0);
  }

  private updateTrail(dt: number, dashing: boolean): void {
    if (!dashing) return;
    this.trailTimer -= dt;
    if (this.trailTimer > 0) return;
    this.trailTimer = FX.trailInterval;
    // Reuse a pooled after-image instead of creating new objects every frame (E5).
    const ghost = this.trail.find((g) => !g.visible);
    if (!ghost) return;
    ghost
      .setPosition(this.hero.x, this.hero.y)
      .setFillStyle(this.hero.colours.trail, FX.trailAlpha)
      .setVisible(true)
      .setAlpha(1);
    this.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: FX.trailFadeTime * 1000,
      onComplete: () => ghost.setVisible(false),
    });
  }

  private buildTrailPool(): void {
    for (let i = 0; i < FX.trailPoolSize; i++) {
      const r = this.add.rectangle(0, 0, HERO.width, HERO.height, 0xffffff).setVisible(false);
      r.setDepth(-1);
      this.trail.push(r);
    }
    this.hero.setDepth(10);
  }

  private buildGround(): Phaser.GameObjects.Rectangle[] {
    const solids: Phaser.GameObjects.Rectangle[] = [];
    const add = (x: number, y: number, w: number, h: number, colour: number) => {
      const r = this.add.rectangle(x + w / 2, y + h / 2, w, h, colour).setStrokeStyle(4, 0x3a5a40);
      this.physics.add.existing(r, true); // true = static body: it never moves
      solids.push(r);
    };
    add(0, WORLD.height - WORLD.groundHeight, WORLD.width, WORLD.groundHeight, 0x80b918);
    for (const p of MEADOW_PLATFORMS) add(p.x, p.y, p.w, p.h, 0xa7c957);
    return solids;
  }

  private buildHud(): void {
    // Icons only (G5): a big face badge showing who is playing.
    this.hudFace = this.add
      .rectangle(48, 48, 56, 56, HEROES[this.hero.heroId].body)
      .setStrokeStyle(5, 0xffffff)
      .setScrollFactor(0)
      .setDepth(100);
  }

  private releaseKeys(): void {
    this.input.keyboard?.resetKeys();
  }
}
