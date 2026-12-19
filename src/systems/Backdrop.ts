import Phaser from 'phaser';
import { VIEW } from '../config/tuning';

/**
 * Shared bright sky, the black hole swirl and parallax hills (B12, B13). Used by the title, pick
 * and level scenes. `scrollWidth` is how far the camera can travel (0 for still screens).
 */
export function buildBackdrop(scene: Phaser.Scene, scrollWidth: number, theme: 'meadow' | 'caves' = 'meadow'): void {
  if (theme === 'caves') return buildCaves(scene, scrollWidth);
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

/**
 * Crystal Caves: soft lavender, never dark (G3). Stalactites far back, glowing crystal clusters in the
 * middle distance, both scrolling slower than the level for depth (2.5D, B13).
 */
function buildCaves(scene: Phaser.Scene, scrollWidth: number): void {
  const sky = scene.add.graphics().setScrollFactor(0).setDepth(-100);
  sky.fillGradientStyle(0x9d8fd6, 0x9d8fd6, 0xe2d8ff, 0xe2d8ff, 1);
  sky.fillRect(0, 0, VIEW.width, VIEW.height);

  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(-80);
  far.fillStyle(0x8676c9, 1);
  const span = VIEW.width + scrollWidth * 0.5;
  for (let x = -100, i = 0; x < span; x += 90, i++) {
    const h = 60 + ((i * 37) % 90);
    far.fillTriangle(x, 0, x + 70, 0, x + 35, h);
  }
  far.fillRect(-100, 0, span + 200, 12);

  const mid = scene.add.graphics().setScrollFactor(0.5).setDepth(-70);
  const colours = [0x9bf6ff, 0xffc6ff, 0xfdffb6];
  for (let x = 60, i = 0; x < VIEW.width + scrollWidth * 0.5; x += 260, i++) {
    const base = 560 + ((i * 53) % 60);
    mid.fillStyle(colours[i % colours.length], 0.55);
    for (let k = 0; k < 3; k++) {
      const cx = x + k * 26 - 26;
      const h = 70 + ((i + k) * 29) % 60;
      mid.fillTriangle(cx - 14, base, cx + 14, base, cx, base - h);
    }
  }
  // A soft floor haze so the crystals sit in the distance.
  mid.fillStyle(0xcbbcf5, 1).fillRect(-100, 600, VIEW.width + scrollWidth * 0.5 + 200, VIEW.height);
}
