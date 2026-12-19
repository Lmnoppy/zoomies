import Phaser from 'phaser';
import { BLACK_HOLE, VIEW } from '../config/tuning';
import { drawBlackHole } from './BlackHole';

/**
 * Shared bright sky, the black hole swirl and parallax hills (B12, B13). Used by the title, pick
 * and level scenes. `scrollWidth` is how far the camera can travel (0 for still screens).
 */
export type BackdropTheme = 'meadow' | 'caves' | 'workshop' | 'hills' | 'volcano';

/**
 * Outdoor looks: sky top/bottom, far and near hill colours. The sky takes the black hole's colours
 * (its warm gold glow near the horizon fading up to soft lavender-indigo), because it fills so much of
 * the sky. Kept light and bright for toddlers (G3).
 */
const OUTDOOR: Record<Exclude<BackdropTheme, 'caves'>, { sky: [number, number]; far: number; near: number }> = {
  // Far hills fade towards the sky's lilac (haze); near hills are a warm golden sage, not bright green.
  meadow: { sky: [0xa99be0, 0xffdcae], far: 0xd2bfd9, near: 0xb6c08f },
  workshop: { sky: [0xb8a4ec, 0xffe3b8], far: 0xdcc4c8, near: 0xcdb595 },
  hills: { sky: [0x9fa8f0, 0xffe6c4], far: 0xc4bedf, near: 0xa3b987 },
  volcano: { sky: [0xc29be8, 0xffc9a8], far: 0xe8b4c0, near: 0xdf9ea4 },
};

export function buildBackdrop(scene: Phaser.Scene, scrollWidth: number, theme: BackdropTheme = 'meadow'): void {
  if (theme === 'caves') return buildCaves(scene, scrollWidth);
  const look = OUTDOOR[theme];
  const sky = scene.add.graphics().setScrollFactor(0).setDepth(-100);
  sky.fillGradientStyle(look.sky[0], look.sky[0], look.sky[1], look.sky[1], 1);
  sky.fillRect(0, 0, VIEW.width, VIEW.height);

  // An Cuairteag Mhòr, the big black hole, far away (barely scrolls) and calm.
  drawBlackHole(scene, VIEW.width * 0.7, 190, BLACK_HOLE.radius).setScrollFactor(0.05).setDepth(-90);

  // Soft clouds drifting very slowly in front of the sky (another parallax layer, B13).
  for (let i = 0; i < 5 + Math.floor(scrollWidth / 1500); i++) {
    const cx = (i * 547) % (VIEW.width + scrollWidth * 0.1 + 400);
    const cy = 60 + ((i * 89) % 200);
    const cloud = scene.add.container(cx, cy).setScrollFactor(0.1).setDepth(-95).setAlpha(0.8);
    for (const [dx, dy, rr] of [[0, 0, 28], [30, -10, 34], [62, 2, 26], [30, 10, 30]] as const) cloud.add(scene.add.circle(dx, dy, rr, 0xfff1e6)); // lit warm by the black hole
    scene.tweens.add({ targets: cloud, x: cx + 60, duration: 30000 + i * 3000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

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
