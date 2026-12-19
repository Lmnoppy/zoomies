import Phaser from 'phaser';
import { QUIT_HOLD_SECONDS, VIEW } from '../config/tuning';
import { HoldTimer } from './HoldTimer';

/**
 * Hold Esc for 2 s to go back (G8). Shows a ring around a little house icon that fills while Esc
 * is held and vanishes when it's let go, so a grown-up can see it working and a toddler isn't bothered.
 */
export class EscHold {
  private readonly timer = new HoldTimer(QUIT_HOLD_SECONDS);
  private readonly key: Phaser.Input.Keyboard.Key;
  private readonly ui: Phaser.GameObjects.Container;
  private readonly ring: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, private readonly onDone: () => void) {
    this.key = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    const x = VIEW.width - 56;
    const y = 56;
    this.ring = scene.add.graphics();
    const house = scene.add.graphics();
    house.fillStyle(0xffffff, 1);
    house.fillTriangle(-16, -2, 16, -2, 0, -18);
    house.fillRect(-11, -2, 22, 18);
    house.fillStyle(0x5a4a8a, 1).fillRect(-4, 6, 8, 10);
    const disc = scene.add.circle(0, 0, 32, 0x000000, 0.25);
    this.ui = scene.add.container(x, y, [disc, this.ring, house]).setScrollFactor(0).setDepth(1000).setVisible(false);
  }

  update(dt: number): void {
    const done = this.timer.update(this.key.isDown, dt);
    const p = this.timer.progress;
    this.ui.setVisible(p > 0);
    if (p > 0) {
      this.ring.clear();
      this.ring.lineStyle(7, 0xfff1a8, 1);
      this.ring.beginPath();
      this.ring.arc(0, 0, 32, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
      this.ring.strokePath();
    }
    if (done) this.onDone();
  }
}
