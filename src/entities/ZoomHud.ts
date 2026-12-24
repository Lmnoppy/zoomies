import Phaser from 'phaser';
import { VIEW, ZOOM } from '../config/tuning';

const V = (x: number, y: number) => new Phaser.Math.Vector2(x, y);
/** A fat lightning bolt, about 28 × 38 px, centred. */
const BOLT = [V(4, -19), V(-13, 3), V(-2, 3), V(-6, 19), V(13, -5), V(2, -5), V(9, -19)];

/** One bolt of zoom: gold when full, a dark empty shape when it's gone. */
export function drawBolt(g: Phaser.GameObjects.Graphics, full: boolean): Phaser.GameObjects.Graphics {
  g.clear().fillStyle(full ? 0xffd34d : 0x3a3560, 1).fillPoints(BOLT, true);
  return g.lineStyle(3, full ? 0xffffff : 0x8d86b8, 1).strokePoints(BOLT, true, true);
}

/** The zoom bar (stage 3, card 033): a row of lightning bolts under the clock. Pictures only (G5). */
export class ZoomHud {
  private readonly bolts: Phaser.GameObjects.Graphics[] = [];
  private shown: number = ZOOM.bolts;

  constructor(private readonly scene: Phaser.Scene) {
    const gap = 42;
    const w = ZOOM.bolts * gap + 26;
    const cx = VIEW.width / 2;
    scene.add.graphics().setScrollFactor(0).setDepth(99)
      .fillStyle(0x0a0828, 0.72).fillRoundedRect(cx - w / 2, 80, w, 56, 28)
      .lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(cx - w / 2, 80, w, 56, 28);
    for (let i = 0; i < ZOOM.bolts; i++) {
      const g = scene.add.graphics({ x: cx + (i - (ZOOM.bolts - 1) / 2) * gap, y: 108 }).setScrollFactor(0).setDepth(100);
      this.bolts.push(drawBolt(g, true));
    }
  }

  /** Show `n` full bolts: lost ones tumble off, won ones pop in. */
  set(n: number): void {
    for (let i = n; i < this.shown; i++) this.lose(this.bolts[i]);
    for (let i = this.shown; i < n; i++) this.win(this.bolts[i]);
    this.shown = n;
  }

  private lose(bolt: Phaser.GameObjects.Graphics): void {
    this.scene.tweens.killTweensOf(bolt);
    drawBolt(bolt.setScale(1), false);
    const gone = drawBolt(this.scene.add.graphics({ x: bolt.x, y: bolt.y }).setScrollFactor(0).setDepth(101), true);
    this.scene.tweens.add({ targets: gone, y: bolt.y + 90, angle: 70, alpha: 0, duration: 700, ease: 'Quad.In', onComplete: () => gone.destroy() });
  }

  private win(bolt: Phaser.GameObjects.Graphics): void {
    this.scene.tweens.killTweensOf(bolt);
    drawBolt(bolt.setScale(1.6), true);
    this.scene.tweens.add({ targets: bolt, scale: 1, duration: 260, ease: 'Back.Out' });
  }
}
