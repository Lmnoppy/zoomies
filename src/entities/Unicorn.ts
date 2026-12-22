import Phaser from 'phaser';
import type { HeroState } from '../systems/HeroMotor';
import type { HeroPicture } from './HeroPicture';

const INK = 0x1d3557;
const COAT = 0xffffff;
const SHADE = 0xe6e0f5;

/**
 * Thistle the unicorn (card 025), the ride in Clover's Meadow: Scotland's national animal, white with a
 * rainbow mane, a gold horn and a wee tartan saddle. Drawn in code (A1).
 *
 * Like the space rocket, the hero's picture is moved inside: between Thistle's far side (far legs, tail)
 * and near side (body, neck, head, near legs), so the hero sits on the saddle with their legs hidden.
 * Feet (hooves) touch y = 36, the bottom of the hero's physics body. Java analogy: a decorator.
 */
export class Unicorn extends Phaser.GameObjects.Container {
  private readonly back: Phaser.GameObjects.Container;
  private readonly front: Phaser.GameObjects.Container;
  private readonly legs: Phaser.GameObjects.Graphics[] = [];
  private readonly tail: Phaser.GameObjects.Graphics;
  private readonly mane: Phaser.GameObjects.Graphics;
  /** Everything, so the stride bob never moves the unicorn itself. */
  private readonly inner: Phaser.GameObjects.Container;
  private pose: HeroState = 'idle';
  private phase = 0;

  constructor(scene: Phaser.Scene, picture: HeroPicture) {
    super(scene, 0, 0);
    // Hips at y = 8: front legs at x = 22, back legs at x = -24.
    const leg = (x: number, near: boolean) => {
      const g = scene.add.graphics({ x, y: 8 });
      g.fillStyle(near ? COAT : SHADE, 1).lineStyle(3, INK, 1);
      g.fillRoundedRect(-6, -2, 12, 28, 5).strokeRoundedRect(-6, -2, 12, 28, 5);
      g.fillStyle(0xb08968, 1).fillRoundedRect(-7, 22, 14, 7, 3).strokeRoundedRect(-7, 22, 14, 7, 3);
      this.legs.push(g);
      return g;
    };
    this.tail = scene.add.graphics({ x: -40, y: -12 });
    const rainbow = [0xff8fab, 0xffd166, 0x80ed99, 0x7ec8ff, 0xc58cff];
    rainbow.forEach((c, i) => this.tail.fillStyle(c, 1).fillEllipse(-10 - i * 3, 6 + i * 6, 16, 22));
    this.back = scene.add.container(0, 0, [this.tail, leg(-30, false), leg(16, false)]);

    const body = scene.add.graphics();
    body.lineStyle(3.5, INK, 1);
    body.fillStyle(COAT, 1).fillEllipse(-2, -6, 92, 40).strokeEllipse(-2, -6, 92, 40);
    // Neck and head, forward and up.
    body.fillStyle(COAT, 1).fillPoints([v(22, -18), v(40, -54), v(56, -48), v(42, -8)], true).strokePoints([v(22, -18), v(40, -54), v(56, -48), v(42, -8)], true);
    body.fillStyle(COAT, 1).fillEllipse(56, -54, 40, 26).strokeEllipse(56, -54, 40, 26);
    body.fillStyle(0xffc8dd, 1).fillEllipse(72, -50, 12, 10);
    body.fillStyle(INK, 1).fillCircle(56, -58, 3.5);
    body.fillStyle(0xffffff, 1).fillCircle(55, -59, 1.2);
    body.fillStyle(0xff8fab, 0.5).fillCircle(62, -50, 4);
    body.fillStyle(COAT, 1).fillTriangle(42, -66, 48, -78, 50, -62).strokeTriangle(42, -66, 48, -78, 50, -62);
    // The gold horn.
    body.lineStyle(2.5, INK, 1).fillStyle(0xffd166, 1).fillTriangle(52, -64, 68, -64, 64, -100).strokeTriangle(52, -64, 68, -64, 64, -100);
    body.lineStyle(2.5, 0xe0a800, 1).lineBetween(55, -72, 66, -75).lineBetween(58, -82, 65, -85);
    // The wee tartan saddle (Islay's tartan colours, a nod to the heroes).
    body.fillStyle(0x2a9d8f, 1).fillRoundedRect(-24, -26, 40, 12, 5);
    body.fillStyle(0xe0559b, 0.8).fillRect(-24, -22, 40, 3).fillRect(-12, -26, 4, 12).fillRect(4, -26, 4, 12);
    body.lineStyle(2.5, INK, 1).strokeRoundedRect(-24, -26, 40, 12, 5);
    this.mane = scene.add.graphics();
    rainbow.forEach((c, i) => this.mane.fillStyle(c, 1).fillEllipse(42 - i * 3, -68 + i * 9, 14, 16));
    this.front = scene.add.container(0, 0, [leg(-22, true), leg(24, true), body, this.mane]);

    // The hero sits on the saddle: feet about where the saddle is, so the body hides their legs.
    picture.setPosition(-4, -10);
    this.inner = scene.add.container(0, 0, [this.back, picture, this.front]);
    this.add(this.inner);
  }

  face(dir: 1 | -1): void {
    this.back.scaleX = dir;
    this.front.scaleX = dir;
  }

  /** Gallop when running, a big stretch when dashing, legs tucked in the air, still when standing. */
  setPose(state: HeroState): void {
    this.pose = state;
  }

  update(dt: number): void {
    const p = this.pose;
    const running = p === 'run' || p === 'dash';
    this.phase += dt * (p === 'dash' ? 22 : p === 'run' ? 14 : 2);
    const s = Math.sin(this.phase);
    const k = 1 - Math.exp(-16 * dt);
    const target = (i: number) => {
      if (running) return s * (i % 2 ? 1 : -1) * (p === 'dash' ? 40 : 28);
      if (p === 'jump' || p === 'fall') return i < 2 ? -35 : 35; // legs tucked like a leaping horse
      return 0;
    };
    this.legs.forEach((g, i) => (g.angle += (target(i) - g.angle) * k));
    // A gentle bob on each stride, and the tail and mane swish.
    this.inner.y = running ? -Math.abs(s) * 4 : 0;
    this.tail.angle = (running ? 14 : 4) * Math.sin(this.phase * 0.5);
    this.mane.angle = (running ? 6 : 2) * Math.sin(this.phase * 0.5 + 1);
  }
}

function v(x: number, y: number): Phaser.Math.Vector2 {
  return new Phaser.Math.Vector2(x, y);
}
