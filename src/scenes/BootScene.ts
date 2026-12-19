import Phaser from 'phaser';

/**
 * First scene. Greybox phase (E6): no image files yet, so we just draw a couple of shapes into
 * textures and move on. Real art will be queued in a Preload scene later.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    // Soft round puff used for the dash trail sparkles.
    g.fillStyle(0xffffff, 1).fillCircle(8, 8, 8);
    g.generateTexture('puff', 16, 16);
    g.destroy();

    // Capture these keys for the whole game, so the browser never scrolls, moves focus or
    // opens anything when they're hammered (G8).
    this.input.keyboard!.addCapture('SPACE,TAB,UP,DOWN,LEFT,RIGHT,ENTER,ESC');

    this.scene.start('title');
  }
}
