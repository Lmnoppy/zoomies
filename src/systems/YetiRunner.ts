import Phaser from 'phaser';
import { HERO, VIEW, YETI, type StageRules } from '../config/tuning';
import { FRIEND_ART, makeFriend, type Friend, type FriendId } from '../entities/Friends';
import type { Hero } from '../entities/Hero';
import { storyImage } from '../entities/storyArt';
import type { LevelData, Point, Rect } from '../levels/parseLevel';
import { groundBelow } from './groundBelow';
import { aimAtHero, KickGate, lob, shelterAt, throwKind, type Shelter } from './snowballs';
import { currentPlayer } from './Players';
import type { Actor } from './CutScene';
import type { Sfx } from './Sfx';

/** Everyone from the earlier levels, in the order you met them. */
export const YETI_FRIENDS: readonly FriendId[] = ['wisp', 'morag', 'dougie', 'ember', 'zog', 'clover'];

export interface YetiHost {
  isDashing(): boolean;
  /** A snowball got the hero: a soft bump (the shield pops first). */
  bump(x: number): void;
  /** The hero lets go of / gets back their normal movement around the kick. */
  freeze(on: boolean): void;
  /** The hero is out of zoom and having a sit down (stage 3, card 033): no kicking just now. */
  resting(): boolean;
}

interface Hider {
  friend: Friend;
  slot: Phaser.GameObjects.Image;
  x: number;
  y: number;
  shelter: Shelter;
  found: boolean;
}

interface Ball {
  view: Phaser.GameObjects.Container;
  mark?: Phaser.GameObjects.Ellipse;
  kind: 'lob' | 'roll';
  from: Point;
  to: Point;
  t: number;
}

/**
 * The Snowy Mountains (card 027): the big hairy yeti throws snowballs at the friends from the earlier
 * levels, who hide behind snow walls. From far away he is a wee figure on a peak in the distance who gets
 * bigger as you come nearer (2.5D, B13) and lobs balls out of the background; a shadow shows where each
 * will land. Close up he rolls them along the ground to jump over. Get near and the hero does a ninja
 * kick: he plops down in the snow, dizzy, and the friends come running.
 * Rules are in snowballs.ts (tested); this class draws and reacts.
 */
export class YetiRunner {
  beaten = false;
  private kicking = false;
  /** Where he stands (he slides back when he needs another kick). */
  private readonly spot: Point;
  private kicksLeft: number;
  private readonly hiders: Hider[];
  private readonly shelters: Shelter[];
  private readonly balls: Ball[] = [];
  private readonly body: Phaser.GameObjects.Container;
  private readonly art: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly far: Phaser.GameObjects.Container;
  private readonly farArt: Phaser.GameObjects.Image;
  private readonly hint: Phaser.GameObjects.Container;
  private gate = new KickGate(YETI.kickDistance, YETI.touchDistance, YETI.kickWait);
  private throwIn: number = YETI.firstThrow;
  private turn = 0;
  private stars?: Phaser.GameObjects.Container;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly level: LevelData,
    private readonly floors: readonly Rect[],
    private readonly hero: Hero,
    private readonly sfx: Sfx,
    private readonly host: YetiHost,
    private readonly stage: StageRules,
  ) {
    this.spot = { ...level.yeti! };
    this.kicksLeft = stage.yetiKicks;

    // Corner slots: a wee picture of each friend, bright once you've reached them (G5).
    const n = level.hiders.length;
    scene.add.graphics().setScrollFactor(0).setDepth(99)
      .fillStyle(0xf3edff, 0.9).fillRoundedRect(14, 96, n * 46 + 14, 52, 26)
      .lineStyle(3, 0x0a0828, 0.4).strokeRoundedRect(14, 96, n * 46 + 14, 52, 26);

    this.hiders = level.hiders.map((p, i) => {
      const id = YETI_FRIENDS[i % YETI_FRIENDS.length];
      const friend = makeFriend(scene, id, p.x, p.y).setDepth(7);
      if (id === 'ember') (friend as Friend & { getWell(): void }).getWell();
      // Ducking down behind the wall.
      friend.setScale(0.8, id === 'wisp' ? 0.8 : 0.66);
      const wallX = p.x + YETI.wallAhead;
      drawSnowWall(scene, wallX, p.y);
      const slot = storyImage(scene, FRIEND_ART[id], 44 + i * 46, 143, 44).setScrollFactor(0).setDepth(100).setAlpha(0.3);
      return { friend, slot, x: p.x, y: p.y, found: false, shelter: { left: p.x - YETI.shelterBehind, right: wallX + YETI.wallWidth / 2, wallX } };
    });
    this.shelters = this.hiders.map((h) => h.shelter);

    // The yeti himself, waiting at the end.
    this.art = storyImage(scene, 'yeti', 0, 0, YETI.artBox).setFlipX(false); // drawn facing left, towards us
    this.shadow = scene.add.ellipse(0, -2, 190, 20, 0x000000, 0.18);
    this.body = scene.add.container(this.spot.x, this.spot.y, [this.shadow, this.art]).setDepth(9);

    // And far away on his peak, so you always see who's throwing and that you're getting nearer.
    const peak = scene.add.graphics();
    const V = (x: number, y: number) => new Phaser.Math.Vector2(x, y);
    peak.fillStyle(0x7f8fc4, 1).fillTriangle(-500, 380, 500, 380, 0, -10);
    peak.fillStyle(0xf3edff, 1).fillPoints([V(-90, 60), V(-22, -2), V(22, -2), V(90, 60), V(50, 48), V(20, 72), V(-15, 46), V(-50, 70)], true);
    this.farArt = storyImage(scene, 'yeti', 0, 4, 130).setFlipX(false);
    this.far = scene.add.container(YETI.farX, YETI.farY, [peak, this.farArt]).setScrollFactor(0).setDepth(-72);

    this.hint = this.drawHint();
  }

  /** Where the idle arrow should point: the yeti until he's beaten, then the flag. */
  get targetX(): number {
    return this.beaten ? this.level.finish.x : this.spot.x;
  }

  /** Him, for his cutscenes (card 035). */
  get actor(): Actor {
    return { x: this.spot.x, feet: this.spot.y, height: YETI.artBox * (this.beaten ? 0.8 : 1), art: this.art };
  }

  /** `pressed`: the hero started a jump, spin or zoom this frame. */
  update(dt: number, pressed: boolean): void {
    this.updateFriends();
    this.updateFar();
    this.updateBalls(dt);
    // Dizzy stars go round his hat in a flat ring, like a halo.
    this.stars?.each((star: Phaser.GameObjects.Star) => {
      const a = (star.getData('a') as number) + this.scene.time.now / 700;
      star.setPosition(Math.cos(a) * 62, Math.sin(a) * 15);
    });
    if (this.beaten || this.kicking || this.host.resting()) return;

    const gap = this.spot.x - this.hero.x;
    const state = this.gate.step(gap, pressed, dt);
    if (state === 'kick') return this.kick();
    this.showHint(state === 'ready');
    if (state === 'ready') return; // too close to throw: he just looks worried
    this.throwIn -= dt;
    if (this.throwIn > 0) return;
    const near = gap < YETI.nearDistance;
    this.throwIn = near ? this.stage.rollEvery : this.stage.throwEvery;
    if (near) this.roll();
    else this.lobOne();
    this.turn++;
  }

  /* ---------- Friends behind their walls ---------- */

  private updateFriends(): void {
    for (const h of this.hiders) {
      // You always pass them on the way, so nobody can be missed.
      if (h.found || this.hero.x < h.x - YETI.meetDistance) continue;
      h.found = true;
      this.sfx.woo();
      h.friend.setScale(0.8);
      h.friend.cheer();
      h.slot.setAlpha(1);
      const s = h.slot.scale;
      h.slot.setScale(s * 1.5);
      this.scene.tweens.add({ targets: h.slot, scale: s, duration: 350, ease: 'Back.Out' });
      this.heart(h.x, h.y - 150);
    }
  }

  private heart(x: number, y: number): void {
    const g = this.scene.add.graphics({ x, y }).setDepth(20);
    g.fillStyle(0xff70a6, 1).fillCircle(-9, -4, 11).fillCircle(9, -4, 11).fillTriangle(-19, 2, 19, 2, 0, 22);
    this.scene.tweens.add({ targets: g, y: y - 50, alpha: 0, duration: 1200, ease: 'Sine.Out', onComplete: () => g.destroy() });
  }

  /* ---------- Snowballs ---------- */

  /** The far-off yeti grows as you get closer, and fades out when the real one comes into view. */
  private updateFar(): void {
    const gap = this.spot.x - this.hero.x;
    const total = this.spot.x - this.level.start.x;
    const near = Phaser.Math.Clamp(1 - (gap - YETI.nearDistance) / (total - YETI.nearDistance), 0, 1);
    this.far.setScale(Phaser.Math.Linear(YETI.farScale[0], YETI.farScale[1], near));
    this.far.setAlpha(Phaser.Math.Clamp((gap - YETI.nearDistance + 120) / 150, 0, 1));
    this.far.setVisible(!this.beaten && this.far.alpha > 0);
  }

  private swing(art: Phaser.GameObjects.Image): void {
    this.scene.tweens.killTweensOf(art);
    art.setAngle(0);
    this.scene.tweens.add({ targets: art, angle: -14, duration: 160, yoyo: true, ease: 'Quad.Out' });
  }

  private ballView(x: number, y: number): Phaser.GameObjects.Container {
    const r = YETI.ballRadius;
    const g = this.scene.add.graphics();
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, r);
    g.fillStyle(0xc4cbe0, 1).fillCircle(r * 0.35, r * 0.4, r * 0.3).fillCircle(-r * 0.4, r * 0.1, r * 0.18).fillCircle(r * 0.1, -r * 0.45, r * 0.15);
    g.lineStyle(3, 0x5a5f8a, 1).strokeCircle(0, 0, r);
    return this.scene.add.container(x, y, [g]);
  }

  /** From the far peak: a high, slow lob, with a shadow growing where it will land. */
  private lobOne(): void {
    const cam = this.scene.cameras.main;
    const hx = this.hero.x;
    const friend = this.hiders.find((h) => h.shelter.wallX > hx - 200 && h.shelter.wallX < hx + YETI.friendRange);
    const kind = throwKind(this.turn, !!friend);
    const x = kind === 'friend' ? friend!.shelter.wallX : aimAtHero(hx, this.hero.body.velocity.x, YETI.flightTime, YETI.safeGap, kind);
    const cover = shelterAt(x, this.shelters);
    const top = groundBelow(x, 0, 4, this.floors) ?? this.level.start.y;
    // Aimed at someone behind a wall? It bursts on the wall.
    const to = cover ? { x: cover.wallX, y: top - YETI.wallHeight } : { x, y: top - YETI.ballRadius * 0.6 };
    const from = { x: cam.scrollX + YETI.farX - 50 * this.far.scale, y: cam.scrollY + YETI.farY - 110 * this.far.scale };
    this.swing(this.farArt);
    this.sfx.grumble();
    const mark = this.scene.add.ellipse(to.x, top - 2, 90, 16, 0x0a0828, 0.4).setDepth(6).setScale(0.2);
    this.balls.push({ view: this.ballView(from.x, from.y).setScale(0.2).setDepth(-60), mark, kind: 'lob', from, to, t: 0 });
  }

  /** Close up: a big slow ball rolls along the snow. Jump over it, zoom through it, or hide. */
  private roll(): void {
    this.swing(this.art);
    this.sfx.grumble();
    const from = { x: this.spot.x - 90, y: this.spot.y - YETI.ballRadius };
    this.balls.push({ view: this.ballView(from.x, from.y).setDepth(9), kind: 'roll', from, to: { x: from.x - YETI.rollRange, y: from.y }, t: 0 });
  }

  private updateBalls(dt: number): void {
    const h = this.hero;
    const safe = shelterAt(h.x, this.shelters) !== undefined || this.kicking || this.beaten;
    for (const b of [...this.balls]) {
      let landed: boolean;
      let solid = true; // is it out of the background yet?
      if (b.kind === 'lob') {
        b.t = Math.min(1, b.t + dt / YETI.flightTime);
        const p = lob(b.from, b.to, b.t, YETI.arc, 0.2);
        b.view.setPosition(p.x, p.y).setScale(p.scale).setAngle(-b.t * 300);
        b.view.setDepth(b.t < 0.35 ? -60 : 14);
        b.mark!.setScale(0.2 + 0.8 * b.t);
        solid = b.t > 0.75;
        landed = b.t >= 1;
      } else {
        const step = this.stage.rollSpeed * dt;
        const before = b.view.x;
        b.view.x -= step;
        b.view.angle -= (step / YETI.ballRadius) * Phaser.Math.RAD_TO_DEG;
        const wall = this.shelters.some((s) => before > s.wallX && b.view.x <= s.wallX + YETI.wallWidth / 2);
        landed = wall || b.view.x <= b.to.x;
      }
      if (landed) {
        this.burst(b);
        continue;
      }
      if (!solid) continue;
      const hit =
        Math.abs(b.view.x - h.x) < HERO.width / 2 + YETI.ballRadius * 0.7 &&
        Math.abs(b.view.y - h.y) < HERO.height / 2 + YETI.ballRadius * 0.7;
      if (!hit) continue;
      if (!safe && !this.host.isDashing()) this.host.bump(b.view.x);
      this.burst(b); // zooming right through one just goes splat
    }
  }

  private burst(b: Ball): void {
    this.balls.splice(this.balls.indexOf(b), 1);
    const { x, y } = b.view;
    b.view.destroy();
    b.mark?.destroy();
    if (Math.abs(x - this.hero.x) < VIEW.width) this.sfx.splat();
    this.snowPuff(x, y, 7);
  }

  private snowPuff(x: number, y: number, n: number): void {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI + (i / (n - 1)) * Math.PI;
      const p = this.scene.add.image(x, y, 'puff').setScale(1.4).setDepth(13);
      this.scene.tweens.add({ targets: p, x: x + Math.cos(a) * 60, y: y + Math.sin(a) * 45, scale: 0.4, alpha: 0, duration: 450, ease: 'Quad.Out', onComplete: () => p.destroy() });
    }
  }

  /* ---------- The ninja kick ---------- */

  /** A picture of the two keys that kick: a Space bar and a Shift key, over the hero (G5). */
  private drawHint(): Phaser.GameObjects.Container {
    const s = this.scene;
    const ink = 0x1d3557;
    const key = (x: number, w: number) => [s.add.rectangle(x, 5, w, 50, ink, 0.3), s.add.rectangle(x, 0, w, 50, 0xffffff).setStrokeStyle(4, ink)];
    const g = s.add.graphics();
    g.lineStyle(6, 0xe0559b, 1).lineBetween(-72, 12, -28, 12); // the Space bar's mark
    g.lineStyle(6, 0x2f6fde, 1).strokePoints([new Phaser.Math.Vector2(38, 0), new Phaser.Math.Vector2(54, -14), new Phaser.Math.Vector2(70, 0)]);
    g.lineBetween(54, -12, 54, 14);
    return s.add.container(0, 0, [...key(-50, 100), ...key(54, 70), g]).setDepth(50).setVisible(false);
  }

  private showHint(on: boolean): void {
    if (on !== this.hint.visible) this.hero.picture.setHat(on ? 'ninja' : currentPlayer()?.hat);
    this.hint.setVisible(on);
    if (on) this.hint.setPosition(this.hero.x, this.hero.y - HERO.height - 30 + Math.sin(this.scene.time.now / 160) * 5);
  }

  private kick(): void {
    this.kicking = true;
    this.hint.setVisible(false);
    for (const b of [...this.balls]) this.burst(b);
    const h = this.hero;
    const pic = h.picture;
    this.host.freeze(true);
    pic.setHat('ninja');
    h.face(1);
    pic.setKick(true);
    this.sfx.hiya();
    const ground = this.spot.y - HERO.height / 2;
    const land = this.spot.x - 220; // before he slides anywhere
    this.hop({ x: this.spot.x - 95, y: ground - 70 }, 100, YETI.kickTime, () => {
      const last = --this.kicksLeft === 0;
      if (last) this.fall();
      else this.slideBack();
      this.hop({ x: land, y: ground }, 60, YETI.kickTime * 0.8, () => {
        pic.setKick(false);
        this.kicking = false;
        this.beaten = last;
        this.host.freeze(false);
      });
    });
  }

  /** Move the hero along a little arc (their own controls are off meanwhile). */
  private hop(to: Point, arc: number, seconds: number, done: () => void): void {
    const h = this.hero;
    const from = { x: h.x, y: h.y };
    this.scene.tweens.addCounter({
      from: 0, to: 1, duration: seconds * 1000,
      onUpdate: (tw) => {
        const p = lob(from, to, tw.getValue() ?? 0, arc, 1);
        h.setPosition(p.x, p.y);
      },
      onComplete: () => {
        h.setPosition(to.x, to.y);
        done();
      },
    });
  }

  /**
   * Stages 2 and 3 (cards 028, 033): a tougher yeti. Every kick but the last sends him skidding back along the snow on his bottom,
   * dizzy; then up he gets, and you have to catch him up for the next one.
   */
  private slideBack(): void {
    const s = this.scene;
    this.sfx.bop();
    this.pow();
    this.sfx.splat();
    s.tweens.killTweensOf(this.art);
    this.art.setAngle(0).setTexture('art-yeti-dizzy');
    this.spot.x += YETI.slideBack;
    this.gate = new KickGate(YETI.kickDistance, YETI.touchDistance, YETI.kickWait);
    this.throwIn = YETI.slideTime + this.stage.rollEvery;
    s.tweens.add({
      targets: this.body, x: this.spot.x, duration: YETI.slideTime * 1000, ease: 'Cubic.Out',
      onUpdate: (_tw, _t, key) => {
        if (key === 'x' && Math.random() < 0.2) this.snowPuff(this.body.x - 40, this.spot.y - 10, 3);
      },
      onComplete: () => {
        // Up again, with a grumpy wee hop.
        this.art.setTexture('art-yeti');
        this.sfx.grumble();
        s.tweens.add({ targets: this.art, y: -40, duration: 180, yoyo: true, ease: 'Quad.Out' });
      },
    });
  }

  private pow(): void {
    const s = this.scene;
    const pow = s.add.star(this.spot.x - 60, this.spot.y - 110, 8, 26, 54, 0xffd34d).setStrokeStyle(5, 0xffffff).setDepth(15).setScale(0.3);
    s.tweens.add({ targets: pow, scale: 1.4, alpha: 0, angle: 40, duration: 500, ease: 'Quad.Out', onComplete: () => pow.destroy() });
  }

  /** Down he goes: plop on his bottom in the snow, dizzy, with a snowball on his own head (G3). */
  private fall(): void {
    const s = this.scene;
    this.sfx.bop();
    this.pow();
    s.tweens.killTweensOf(this.art);
    this.art.setAngle(0);
    s.tweens.add({ targets: this.shadow, x: 60, duration: 260 });
    s.tweens.add({
      targets: this.art, x: 60, y: -50, angle: 25, duration: 260, ease: 'Quad.Out',
      onComplete: () => {
        this.art.setTexture('art-yeti-dizzy');
        s.tweens.add({ targets: this.art, y: 2, angle: 0, duration: 320, ease: 'Bounce.Out' });
        this.sfx.splat();
        this.snowPuff(this.spot.x + 60, this.spot.y - 20, 11);
        this.stars = s.add.container(60, -YETI.artBox * 0.72);
        for (let i = 0; i < 4; i++) this.stars.add(s.add.star(0, 0, 5, 6, 14, 0xffd34d).setStrokeStyle(2, 0xffffff).setData('a', (i / 4) * Math.PI * 2));
        this.body.add(this.stars);
      },
    });
    s.time.delayedCall(900, () => {
      this.sfx.giggle();
      this.gather();
    });
  }

  /** Everyone's safe: the friends come hopping past the dizzy yeti to wait by the flag. */
  private gather(): void {
    const s = this.scene;
    const left = this.spot.x + 220;
    const gap = (this.level.finish.x + 70 - left) / (this.hiders.length - 1);
    this.hiders.forEach((h, i) => {
      const n = this.hiders.length - 1 - i;
      const y = h.friend.y;
      h.friend.setScale(0.7).setDepth(8).setPosition(this.spot.x - 900 - i * 90, y);
      s.tweens.add({
        targets: h.friend, x: left + n * gap, duration: 2200, delay: i * 120, ease: 'Sine.Out',
        onComplete: () => h.friend.cheer(),
      });
      s.tweens.add({ targets: h.friend, y: y - 36, duration: 180, delay: i * 120, yoyo: true, repeat: 5, ease: 'Quad.Out' });
    });
    this.sfx.jingle();
  }
}

/** A chunky wall of snow blocks with a soft white top, tall enough to hide behind. */
function drawSnowWall(scene: Phaser.Scene, x: number, y: number): void {
  const w = YETI.wallWidth;
  const h = YETI.wallHeight;
  const g = scene.add.graphics({ x, y }).setDepth(8);
  g.fillStyle(0xdfe6ff, 1).fillRoundedRect(-w / 2, -h, w, h, 14);
  g.lineStyle(3, 0x9fb0dd, 1);
  const rows = 4;
  for (let r = 1; r < rows; r++) g.lineBetween(-w / 2, (-h * r) / rows, w / 2, (-h * r) / rows);
  for (let r = 0; r < rows; r++) {
    const bx = r % 2 ? -w / 6 : w / 6;
    g.lineBetween(bx, (-h * r) / rows, bx, (-h * (r + 1)) / rows);
  }
  g.lineStyle(4, 0x5a5f8a, 1).strokeRoundedRect(-w / 2, -h, w, h, 14);
  g.fillStyle(0xffffff, 1).fillEllipse(0, -h, w + 14, 26).fillEllipse(0, -2, w + 30, 18);
}
