import Phaser from 'phaser';
import { VIEW } from '../config/tuning';

/**
 * Shared bright sky, the black hole swirl and parallax hills (B12, B13). Used by the title, pick
 * and level scenes. `scrollWidth` is how far the camera can travel (0 for still screens).
 */
export type BackdropTheme = 'meadow' | 'caves' | 'workshop' | 'hills' | 'volcano';

/** Outdoor looks: sky top/bottom, far and near hill colours. All bright and soft (G3). */
const OUTDOOR: Record<Exclude<BackdropTheme, 'caves'>, { sky: [number, number]; far: number; near: number }> = {
  meadow: { sky: [0x6ab7e8, 0xcdeffd], far: 0xb5e2c4, near: 0x95d5a8 },
  workshop: { sky: [0x7fc8f8, 0xffe5b4], far: 0xd8c3a5, near: 0xc9b38f },
  hills: { sky: [0x74c0fc, 0xd0f4de], far: 0xa7d7a0, near: 0x7cc47f },
  volcano: { sky: [0xffb4a2, 0xffe5d9], far: 0xf4b393, near: 0xe5989b },
};

export function buildBackdrop(scene: Phaser.Scene, scrollWidth: number, theme: BackdropTheme = 'meadow'): void {
  if (theme === 'caves') return buildCaves(scene, scrollWidth);
  const look = OUTDOOR[theme];
  const sky = scene.add.graphics().setScrollFactor(0).setDepth(-100);
  sky.fillGradientStyle(look.sky[0], look.sky[0], look.sky[1], look.sky[1], 1);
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

  // Far scenery that belongs to the place: mountains by Morag's workshop, Ember's sleepy volcano.
  if (theme === 'workshop' || theme === 'volcano') {
    const g = scene.add.graphics().setScrollFactor(0.12).setDepth(-85);
    const span = VIEW.width + scrollWidth * 0.12 + 400;
    if (theme === 'workshop') {
      for (let x = -100, i = 0; x < span; x += 330, i++) {
        const h = 230 + ((i * 71) % 120);
        g.fillStyle(0xb7a69e, 1).fillTriangle(x, 520, x + 360, 520, x + 180, 520 - h);
        g.fillStyle(0xffffff, 0.9).fillTriangle(x + 140, 520 - h + 50, x + 220, 520 - h + 50, x + 180, 520 - h);
      }
    } else {
      // One big round-topped volcano near the end, puffing soft white clouds (not smoke, not scary).
      const vx = 900 + scrollWidth * 0.12;
      g.fillStyle(0xb56576, 1).fillTriangle(vx - 260, 540, vx + 260, 540, vx, 240);
      g.fillStyle(0xffb26b, 1).fillEllipse(vx, 262, 90, 26);
      for (let k = 0; k < 4; k++) {
        const puff = scene.add.circle(vx - 20 + k * 14, 220 - k * 40, 24 + k * 6, 0xffffff, 0.75).setScrollFactor(0.12).setDepth(-84);
        scene.tweens.add({ targets: puff, y: puff.y - 16, alpha: 0.45, duration: 2400 + k * 300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      }
    }
  }

  const hills = (factor: number, colour: number, baseY: number, size: number, depth: number) => {
    const g = scene.add.graphics().setScrollFactor(factor).setDepth(depth);
    g.fillStyle(colour, 1);
    const span = VIEW.width + scrollWidth * factor + size * 2;
    for (let x = -size; x < span; x += size * 1.4) g.fillCircle(x, baseY, size);
    g.fillRect(-size, baseY, span + size, VIEW.height);
  };
  hills(0.2, look.far, 560, 220, -80);
  hills(0.45, look.near, 620, 160, -70);

  // Dougie's loch, glinting at the far end of the hills.
  if (theme === 'hills') {
    const lx = 760 + scrollWidth * 0.45;
    const loch = scene.add.graphics().setScrollFactor(0.45).setDepth(-69);
    loch.fillStyle(0x4cc9f0, 1).fillEllipse(lx, 640, 700, 90);
    loch.fillStyle(0xffffff, 0.7).fillEllipse(lx - 120, 630, 120, 8).fillEllipse(lx + 90, 650, 90, 6);
  }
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
