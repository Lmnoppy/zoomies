import Phaser from 'phaser';
import { VIEW, WORLD } from '../config/tuning';

/**
 * Shared bright sky, the black hole swirl and parallax hills (B12, B13). Used by the title, pick
 * and level scenes. `scrollWidth` is how far the camera can travel (0 for still screens).
 */
export function buildBackdrop(scene: Phaser.Scene, scrollWidth: number = WORLD.width): void {
  const sky = scene.add.graphics().setScrollFactor(0).setDepth(-100);
  sky.fillGradientStyle(0x6ab7e8, 0x6ab7e8, 0xcdeffd, 0xcdeffd, 1);
  sky.fillRect(0, 0, VIEW.width, VIEW.height);

  // Placeholder for the black hole: a soft ring, calm and not dark (G3). Shader comes in the Visuals play.
  const bh = scene.add.container(VIEW.width * 0.72, 190).setScrollFactor(0.05).setDepth(-90);
  bh.add([
    scene.add.ellipse(0, 0, 420, 90, 0xffd6a5, 0.55),
    scene.add.circle(0, 0, 92, 0xffc6ff, 0.5),
    scene.add.circle(0, 0, 70, 0x5a4a8a, 1),
    scene.add.circle(0, 0, 70).setStrokeStyle(6, 0xfff1a8, 0.9),
  ]);
  scene.tweens.add({ targets: bh, angle: 360, duration: 120000, repeat: -1 });

  const hills = (factor: number, colour: number, baseY: number, size: number, depth: number) => {
    const g = scene.add.graphics().setScrollFactor(factor).setDepth(depth);
    g.fillStyle(colour, 1);
    const span = VIEW.width + scrollWidth * factor + size * 2;
    for (let x = -size; x < span; x += size * 1.4) g.fillCircle(x, baseY, size);
    g.fillRect(-size, baseY, span + size, VIEW.height);
  };
  hills(0.2, 0xb5e2c4, 560, 220, -80);
  hills(0.45, 0x95d5a8, 620, 160, -70);
}

/** Rounded, friendly type (Fredoka-style per A3, using fonts every Mac already has). */
export const FONT = '"Arial Rounded MT Bold", "Trebuchet MS", sans-serif';
