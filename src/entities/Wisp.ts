import Phaser from 'phaser';

/**
 * Wisp, the shy friendly ghost (greybox): a soft white ghost with a little tartan bonnet. Floats and
 * bobs gently. Real art comes later (build order: greybox first).
 */
export class Wisp extends Phaser.GameObjects.Container {
  private readonly core: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    const ink = 0x1d3557;
    const g = scene.add.graphics();
    g.fillStyle(0xffffff, 0.95);
    g.fillCircle(0, -6, 30);
    g.fillRect(-30, -6, 60, 26);
    // Wavy bottom edge.
    [-20, 0, 20].forEach((dx) => g.fillCircle(dx, 20, 10));
    g.lineStyle(3, 0xc9d6ff, 1).strokeCircle(0, -6, 30);
    const eyes = [
      scene.add.ellipse(-10, -8, 8, 12, ink),
      scene.add.ellipse(10, -8, 8, 12, ink),
      scene.add.circle(-17, 4, 5, 0xffafcc, 0.8),
      scene.add.circle(17, 4, 5, 0xffafcc, 0.8),
    ];
    // Tartan bonnet: a red band with green and blue stripes, and a pom-pom.
    const bonnet = scene.add.container(0, -34, [
      scene.add.ellipse(0, 0, 50, 16, 0xd62828).setStrokeStyle(2, ink),
      scene.add.rectangle(-8, 0, 5, 14, 0x2a9d8f, 0.9),
      scene.add.rectangle(8, 0, 5, 14, 0x2f6fde, 0.9),
      scene.add.circle(0, -10, 6, 0xd62828).setStrokeStyle(2, ink),
    ]);
    // A soft glow around Wisp (Wisp is a glowing ghost), breathing slowly.
    const glow = scene.add.circle(0, 0, 54, 0xc9f2ff, 0.3);
    scene.tweens.add({ targets: glow, scale: 1.15, alpha: 0.18, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.core = scene.add.container(0, 0, [glow, g, ...eyes, bonnet]);
    this.add(this.core);
    scene.add.existing(this);
    scene.tweens.add({ targets: this.core, y: -8, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  /** Happy little wiggle when a lantern is found. */
  cheer(): void {
    this.scene.tweens.add({ targets: this, angle: { from: -12, to: 12 }, duration: 140, yoyo: true, repeat: 2, onComplete: () => this.setAngle(0) });
  }
}
