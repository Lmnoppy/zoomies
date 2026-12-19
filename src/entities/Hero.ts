import Phaser from 'phaser';
import { HERO, HEROES, type HeroId } from '../config/tuning';

/**
 * Greybox hero: a rounded coloured block with a scarf stripe and eyes, inside a Container.
 * The physics body sits on the container. Swap changes colours only (specials come in M1).
 */
export class Hero extends Phaser.GameObjects.Container {
  declare body: Phaser.Physics.Arcade.Body;
  heroId: HeroId;
  private readonly torso: Phaser.GameObjects.Rectangle;
  private readonly scarf: Phaser.GameObjects.Rectangle;
  private readonly eyes: Phaser.GameObjects.Container;
  private readonly shadow: Phaser.GameObjects.Ellipse;

  constructor(scene: Phaser.Scene, x: number, y: number, heroId: HeroId) {
    super(scene, x, y);
    this.heroId = heroId;
    const w = HERO.width;
    const h = HERO.height;

    // A soft shadow under the hero gives a hint of depth (2.5D, B13).
    this.shadow = scene.add.ellipse(0, h / 2 - 2, w * 1.1, 12, 0x000000, 0.18);
    this.torso = scene.add.rectangle(0, 0, w, h, 0xffffff).setStrokeStyle(4, 0x1d3557);
    this.scarf = scene.add.rectangle(0, -h / 2 + 26, w, 10, 0xffffff);
    const eyeL = scene.add.circle(-8, -h / 2 + 14, 5, 0xffffff).setStrokeStyle(2, 0x1d3557);
    const eyeR = scene.add.circle(10, -h / 2 + 14, 5, 0xffffff).setStrokeStyle(2, 0x1d3557);
    const pupilL = scene.add.circle(-6, -h / 2 + 14, 2.5, 0x1d3557);
    const pupilR = scene.add.circle(12, -h / 2 + 14, 2.5, 0x1d3557);
    this.eyes = scene.add.container(0, 0, [eyeL, eyeR, pupilL, pupilR]);

    this.add([this.shadow, this.torso, this.scarf, this.eyes]);
    this.setSize(w, h);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setSize(w, h).setOffset(0, 0);
    this.body.setCollideWorldBounds(true);
    this.body.setMaxVelocity(10000, HERO.maxFallSpeed);
    this.applyColours();
  }

  get colours() {
    return HEROES[this.heroId];
  }

  setHero(id: HeroId): void {
    this.heroId = id;
    this.applyColours();
  }

  /** Flip the face to look where we're running. */
  face(dir: 1 | -1): void {
    this.eyes.scaleX = dir;
  }

  private applyColours(): void {
    const c = HEROES[this.heroId];
    this.torso.setFillStyle(c.body);
    this.scarf.setFillStyle(c.trim);
  }
}
