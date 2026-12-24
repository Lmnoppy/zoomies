import Phaser from 'phaser';
import { TALE, taleClip, taleId, type TalePart, type TalePicture } from '../config/tale';
import { HEROES, MENUS, TALE_SHOW, VIEW, type HeroId } from '../config/tuning';
import { ART_BOX, drawAlert, drawPot, HEAD } from '../entities/Baddie';
import { FRIEND_ART } from '../entities/Friends';
import { HeroPicture } from '../entities/HeroPicture';
import { Rocket } from '../entities/Rocket';
import { storyImage, type StoryArtKey } from '../entities/storyArt';
import { STORYBOARD_HOLE as HOLE } from '../config/palette';
import { buildBackdrop, FONT, seeded } from '../systems/Backdrop';
import { drawBlackHole } from '../systems/BlackHole';
import { drawCaptainHat } from '../systems/BossRunner';
import { EscHold } from '../systems/EscHold';
import { fadeIn, fadeOut } from '../systems/fade';
import { drawBiscuit } from '../systems/FriendRescue';
import { frameSeconds } from '../systems/frame';
import { Music } from '../systems/Music';
import { currentPlayer, updatePlayers } from '../systems/Players';
import { Sfx } from '../systems/Sfx';
import { drawThrow } from '../systems/Throws';
import { Voice } from '../systems/Voice';
import { YETI_FRIENDS } from '../systems/YetiRunner';
import { SEEN } from './StoryScene';

/** Where the star hangs, and where everybody stands. */
const STAR = { x: 420, y: 235 };
const FEET = 565;
const MID = VIEW.width / 2;
/** The wizard who tells the story: where his cloud floats, and how big he is. */
const WIZARD = { x: 122, y: 672, box: 280 };
/** The wee planet, seen from space. */
const PLANET = { x: 610, y: 470, r: 88 };
/** The wizard has the left of the screen, so pictures on the ground are drawn a touch smaller, to his right. */
const STAGE_SCALE = 0.86;
/** Told out in space; everything else happens down on the planet. */
const IN_SPACE: readonly TalePicture[] = ['hole', 'hiccup', 'burst', 'burp', 'float'];

/** The stories this player has heard, the big story's parts included. */
export const heardTales = (): readonly string[] => (currentPlayer()?.extras[SEEN] as string[] | undefined) ?? [];

/**
 * The narrator's big story (card 034), full screen: a wizard on a wee cloud tells it, with a new picture for
 * each line, out in space beside the black hole or down on the planet. Pages turn by themselves when he finishes speaking; Space (or →) turns now,
 * ← goes back, Esc skips to the map. The last page goes on by itself too, so nobody is ever stuck (G4).
 * Java analogy: a slideshow controller, with one painter method per slide.
 */
export class TaleScene extends Phaser.Scene {
  private part: TalePart = 'open';
  private hero: HeroId = 'logan';
  private page = 0;
  private shownAt = 0;
  private ready = false;
  private leaving = false;
  /** The page's picture, and the part of it that goes behind the hills. */
  private layer!: Phaser.GameObjects.Container;
  private behind!: Phaser.GameObjects.Container;
  /** Deep space, drawn over the hills for the pictures that happen out there. */
  private space!: Phaser.GameObjects.Container;
  private wizard!: Phaser.GameObjects.Image;
  private words!: Phaser.GameObjects.Text;
  private dots: Phaser.GameObjects.Arc[] = [];
  private turnTimer?: Phaser.Time.TimerEvent;
  private escHold!: EscHold;
  /** This page's sound effects still to come. */
  private sounds: Phaser.Time.TimerEvent[] = [];

  constructor() {
    super('tale');
  }

  init(data: { part?: TalePart; hero?: HeroId }): void {
    this.part = data.part ?? 'open';
    this.hero = data.hero ?? 'logan';
    this.page = 0;
    this.ready = false;
    this.leaving = false;
    this.dots = [];
    this.turnTimer = undefined;
    this.sounds = [];
  }

  preload(): void {
    if (Voice.on) Voice.load(this, TALE[this.part].map((_, i) => taleClip(this.part, i)));
  }

  create(): void {
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    fadeIn(this, 400);
    this.space = this.buildSpace();
    this.layer = this.add.container(0, 0);
    this.behind = this.add.container(0, 0).setDepth(-88);
    this.add.graphics().fillStyle(0x0a0828, 0.85).fillRoundedRect(250, 588, 1000, 116, 30).lineStyle(4, 0xffd34d, 0.8).strokeRoundedRect(250, 588, 1000, 116, 30);
    this.words = this.add.text(750, 637, '', { fontFamily: FONT, fontSize: '28px', color: '#ffffff', align: 'center', wordWrap: { width: 950 } }).setOrigin(0.5);
    const n = TALE[this.part].length;
    for (let i = 0; i < n; i++) this.dots.push(this.add.circle(750 + (i - (n - 1) / 2) * 28, 690, 6, 0xffffff, 0.35));

    this.buildWizard();

    this.escHold = new EscHold(this, () => this.finish());
    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.off('keydown', this.onKey, this);
      Voice.stop();
    });
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
    this.show(0);
  }

  update(_t: number, deltaMs: number): void {
    this.escHold.update(frameSeconds(deltaMs));
  }

  private show(i: number): void {
    const pages = TALE[this.part];
    this.page = Phaser.Math.Clamp(i, 0, pages.length - 1);
    const p = pages[this.page];
    this.shownAt = this.time.now;
    this.turnTimer?.remove();
    this.words.setText(p.text).setAlpha(0);
    this.tweens.add({ targets: this.words, alpha: 1, duration: 300 });
    this.dots.forEach((d, k) => d.setFillStyle(k === this.page ? 0xffd34d : 0xffffff, k === this.page ? 1 : 0.35));
    for (const c of [this.layer, this.behind]) {
      c.list.forEach((o) => this.tweens.killTweensOf(o));
      c.removeAll(true);
    }
    this.sounds.splice(0).forEach((t) => t.remove());
    const inSpace = IN_SPACE.includes(p.picture);
    this.space.setVisible(inSpace);
    const k = inSpace ? 1 : STAGE_SCALE;
    this.layer.setScale(k).setPosition(VIEW.width * (1 - k), FEET * (1 - k)); // feet stay on the ground
    this.paint(p.picture);
    // He lifts his staff to start each line.
    this.tweens.killTweensOf(this.wizard);
    this.wizard.setAngle(0).setY(WIZARD.y);
    this.tweens.add({ targets: this.wizard, angle: -7, duration: 260, yoyo: true, ease: 'Sine.Out', onComplete: () => this.sway(this.wizard, { y: WIZARD.y - 8, angle: 2 }, 1100) });
    const last = this.page === pages.length - 1;
    const next = (wait: number) => {
      this.turnTimer = this.time.delayedCall(wait * 1000, () => (last ? this.finish() : this.show(this.page + 1)));
    };
    const key = taleClip(this.part, this.page);
    if (Voice.on && this.cache.audio.exists(`voice-${key}`)) Voice.say(this, key, 'narrator', () => next(last ? TALE_SHOW.lastPause : TALE_SHOW.pause));
    else next(TALE_SHOW.readBase + p.text.length * TALE_SHOW.readPerLetter);
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready || this.leaving) return;
    // A short pause per page, so mashing Space can't flick through the whole story (G8).
    if (this.time.now - this.shownAt < TALE_SHOW.mashGuard * 1000) return;
    if (['Space', 'Enter', 'ArrowRight', 'KeyD'].includes(e.code)) {
      Sfx.for(this).select(true);
      if (this.page === TALE[this.part].length - 1) this.finish();
      else this.show(this.page + 1);
    } else if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && this.page > 0) {
      Sfx.for(this).select(false);
      this.show(this.page - 1);
    }
  }

  /** Remember this part was told, and go (back) to the map. */
  private finish(): void {
    if (this.leaving) return;
    this.leaving = true;
    this.turnTimer?.remove();
    Voice.stop();
    const p = currentPlayer();
    if (p) updatePlayers(() => (p.extras[SEEN] = [...new Set([...heardTales(), taleId(this.part)])]));
    fadeOut(this, 350, () => this.scene.start('map', { hero: this.hero }));
  }

  /** The storyteller, floating on a cloud of stardust beside his words. */
  private buildWizard(): void {
    const cloud = this.add.graphics();
    cloud.fillStyle(0xf3edff, 1).fillEllipse(WIZARD.x, WIZARD.y + 6, 200, 44).fillCircle(WIZARD.x - 58, WIZARD.y - 6, 27).fillCircle(WIZARD.x + 6, WIZARD.y - 4, 24).fillCircle(WIZARD.x + 62, WIZARD.y - 4, 25);
    this.wizard = storyImage(this, 'wizard', WIZARD.x, WIZARD.y, WIZARD.box);
    cloud.setDepth(5);
    this.wizard.setDepth(6);
    // A few slow sparkles off the end of his staff.
    for (let i = 0; i < 3; i++) {
      const spark = this.add.star(WIZARD.x + 84, WIZARD.y - 190, 4, 3, 9, 0xffe9a8).setDepth(7).setAlpha(0);
      this.tweens.add({ targets: spark, x: spark.x + 24 - i * 26, y: spark.y - 70, angle: 90, alpha: { from: 0.9, to: 0 }, duration: 2400, delay: i * 800, repeat: -1, ease: 'Sine.Out' });
    }
  }

  /** Deep space: stars all the way down, the black hole big and close, and the wee planet far below. */
  private buildSpace(): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const g = this.add.graphics();
    g.fillGradientStyle(0x05041a, 0x05041a, 0x1d1450, 0x1d1450, 1).fillRect(0, 0, VIEW.width, VIEW.height);
    const rnd = seeded(19);
    for (let i = 0; i < 170; i++) g.fillStyle(0xffffff, 0.3 + rnd() * 0.6).fillCircle(rnd() * VIEW.width, rnd() * VIEW.height, rnd() < 0.8 ? 1.2 : 2.2);
    c.add([g, drawBlackHole(this, HOLE.x, HOLE.y).setScale(1.12), this.planet()]);
    return c;
  }

  /** Our planet: green hills, a wee loch and snow on top, with a soft glow round it. */
  private planet(): Phaser.GameObjects.Container {
    const { x, y, r } = PLANET;
    const g = this.add.graphics();
    for (let i = 4; i >= 1; i--) g.fillStyle(0x8ecae6, 0.1).fillCircle(0, 0, r + i * 7);
    g.fillStyle(0x4c9f70, 1).fillCircle(0, 0, r);
    g.fillStyle(0x8fe388, 1).fillEllipse(-28, 14, 78, 44).fillEllipse(34, -20, 58, 34);
    g.fillStyle(0x4cc9f0, 1).fillEllipse(26, 34, 62, 24).fillEllipse(-42, -26, 36, 16);
    g.fillStyle(0xffffff, 1).fillEllipse(0, -r + 13, 76, 22);
    g.lineStyle(5, 0x0a0828, 1).strokeCircle(0, 0, r);
    return this.add.container(x, y, [g]);
  }

  /** Diamonds pouring out of the star and falling, smaller and smaller, down to the planet. */
  private fall(from: { x: number; y: number }, count = 34): void {
    for (let i = 0; i < count; i++) {
      const d = this.put(this.add.image(from.x, from.y, 'diamond').setScale(0.3));
      const a = i * 2.4; // spread evenly all round
      const out = { x: from.x + Math.cos(a) * (70 + (i % 5) * 26), y: from.y + Math.sin(a) * (50 + (i % 4) * 22) };
      const land = { x: PLANET.x + Math.cos(a * 1.7) * PLANET.r * 0.62, y: PLANET.y + Math.sin(a * 1.7) * PLANET.r * 0.55 };
      const delay = 500 + i * 75;
      this.tweens.chain({
        targets: d,
        tweens: [
          { x: out.x, y: out.y, scale: 1.9, duration: 500, ease: 'Quad.Out' },
          { x: land.x, y: land.y, scale: 0.42, angle: 300, duration: 1500, delay, ease: 'Sine.In' },
        ],
      });
    }
  }

  // ---- The pictures -------------------------------------------------------------------------------

  private put<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.add(o);
    return o;
  }

  /** A sound `delay` seconds into the page, unless the page has turned by then. */
  private soundAt(delay: number, play: (sfx: Sfx) => void): void {
    this.sounds.push(this.time.delayedCall(delay * 1000, () => play(Sfx.for(this))));
  }

  /** A slow, gentle to and fro (G7). */
  private sway(o: Phaser.GameObjects.GameObject, to: object, duration = 900, delay = 0): void {
    this.tweens.add({ targets: o, ...to, duration, delay, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  private art(key: StoryArtKey, x: number, box: number, left = false): Phaser.GameObjects.Image {
    const img = this.put(storyImage(this, key, x, FEET, box));
    if (left) img.setFlipX(!img.flipX);
    return img;
  }

  /** The great star beside the black hole. `glow` 0 to 1. */
  private star(glow = 1, scale = 1): Phaser.GameObjects.Container {
    const halo = this.add.graphics();
    for (let i = 6; i >= 1; i--) halo.fillStyle(0xffe9a8, 0.09 * glow).fillCircle(0, 0, 60 + i * 18);
    const body = this.add.star(0, 0, 5, 38, 84, 0xffd34d).setStrokeStyle(6, 0xffffff);
    return this.put(this.add.container(STAR.x, STAR.y, [halo, body]).setScale(scale));
  }

  /** Diamonds flying from one place and landing across the planet. */
  private shower(from: { x: number; y: number }, count = 26): void {
    for (let i = 0; i < count; i++) {
      const d = this.put(this.add.image(from.x, from.y, 'diamond').setScale(0.4));
      const x = 90 + ((i * 397) % (VIEW.width - 180));
      this.tweens.add({ targets: d, x, duration: 1500, delay: (i % 9) * 110, ease: 'Sine.Out' });
      this.tweens.add({ targets: d, y: FEET - 10 - ((i * 53) % 70), scale: 1.3, angle: 360, duration: 1500, delay: (i % 9) * 110, ease: 'Quad.In' });
    }
  }

  private lyingDiamonds(): void {
    for (let i = 0; i < 12; i++) this.put(this.add.image(100 + i * 98, FEET - 4 - ((i * 53) % 34), 'diamond').setScale(1.1));
  }

  private captain(x: number, box: number): Phaser.GameObjects.Container {
    const hat = this.add.graphics({ x: 8, y: -box * 0.76 }).setScale(box / 173);
    drawCaptainHat(hat);
    return this.put(this.add.container(x, FEET, [storyImage(this, 'grabber', 0, 0, box), hat]));
  }

  private kid(id: HeroId, x: number, scale = 2.4, dir: 1 | -1 = 1): HeroPicture {
    const pic = new HeroPicture(this, x, FEET, id).setScale(scale);
    if (id === this.hero) pic.setHat(currentPlayer()?.hat);
    pic.face(dir);
    this.add.existing(pic);
    return this.put(pic);
  }

  private friends(y = FEET): void {
    YETI_FRIENDS.forEach((id, i) => {
      const f = this.art(id === 'ember' ? 'dragon-well' : FRIEND_ART[id], 150 + i * 196, 170).setY(y);
      this.sway(f, { y: y - 14 }, 800, i * 130);
    });
  }

  private paint(picture: TalePicture): void {
    switch (picture) {
      case 'hole': {
        this.sway(this.star(), { angle: 5 }, 1600);
        // A wee ship of light circling in towards the hole, to look at while he talks about it.
        for (let i = 0; i < 3; i++) {
          const ring = this.put(this.add.circle(HOLE.x, HOLE.y, 260).setStrokeStyle(5, 0xfff1c1, 0.55));
          this.tweens.add({ targets: ring, scale: 0.45, alpha: 0, duration: 3600, delay: i * 1200, repeat: -1, ease: 'Sine.In' });
        }
        break;
      }
      case 'hiccup': {
        const s = this.star();
        this.sway(s, { angle: 7 }, 1100);
        // The hiccup: one soft hop at the end of the line.
        this.tweens.add({ targets: s, scale: 1.18, y: STAR.y - 24, delay: 4800, duration: 260, yoyo: true, ease: 'Sine.Out' });
        this.soundAt(4.8, (sfx) => sfx.hic());
        break;
      }
      case 'burst': {
        const s = this.star();
        this.tweens.add({ targets: s, scale: 1.7, alpha: 0, duration: 700, ease: 'Sine.Out' });
        this.fall(STAR);
        this.soundAt(0, (sfx) => (sfx.starPop(), sfx.shower()));
        break;
      }
      case 'burp': {
        this.sway(this.star(0.6, 0.75), { scale: 0.82 }, 1400);
        if (this.page === 0) this.soundAt(4.6, (sfx) => sfx.burp());
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (0.15 + (i / 8) * 0.7);
          const puff = this.put(this.add.image(HOLE.x, HOLE.y, i % 2 ? 'diamond' : 'puff').setScale(0.3).setAlpha(0));
          this.tweens.add({
            targets: puff, x: HOLE.x + Math.cos(a) * 420, y: HOLE.y + Math.sin(a) * 260, scale: i % 2 ? 1.6 : 3,
            alpha: { from: 1, to: 0 }, duration: 2400, delay: 600 + i * 140, repeat: -1, repeatDelay: 900, ease: 'Sine.Out',
          });
        }
        break;
      }
      case 'baddies': {
        // The diamonds come raining down out of the sky…
        this.shower({ x: MID, y: -180 });
        // …and the sleeping baddies hop up, one after another.
        (['wolf', 'skeleton', 'zombie', 'orc'] as const).forEach((id, i) => {
          const b = this.art(id, 230 + i * 270, id === 'orc' ? 260 : 210, i > 1).setAngle(-78);
          const delay = 900 + i * 250;
          this.tweens.add({ targets: b, angle: 0, duration: 450, delay, ease: 'Back.Out' });
          this.soundAt(delay / 1000, (sfx) => sfx.jump());
          this.tweens.add({ targets: b, y: FEET - 46, duration: 230, delay, yoyo: true, ease: 'Sine.Out' });
          this.sway(b, { angle: 4 }, 700, delay + 600);
        });
        break;
      }
      case 'yeti': {
        // He gets a fright (a hop and a "!"), then the snowballs start.
        const yeti = this.art('yeti', 1010, 330, true);
        const eek = this.put(drawAlert(this, 1010, FEET - 370).setVisible(true).setScale(1.8));
        this.tweens.add({ targets: yeti, y: FEET - 60, duration: 220, delay: 400, yoyo: true, repeat: 1, ease: 'Sine.Out' });
        this.tweens.add({ targets: eek, alpha: 0, duration: 400, delay: 1700 });
        this.sway(yeti, { angle: 4 }, 900, 1400);
        this.soundAt(0.4, (sfx) => sfx.warn());
        this.art('wisp', 150, 150);
        this.art('clover', 280, 140);
        for (let i = 0; i < 3; i++) {
          const ball = this.put(this.add.circle(880, 380, 22, 0xffffff).setStrokeStyle(3, 0x9fb0dd).setVisible(false));
          const delay = 1700 + i * 800;
          this.tweens.add({ targets: ball, x: 360, duration: 1700, delay, repeat: -1, repeatDelay: 700, onStart: () => ball.setVisible(true) });
          this.tweens.add({ targets: ball, y: 250, duration: 850, delay, yoyo: true, repeat: -1, repeatDelay: 700, ease: 'Sine.Out' });
        }
        break;
      }
      case 'heroes': {
        (['logan', 'islay'] as const).forEach((id, i) => {
          const pic = this.kid(id, i ? VIEW.width + 160 : -430, 2.8, i ? -1 : 1);
          pic.setPose('run');
          this.soundAt(0.2 + i * 0.2, (sfx) => sfx.dash());
          // Their trail: puffs in their own colour, left behind as they zoom in and fading away.
          for (let k = 0; k < 10; k++) {
            const reach = (k / 9) * (MID - 170 + 60);
            const puff = this.put(this.add.image(i ? VIEW.width - reach : reach, FEET - 60 - (k % 3) * 34, 'puff').setTint(HEROES[id].trail).setScale(0));
            this.layer.sendToBack(puff);
            this.tweens.add({ targets: puff, scale: { from: 3.4, to: 0 }, duration: 1300, delay: 300 + i * 200 + k * 55, ease: 'Sine.In' });
          }
          this.tweens.add({ targets: pic, x: MID + (i ? 170 : -170), duration: 900, delay: 200 + i * 200, ease: 'Quad.Out', onComplete: () => pic.active && pic.setPose('idle') });
        });
        break;
      }
      case 'captain': {
        this.lyingDiamonds();
        this.sway(this.captain(MID, 320), { angle: 4 });
        break;
      }
      case 'pots': {
        (['skeleton', 'wolf', 'zombie'] as const).forEach((id, i) => {
          const pot = this.add.graphics({ x: HEAD[id].x, y: HEAD[id].y }).setScale(HEAD[id].scale).setAngle(-6);
          drawPot(pot);
          const one = this.put(this.add.container(250 + i * 250, FEET, [storyImage(this, id, 0, 0, ART_BOX[id]), pot]).setScale(230 / ART_BOX[id]));
          this.sway(one, { angle: 5 }, 700, i * 150);
        });
        this.captain(1040, 280);
        break;
      }
      case 'fight': {
        this.captain(1000, 300);
        this.art('skeleton', 300, 220);
        this.put(drawAlert(this, 300, FEET - 260).setVisible(true).setScale(1.5));
        (['bone', 'pillow', 'banana'] as const).forEach((kind, i) => {
          const t = this.put(drawThrow(this, kind).setPosition(470 + i * 150, 400).setScale(2.1));
          this.sway(t, { y: 360, angle: i % 2 ? 20 : -20 }, 900, i * 200);
        });
        break;
      }
      case 'friends':
        this.friends();
        break;
      case 'float': {
        const ride = new Rocket(this, new HeroPicture(this, 0, 0, this.hero), this.hero).setPosition(430, 330).setScale(2.6);
        this.add.existing(ride);
        this.sway(this.put(ride), { y: 300 }, 1600);
        for (let i = 0; i < 3; i++) {
          const snack = this.put(drawBiscuit(this).setPosition(660 + i * 130, 440 - (i % 2) * 70).setScale(1.9));
          this.sway(snack, { y: snack.y - 34, angle: i % 2 ? 40 : -40 }, 1800, i * 250);
        }
        break;
      }
      case 'sorry': {
        this.sway(this.art('yeti', 760, 310, true), { angle: 3 }, 1400);
        this.kid('logan', 380, 2.2);
        this.kid('islay', 520, 2.2);
        break;
      }
      case 'scared': {
        // Hugging his sparkles, trembling just a wee bit.
        this.lyingDiamonds();
        this.sway(this.captain(MID, 280), { x: MID + 5 }, 350);
        break;
      }
      case 'mend': {
        for (let i = 0; i < 16; i++) {
          const d = this.put(this.add.image(90 + ((i * 397) % (VIEW.width - 180)), FEET - 20, 'diamond').setScale(1.2));
          this.tweens.add({ targets: d, x: STAR.x, y: STAR.y, scale: 0.4, alpha: { from: 1, to: 0.2 }, duration: 1500, delay: i * 130, ease: 'Sine.InOut', onComplete: () => d.setVisible(false) });
        }
        const s = this.star(1, 0);
        this.soundAt(0.9, (sfx) => sfx.mend());
        this.tweens.add({ targets: s, scale: 1.25, duration: 2600, delay: 900, ease: 'Sine.Out' });
        this.kid('logan', 560, 2);
        this.kid('islay', 690, 2, -1);
        break;
      }
      case 'nightlight': {
        this.star();
        this.captain(MID, 280);
        const glow = this.put(this.add.circle(MID + 190, FEET - 70, 90, 0xffe9a8, 0.35));
        this.put(this.add.image(MID + 190, FEET - 70, 'diamond').setScale(2.8));
        this.sway(glow, { scale: 1.15 }, 1500);
        break;
      }
      case 'day': {
        // Morning: a blue sky fades in over the night one, and the stars are still faintly there behind it.
        const sky = this.add.rectangle(0, 0, VIEW.width, VIEW.height, 0x8ecae6).setOrigin(0).setAlpha(0);
        this.tweens.add({ targets: sky, alpha: 0.82, duration: 1800, ease: 'Sine.InOut' });
        const sun = this.add.container(300, 480, [this.add.circle(0, 0, 130, 0xffe9a8, 0.45), this.add.circle(0, 0, 82, 0xffd34d).setStrokeStyle(6, 0xffffff)]);
        this.tweens.add({ targets: sun, y: 190, duration: 2200, ease: 'Sine.Out' }); // sunrise, from behind the hills
        this.behind.add([sky, sun]);
        for (let i = 0; i < 9; i++) this.behind.add(this.add.star(520 + ((i * 271) % 700), 60 + ((i * 97) % 300), 5, 5, 12, 0xffffff, 0.5));
        this.kid('logan', 560, 2.2);
        this.kid('islay', 720, 2.2, -1);
        break;
      }
      case 'bed': {
        this.star();
        this.friends();
        break;
      }
    }
  }
}
