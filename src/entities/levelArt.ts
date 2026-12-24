import Phaser from 'phaser';
import { CRYSTAL, type THEMES } from '../config/tuning';
import type { Rect } from '../levels/parseLevel';

/**
 * Pictures of the things in a level, drawn in code (A1). Only looks: the physics boxes and the rules stay
 * in LevelScene. Java analogy: a class of static paint helpers.
 */
type LevelTheme = (typeof THEMES)[keyof typeof THEMES];

const INK = 0x1d3557;

/**
 * Art for a block of ground (drawn in code, A1): a rounded top layer (grass, sand, soft rock...)
 * with a scalloped edge, speckles in the soil, and little details on top per world. Purely visual.
 */
export function drawGroundArt(scene: Phaser.Scene, theme: LevelTheme, x: number, y: number, w: number, h: number): void {
  const g = scene.add.graphics({ x, y }).setDepth(1);
  // Deterministic "random" from the position, so the level looks the same every time.
  let seed = (x * 7 + y * 13) % 997;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  // Speckles in the soil.
  g.fillStyle(theme.stroke, 0.18);
  for (let i = 0; i < (w * h) / 2200; i++) g.fillEllipse(6 + rnd() * (w - 12), 24 + rnd() * Math.max(h - 30, 4), 8 + rnd() * 8, 5 + rnd() * 4);
  // Top layer with a wavy lower edge.
  g.fillStyle(theme.top, 1).fillRoundedRect(0, -2, w, 16, 6);
  for (let px = 8; px < w; px += 16) g.fillCircle(px, 13, 7);
  g.lineStyle(3, theme.stroke, 0.5).lineBetween(2, -1, w - 2, -1);
  // Little things on top.
  for (let px = 10; px < w - 10; px += 22 + rnd() * 30) {
    const kind = theme.detail;
    if (kind === 'grass') {
      g.fillStyle(0x2c7a3a, 1).fillTriangle(px - 4, 0, px, -10, px + 2, 0).fillTriangle(px, 0, px + 5, -8, px + 7, 0);
    } else if (kind === 'flower') {
      if (rnd() < 0.5) g.fillStyle(0x2c7a3a, 1).fillTriangle(px - 4, 0, px, -10, px + 2, 0);
      else {
        g.lineStyle(3, 0x2c7a3a, 1).lineBetween(px, 0, px, -10);
        g.fillStyle(0xa05cd6, 1).fillCircle(px, -12, 5); // the storyboard's purple flowers
      }
    } else if (kind === 'crystal') {
      if (rnd() < 0.4) g.fillStyle([0x7ef0ff, 0xc58cff, 0xff8ac0][Math.floor(rnd() * 3)], 0.9).fillTriangle(px - 5, 0, px + 5, 0, px, -14);
    } else if (kind === 'snow') {
      // Soft wee heaps of snow.
      if (rnd() < 0.5) g.fillStyle(0xffffff, 1).fillEllipse(px, 0, 26 + rnd() * 22, 12);
    } else if (rnd() < 0.5) {
      g.fillStyle(theme.stroke, 0.45).fillEllipse(px, -2, 12 + rnd() * 8, 7);
    }
  }
}

/** A floating platform as in the storyboard: rounded body in the world's block colour, bright edge colour on top. */
export function drawPlatform(scene: Phaser.Scene, theme: LevelTheme, r: Rect): void {
  const g = scene.add.graphics({ x: r.x, y: r.y }).setDepth(2);
  g.fillStyle(0x000000, 0.15).fillRoundedRect(4, 26, r.w - 8, 8, 4);
  g.fillStyle(theme.block, 1).fillRoundedRect(0, 0, r.w, 30, 15);
  g.fillStyle(theme.top, 1).fillRoundedRect(0, 0, r.w, 12, { tl: 12, tr: 12, bl: 0, br: 0 });
}

/** A tall cluster of see-through crystals with light facets, standing on the ground at (x, bottom). */
export function drawCrystalWall(scene: Phaser.Scene, x: number, bottom: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y: bottom }).setDepth(6);
  const H = CRYSTAL.height;
  const w = CRYSTAL.width;
  const shards: [number, number, number][] = [
    [-w * 0.3, w * 0.6, H * 0.66],
    [w * 0.3, w * 0.6, H * 0.8],
    [0, w * 0.85, H],
  ];
  for (const [dx, sw, sh] of shards) {
    const pts = [
      [dx - sw / 2, 0], [dx - sw / 2, -sh * 0.8], [dx, -sh], [dx + sw / 2, -sh * 0.8], [dx + sw / 2, 0],
    ].map(([px, py]) => new Phaser.Math.Vector2(px, py));
    g.fillStyle(CRYSTAL.colour, 0.85).fillPoints(pts, true);
    // A lighter facet on the left half and a bright edge line: reads as shiny glass.
    g.fillStyle(0xffffff, 0.35).fillPoints([pts[0], pts[1], pts[2], new Phaser.Math.Vector2(dx, 0)], true);
    g.lineStyle(3, 0x4cc9f0, 1).strokePoints(pts, true);
    g.lineStyle(2, 0xffffff, 0.8).lineBetween(dx - sw / 4, -sh * 0.15, dx - sw / 4, -sh * 0.7);
  }
  return g;
}

/** A bounce pad: a big bouncy spotty mushroom, its foot at (0, 0). */
export function drawMushroom(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0xfff3e0, 1).fillRoundedRect(-12, -16, 24, 16, 6);
  g.lineStyle(3, 0x6d597a, 1).strokeRoundedRect(-12, -16, 24, 16, 6);
  g.fillStyle(0xff70a6, 1).fillEllipse(0, -18, 76, 26);
  g.lineStyle(3, 0x6d597a, 1).strokeEllipse(0, -18, 76, 26);
  g.fillStyle(0xffffff, 1).fillCircle(-20, -21, 5).fillCircle(4, -25, 6).fillCircle(22, -18, 4);
  return g;
}

/** A tall pole with the Saltire, Scotland's flag: a white diagonal cross on blue. */
export function drawFlag(scene: Phaser.Scene, x: number, y: number): void {
  const poleH = 360;
  const pole = scene.add.rectangle(x, y - poleH / 2, 12, poleH, 0xffffff).setStrokeStyle(3, INK);
  scene.add.circle(x, y - poleH - 6, 10, 0xffd166).setStrokeStyle(3, INK).setDepth(5);
  const saltire = scene.add.graphics();
  saltire.fillStyle(0x005eb8, 1).fillRect(0, 0, 120, 80);
  saltire.lineStyle(14, 0xffffff, 1).lineBetween(0, 0, 120, 80).lineBetween(0, 80, 120, 0);
  saltire.lineStyle(3, INK, 1).strokeRect(0, 0, 120, 80);
  const flag = scene.add.container(x + 6, y - poleH + 4, [saltire]);
  // Gentle flutter (slow, G7).
  scene.tweens.add({ targets: flag, scaleX: 0.9, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  pole.setDepth(5);
}

/** A picture of the key that beats a crystal wall: Shift with a lightning zigzag (smash), or Space with an up arrow (jump). */
export function drawKeyHint(scene: Phaser.Scene, smash: boolean): Phaser.GameObjects.GameObject[] {
  const w = smash ? 90 : 150;
  const back = [
    scene.add.rectangle(0, 5, w, 56, INK, 0.3),
    scene.add.rectangle(0, 0, w, 56, 0xffffff).setStrokeStyle(4, INK),
  ];
  const g = scene.add.graphics();
  g.lineStyle(6, smash ? 0x2f6fde : 0xe0559b, 1);
  if (smash) {
    g.strokePoints([new Phaser.Math.Vector2(-18, -16), new Phaser.Math.Vector2(4, -2), new Phaser.Math.Vector2(-6, 2), new Phaser.Math.Vector2(18, 16)]);
  } else {
    g.strokePoints([new Phaser.Math.Vector2(-14, 4), new Phaser.Math.Vector2(0, -12), new Phaser.Math.Vector2(14, 4)]);
    g.lineBetween(0, -12, 0, 16);
  }
  return [...back, g];
}

/** Big friendly arrow pointing the way, after LEVEL.idleHintAfter seconds without input (G4). */
export function drawArrow(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(60).setVisible(false);
  const pts = [[-50, -18], [10, -18], [10, -42], [60, 0], [10, 42], [10, 18], [-50, 18]].map(
    ([x, y]) => new Phaser.Math.Vector2(x, y),
  );
  g.fillStyle(0xffd166, 1).fillPoints(pts, true);
  g.lineStyle(5, 0xffffff, 1).strokePoints(pts, true);
  return g;
}
