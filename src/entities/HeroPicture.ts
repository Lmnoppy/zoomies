import Phaser from 'phaser';
import { HERO, HEROES, type HeroId } from '../config/tuning';

/**
 * The greybox drawing of a hero, with no physics: used in-game (inside Hero) and on the title and
 * pick screens. Its origin is at the hero's FEET, so squash and stretch keep the feet on the ground.
 */
export class HeroPicture extends Phaser.GameObjects.Container {
  private readonly torso: Phaser.GameObjects.Rectangle;
  private readonly scarf: Phaser.GameObjects.Rectangle;
  private readonly eyes: Phaser.GameObjects.Container;
  /** Everything drawn, centred on the hero's middle so a twirl spins around the middle, not the feet. */
  private readonly core: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, x: number, y: number, heroId: HeroId) {
    super(scene, x, y);
    const w = HERO.width;
    const h = HERO.height;
    const ink = 0x1d3557;
    this.torso = scene.add.rectangle(0, 0, w, h, 0xffffff).setStrokeStyle(4, ink);
    this.scarf = scene.add.rectangle(0, -h / 2 + 26, w, 10, 0xffffff);
    this.eyes = scene.add.container(0, -h / 2 + 14, [
      scene.add.circle(-8, 0, 5, 0xffffff).setStrokeStyle(2, ink),
      scene.add.circle(10, 0, 5, 0xffffff).setStrokeStyle(2, ink),
      scene.add.circle(-6, 0, 2.5, ink),
      scene.add.circle(12, 0, 2.5, ink),
    ]);
    this.core = scene.add.container(0, -h / 2, [this.torso, this.scarf, this.eyes]);
    this.add(this.core);
    this.setHero(heroId);
  }

  setHero(id: HeroId): void {
    const c = HEROES[id];
    this.torso.setFillStyle(c.body);
    this.scarf.setFillStyle(c.trim);
  }

  /** One full twirl in the facing direction (Islay's Star Spin). */
  spin(dir: 1 | -1, seconds: number): void {
    this.scene.tweens.killTweensOf(this.core);
    this.core.angle = 0;
    this.scene.tweens.add({
      targets: this.core,
      angle: 360 * dir,
      duration: seconds * 1000,
      ease: 'Sine.InOut',
      onComplete: () => (this.core.angle = 0),
    });
  }

  /** A gentle tilt while floating; 0 to stand straight. */
  tilt(degrees: number): void {
    if (!this.scene.tweens.isTweening(this.core)) this.core.angle = degrees;
  }

  /** Look left or right. */
  face(dir: 1 | -1): void {
    this.eyes.scaleX = dir;
  }
}
