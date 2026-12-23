import Phaser from 'phaser';
import { GRABBERS, HERO } from '../config/tuning';
import { storyImage } from '../entities/storyArt';
import type { Hero } from '../entities/Hero';
import type { PatrolSpawn } from '../levels/parseLevel';
import type { Sfx } from './Sfx';

/** What the level does for the Grabbers: it owns the diamonds. */
export interface GrabberHost {
  /** Diamonds lying in the level (the static group); a Grabber may pick up an enabled one. */
  gems: Phaser.Physics.Arcade.StaticGroup;
  /** Scatter `n` grab-again diamonds from (x, y), without touching the hero's own count. */
  spill(x: number, y: number, n: number): void;
}

type Mode = 'wander' | 'fetch' | 'sneak' | 'caught';

/**
 * Captain Grumbleguts' Grabbers (storyboard panel 4): sneaky bad guys and girls who tiptoe up to
 * diamonds lying nearby and pop them in their sack, then sneak off with them.
 * Touching a Grabber in ANY way (bump, bop, dash, swipe) makes them slip on a banana skin and spill
 * every diamond, then run away. They never hurt or knock back the hero (G1, G3).
 * Java analogy: a tiny state machine per Grabber (an enum `Mode` and a switch in `update`).
 */
class Grabber extends Phaser.GameObjects.Container {
  mode: Mode = 'wander';
  carried = 0;
  private dir: 1 | -1 = -1;
  private target?: Phaser.Physics.Arcade.Image;
  private scanIn = 0;
  private phase = Math.random() * 6;
  readonly art: Phaser.GameObjects.Container;
  private readonly loot: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, readonly spawn: PatrolSpawn, private readonly pace: number) {
    super(scene, spawn.x, spawn.y);
    this.art = scene.add.container(0, 0, [storyImage(scene, 'grabber', 0, 0, GRABBERS.artBox)]);
    this.add([scene.add.ellipse(0, -2, GRABBERS.width, 10, 0x000000, 0.15), this.art]);
    // Little diamonds over the sack show what they've nicked.
    for (let i = 0; i < GRABBERS.carryMax; i++) {
      const d = scene.add.image(-12 + i * 12, -GRABBERS.height - 18, 'diamond').setScale(0.45).setVisible(false);
      this.loot.push(d);
      this.add(d);
    }
    scene.add.existing(this);
    this.setDepth(9);
  }

  update(dt: number, host: GrabberHost, hero: Hero, onScreen: boolean): void {
    if (this.mode === 'caught') return;
    const { minX, maxX } = this.spawn;
    this.phase += dt * 8;
    this.art.y = -Math.abs(Math.sin(this.phase)) * 3; // tiptoe bounce

    if (this.mode === 'wander') {
      this.walk(this.dir * GRABBERS.speed * dt);
      if (this.x <= minX) this.dir = 1;
      if (this.x >= maxX) this.dir = -1;
      this.scanIn -= dt;
      // Only nick diamonds while the player can see it happen (storyboard panel 4).
      if (onScreen && this.scanIn <= 0 && this.carried < GRABBERS.carryMax) {
        this.scanIn = 0.3;
        this.target = this.spot(host);
        if (this.target) this.mode = 'fetch';
      }
    } else if (this.mode === 'fetch') {
      const t = this.target;
      if (!t || !t.body?.enable) {
        this.mode = 'wander';
        return;
      }
      const dx = t.x - this.x;
      this.dir = dx >= 0 ? 1 : -1;
      if (Math.abs(dx) < 10) this.take(t);
      else this.walk(this.dir * GRABBERS.speed * dt);
    } else if (this.mode === 'sneak') {
      // Off to the far end, away from the hero, and peek back.
      const goal = hero.x < this.x ? maxX : minX;
      const dx = goal - this.x;
      if (Math.abs(dx) > 4) {
        this.dir = dx > 0 ? 1 : -1;
        this.walk(this.dir * GRABBERS.sneakSpeed * dt);
      } else {
        this.dir = hero.x < this.x ? -1 : 1; // turn and peek at the hero
        this.art.angle = Math.sin(this.phase * 0.5) * 6;
      }
    }
    this.art.scaleX = this.dir;
  }

  /** True when the hero's box overlaps this Grabber's. */
  touches(hero: Hero): boolean {
    const heroBottom = hero.y + HERO.height / 2;
    const heroTop = hero.y - HERO.height / 2;
    return Math.abs(hero.x - this.x) < (GRABBERS.width + HERO.width) / 2 && heroBottom > this.y - GRABBERS.height && heroTop < this.y;
  }

  /** Slip on a banana skin, spill the sack and scarper (stays friendly, never comes back). */
  caught(host: GrabberHost, hero: Hero, sfx: Sfx): void {
    this.mode = 'caught';
    const scene = this.scene;
    const away = this.x >= hero.x ? 1 : -1;
    const banana = scene.add.graphics({ x: this.x, y: this.y - 4 }).setDepth(8);
    banana.fillStyle(0xffd34d, 1).fillEllipse(0, 0, 34, 10);
    banana.fillStyle(0x8a6a3a, 1).fillCircle(-17, 0, 3).fillCircle(17, 0, 3);
    banana.lineStyle(2, 0x8a6a3a, 0.8).strokeEllipse(0, 0, 34, 10);
    sfx.oops();
    host.spill(this.x, this.y - 50, this.carried);
    this.carried = 0;
    this.loot.forEach((d) => d.setVisible(false));
    // Whoops: feet fly up, a full spin, a bump on the bottom, then off they run with a giggle.
    scene.tweens.add({
      targets: this.art,
      angle: 360 * away,
      y: -60,
      duration: 420,
      ease: 'Quad.Out',
      yoyo: false,
      onComplete: () => {
        scene.tweens.add({ targets: this.art, y: 0, duration: 260, ease: 'Bounce.Out' });
        scene.time.delayedCall(500, () => {
          sfx.giggle();
          this.art.angle = 0;
          this.art.scaleX = away;
          scene.tweens.add({ targets: this, x: this.x + away * 700, alpha: 0, duration: 1600, ease: 'Quad.In', onComplete: () => this.destroy() });
          scene.tweens.add({ targets: banana, alpha: 0, delay: 1200, duration: 600, onComplete: () => banana.destroy() });
        });
      },
    });
  }

  private walk(dx: number): void {
    this.x = Phaser.Math.Clamp(this.x + dx * this.pace, this.spawn.minX, this.spawn.maxX);
  }

  /** The nearest diamond still lying in reach, if any. */
  private spot(host: GrabberHost): Phaser.Physics.Arcade.Image | undefined {
    let best: Phaser.Physics.Arcade.Image | undefined;
    let bestD = Infinity;
    for (const obj of host.gems.getChildren()) {
      const g = obj as Phaser.Physics.Arcade.Image;
      if (!g.body?.enable || !g.visible) continue;
      if (g.x < this.spawn.minX || g.x > this.spawn.maxX) continue;
      const up = this.y - g.y;
      if (up < 0 || up > GRABBERS.spotHeight) continue;
      const d = Math.abs(g.x - this.x);
      if (d < GRABBERS.spotRange && d < bestD) {
        best = g;
        bestD = d;
      }
    }
    return best;
  }

  private take(gem: Phaser.Physics.Arcade.Image): void {
    gem.disableBody(false, false);
    this.scene.tweens.killTweensOf(gem);
    this.scene.tweens.add({ targets: gem, x: this.x, y: this.y - 50, scale: 0.4, duration: 220, ease: 'Quad.In', onComplete: () => gem.setVisible(false) });
    this.loot[this.carried]?.setVisible(true);
    this.carried++;
    this.target = undefined;
    this.mode = this.carried >= GRABBERS.carryMax ? 'sneak' : 'wander';
  }
}

export class GrabberRunner {
  private readonly grabbers: Grabber[];

  constructor(
    scene: Phaser.Scene,
    spawns: PatrolSpawn[],
    private readonly hero: Hero,
    private readonly sfx: Sfx,
    private readonly host: GrabberHost,
    pace = 1,
  ) {
    this.grabbers = spawns.map((s) => new Grabber(scene, s, pace));
  }

  update(dt: number): void {
    for (const g of this.grabbers) {
      if (g.mode === 'caught') continue;
      const view = this.hero.scene.cameras.main.worldView;
      g.update(dt, this.host, this.hero, g.x > view.x + 60 && g.x < view.right - 60);
      if (g.touches(this.hero)) g.caught(this.host, this.hero, this.sfx);
    }
  }
}
