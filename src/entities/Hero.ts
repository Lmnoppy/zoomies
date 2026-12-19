import Phaser from 'phaser';
import { HERO, HEROES, type HeroId } from '../config/tuning';
import { HeroPicture } from './HeroPicture';

/**
 * The playable hero: a Container holding the physics body. All squash, stretch and pops are applied
 * to `picture`, a child, because scaling the container would also resize the physics body
 * (game-feel skill: keep visual changes off collision bodies).
 */
export class Hero extends Phaser.GameObjects.Container {
  declare body: Phaser.Physics.Arcade.Body;
  heroId: HeroId;
  readonly picture: HeroPicture;

  constructor(scene: Phaser.Scene, x: number, y: number, heroId: HeroId) {
    super(scene, x, y);
    this.heroId = heroId;
    const w = HERO.width;
    const h = HERO.height;

    // A soft shadow under the hero gives a hint of depth (2.5D, B13).
    const shadow = scene.add.ellipse(0, h / 2 - 2, w * 1.1, 12, 0x000000, 0.18);
    this.picture = new HeroPicture(scene, 0, h / 2, heroId);
    this.add([shadow, this.picture]);

    this.setSize(w, h);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setSize(w, h).setOffset(0, 0);
    this.body.setCollideWorldBounds(true);
    this.body.setMaxVelocity(10000, 2000); // falling is capped per frame in LevelScene
  }

  get colours() {
    return HEROES[this.heroId];
  }

  setHero(id: HeroId): void {
    this.heroId = id;
    this.picture.setHero(id);
  }

  face(dir: 1 | -1): void {
    this.picture.face(dir);
  }
}
