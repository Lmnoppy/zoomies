import Phaser from 'phaser';
import { HEROES, type HeroId } from '../config/tuning';
import type { HeroPicture } from './HeroPicture';

const INK = 0x1d3557;

/**
 * The space level's ride (card 024): a chunky fairground rocket, the hero sitting inside with only
 * their head showing under a glass dome. Drawn in code (A1).
 *
 * The hero's picture is moved inside the rocket, between the back (flame, far fin) and the front
 * (body, dome), so the rocket hides the body and legs. The rocket's shells flip to face the way you
 * fly; the picture flips itself as usual. Java analogy: a decorator wrapped round the hero picture.
 */
export class Rocket extends Phaser.GameObjects.Container {
  private readonly back: Phaser.GameObjects.Container;
  private readonly front: Phaser.GameObjects.Container;
  private readonly flame: Phaser.GameObjects.Container;
  private readonly hull = new Phaser.GameObjects.Graphics(this.scene);

  constructor(scene: Phaser.Scene, picture: HeroPicture, heroId: HeroId) {
    super(scene, 0, 4);
    // Flame at the back: soft orange and yellow, a slow gentle flicker (no flashing, G7).
    this.flame = scene.add.container(-62, 18, [
      scene.add.ellipse(-14, 0, 46, 24, 0xff9f1c, 0.9),
      scene.add.ellipse(-6, 0, 26, 14, 0xffe066, 1),
    ]);
    scene.tweens.add({ targets: this.flame, scaleX: 0.75, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    const farFin = scene.add.graphics();
    farFin.fillStyle(0xffd166, 1).lineStyle(3, INK, 1);
    farFin.fillTriangle(-40, 8, -64, -14, -22, 8).strokeTriangle(-40, 8, -64, -14, -22, 8);
    this.back = scene.add.container(0, 0, [this.flame, farFin]);

    const glass = scene.add.graphics();
    // The dome: see-through glass with a white shine, so the head shows inside.
    glass.fillStyle(0xbfe9ff, 0.22).fillCircle(0, -26, 30);
    glass.lineStyle(3, 0xffffff, 0.85).strokeCircle(0, -26, 30);
    glass.lineStyle(5, 0xffffff, 0.7).beginPath().arc(0, -26, 22, Math.PI * 1.1, Math.PI * 1.45).strokePath();
    glass.fillStyle(0xffffff, 0.8).fillCircle(12, -44, 3.5);
    this.front = scene.add.container(0, 0, [this.hull, glass]);

    picture.setPosition(0, 28);
    this.add([this.back, picture, this.front]);
    this.paint(heroId);
  }

  /** Repaint in the hero's colours (after a Tab swap). */
  paint(heroId: HeroId): void {
    const c = HEROES[heroId];
    const g = this.hull.clear();
    g.lineStyle(3.5, INK, 1);
    // Main body: a fat rounded capsule with a nose cone pointing forward.
    g.fillStyle(c.body, 1).fillRoundedRect(-52, 2, 92, 40, 20).strokeRoundedRect(-52, 2, 92, 40, 20);
    g.fillStyle(0xffffff, 1).fillTriangle(34, 4, 34, 40, 66, 22).strokeTriangle(34, 4, 34, 40, 66, 22);
    g.fillStyle(0xe63946, 1).fillCircle(62, 22, 5);
    // A white stripe and a gold star, like a fairground ride.
    g.fillStyle(0xffffff, 0.9).fillRect(-30, 6, 10, 32);
    g.fillStyle(0xffd166, 1).fillPoints(star(10, 26, 9, 4), true);
    g.lineStyle(2, INK, 1).strokePoints(star(10, 26, 9, 4), true);
    // The seat rim round the hero, and the near fin underneath.
    g.fillStyle(c.trim, 1).fillRoundedRect(-30, -2, 60, 10, 5);
    g.lineStyle(3, INK, 1).strokeRoundedRect(-30, -2, 60, 10, 5);
    g.fillStyle(0xffd166, 1).fillTriangle(-44, 36, -66, 58, -20, 40).strokeTriangle(-44, 36, -66, 58, -20, 40);
  }

  face(dir: 1 | -1): void {
    this.back.scaleX = dir;
    this.front.scaleX = dir;
  }

  /** A bigger flame while zooming, and a small lean into climbs and dives. */
  fly(dir: 1 | -1, vy: number, climb: number, boosting: boolean): void {
    this.face(dir);
    this.flame.setScale(boosting ? 1.7 : 1, boosting ? 1.3 : 1);
    const lean = Phaser.Math.Clamp(vy / climb, -1, 1) * 9 * dir;
    this.angle += (lean - this.angle) * 0.15;
  }
}

function star(cx: number, cy: number, outer: number, inner: number): Phaser.Math.Vector2[] {
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? inner : outer;
    pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
  return pts;
}
