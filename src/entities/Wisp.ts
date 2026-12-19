import Phaser from 'phaser';
import { storyImage } from './storyArt';

/**
 * Wisp, the shy friendly ghost in a tartan bonnet, as drawn in the storyboard (with its own soft glow).
 * Floats and bobs gently. Origin is Wisp's middle.
 */
export class Wisp extends Phaser.GameObjects.Container {
  private readonly core: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    const pic = storyImage(scene, 'wisp', 0, 0, 110).setOrigin(0.5, 0.6);
    this.core = scene.add.container(0, 0, [pic]);
    this.add(this.core);
    scene.add.existing(this);
    scene.tweens.add({ targets: this.core, y: -8, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    // The glow breathes slowly (G7).
    scene.tweens.add({ targets: pic, alpha: 0.85, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  /** Happy little wiggle when a lantern is found. */
  cheer(): void {
    this.scene.tweens.add({ targets: this, angle: { from: -12, to: 12 }, duration: 140, yoyo: true, repeat: 2, onComplete: () => this.setAngle(0) });
  }
}
