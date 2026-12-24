import Phaser from 'phaser';
import { VIEW } from '../config/tuning';
import { STORYBOARD_EXTRAS as X, STORYBOARD_HOLE, STORYBOARD_SKY, type SkyLook } from '../config/palette';
import { drawBlackHole } from './BlackHole';

/**
 * The sky, the black hole and the parallax hills (B12, B13), matching the storyboard's Sky frame
 * (docs/STYLE_GUIDE.md). Used by the title, pick and level scenes. `scrollWidth` is how far the
 * camera can travel (0 for still screens).
 */
export type BackdropTheme = 'meadow' | 'caves' | 'workshop' | 'hills' | 'volcano' | 'space' | 'forest' | 'snow';

/** Which storyboard scene each world uses. Worlds the storyboard doesn't show borrow the nearest one. */
export const SKY_FOR: Record<BackdropTheme, SkyLook> = {
  meadow: STORYBOARD_SKY.meadow,
  hills: STORYBOARD_SKY.meadow,
  workshop: STORYBOARD_SKY.castle,
  caves: STORYBOARD_SKY.caves,
  volcano: STORYBOARD_SKY.volcano,
  forest: STORYBOARD_SKY.meadow,
  // The Snowy Mountains (card 027): the storyboard's cool caves sky over pale snow.
  snow: { ...STORYBOARD_SKY.caves, far: 0x5a5f8a, hill: 0x9fb0dd, near: 0xdfe6ff, edge: 0xffffff },
  // Out in space (card 024): deep night all the way down, warm near the black hole's glow.
  space: { top: 0x05041a, mid: 0x140f3d, hor: 0x2b1a66, far: 0x3a2f6b, hill: 0x2b2450, near: 0x5a5470, edge: 0x9a94b8 },
};

/** A deterministic 0..1 random, so the sky is the same every time. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** `scenery` off: just the sky and hills, without the theme's own far-off things (the level map draws its own places). */
export function buildBackdrop(scene: Phaser.Scene, scrollWidth: number, theme: BackdropTheme = 'meadow', scenery = true): void {
  const c = SKY_FOR[theme];
  const W = VIEW.width;

  // Sky: top → middle (55%) → horizon (80%), then horizon colour to the bottom.
  const sky = scene.add.graphics().setScrollFactor(0, 0).setDepth(-100);
  const mid = VIEW.height * 0.55;
  const hor = VIEW.height * 0.8;
  sky.fillGradientStyle(c.top, c.top, c.mid, c.mid, 1).fillRect(0, 0, W, mid);
  sky.fillGradientStyle(c.mid, c.mid, c.hor, c.hor, 1).fillRect(0, mid, W, hor - mid);
  sky.fillStyle(c.hor, 1).fillRect(0, hor, W, VIEW.height - hor);

  // Stars: small, still, soft (no twinkling flashes, G7).
  const rnd = seeded(7);
  const stars = scene.add.graphics().setScrollFactor(0, 0).setDepth(-99);
  for (let i = 0; i < X.stars; i++) {
    stars.fillStyle(0xffffff, 0.4 + rnd() * 0.6).fillCircle(rnd() * W, rnd() * 420, [1, 1.5, 2, 2.5][Math.floor(rnd() * 4)]);
  }

  // The ringed planet and the little moon.
  const p = X.planet;
  const planet = scene.add.graphics().setScrollFactor(0.02, 0).setDepth(-98);
  planet.fillStyle(p.colour, 1).fillCircle(p.x, p.y, p.r);
  planet.fillStyle(p.light, 0.5).fillCircle(p.x - 10, p.y - 10, p.r);
  planet.lineStyle(3, p.light, 0.7).strokeEllipse(p.x, p.y, 116, 20);
  planet.fillStyle(X.moon.colour, 0.8).fillCircle(X.moon.x, X.moon.y, X.moon.r);

  if (theme === 'space') return buildSpace(scene, scrollWidth);

  // An Cuairteag Mhòr, exactly where the storyboard puts it, barely scrolling.
  drawBlackHole(scene, STORYBOARD_HOLE.x, STORYBOARD_HOLE.y).setScrollFactor(0.03, 0).setDepth(-90);

  if (theme === 'caves') return buildCaveFront(scene, scrollWidth, c);

  // Far scenery that belongs to the place: mountains by Morag's workshop, Ember's sleepy volcano.
  if (theme === 'workshop') {
    const g = scene.add.graphics().setScrollFactor(0.12, 0).setDepth(-85);
    for (let x = -100, i = 0; x < W + scrollWidth * 0.12 + 400; x += 330, i++) {
      const h = 200 + ((i * 71) % 110);
      g.fillStyle(c.far, 1).fillTriangle(x, 470, x + 360, 470, x + 180, 470 - h);
      g.fillStyle(0xe2c6ff, 0.85).fillTriangle(x + 140, 470 - h + 50, x + 220, 470 - h + 50, x + 180, 470 - h);
    }
  } else if (theme === 'snow') {
    // Two rows of big snowy peaks, and soft snow drifting down (few and slow, G7).
    for (const [factor, base, step, tall, rock, depth] of [[0.08, 480, 300, 250, 0x3e4a86, -86], [0.14, 520, 380, 190, c.far, -84]] as const) {
      const g = scene.add.graphics().setScrollFactor(factor, 0).setDepth(depth);
      for (let x = -200, i = 0; x < W + scrollWidth * factor + 400; x += step, i++) {
        const h = tall + ((i * 71) % 90);
        const px = x + 200;
        const v = (dx: number, dy: number) => new Phaser.Math.Vector2(px + dx, base - h + dy);
        g.fillStyle(rock, 1).fillTriangle(x, base, x + 400, base, px, base - h);
        const k = 200 / h; // the slope, so the snow cap follows the peak's sides
        g.fillStyle(0xf3edff, 0.95).fillPoints([v(0, 0), v(80 * k, 80), v(42 * k, 66), v(14 * k, 92), v(-22 * k, 68), v(-80 * k, 80)], true);
      }
    }
    scene.add.particles(0, -10, 'puff', {
      x: { min: 0, max: W + 100 }, lifespan: 11000, speedY: { min: 55, max: 90 }, speedX: { min: -18, max: 6 },
      scale: { min: 0.2, max: 0.5 }, alpha: { min: 0.5, max: 0.9 }, frequency: 220, advance: 11000,
    }).setScrollFactor(0, 0).setDepth(-68);
  } else if (theme === 'volcano' && scenery) {
    // The storyboard's volcano: dark plum cone with a soft orange glow, no smoke (G3).
    const vx = 330 + scrollWidth * 0.12;
    const g = scene.add.graphics().setScrollFactor(0.12, 0).setDepth(-85);
    g.fillStyle(0x4a1f2a, 1).fillPoints([
      new Phaser.Math.Vector2(vx - 150, 470), new Phaser.Math.Vector2(vx - 30, 300), new Phaser.Math.Vector2(vx, 312),
      new Phaser.Math.Vector2(vx + 30, 296), new Phaser.Math.Vector2(vx + 150, 470),
    ], true);
    g.fillStyle(0xff9d3d, 1).fillEllipse(vx, 300, 68, 20);
    const flame = scene.add.ellipse(vx, 262, 26, 80, 0xff7a2e, 0.6).setScrollFactor(0.12, 0).setDepth(-85);
    scene.tweens.add({ targets: flame, alpha: 0.35, scaleY: 0.9, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  // Rolling hills, the storyboard's soft wavy bands: far (purple), middle (teal), near (green).
  wave(scene, 0.15, c.far, 390, 45, 180, -80, scrollWidth, 11);
  wave(scene, 0.3, c.hill, 495, 22, 140, -75, scrollWidth, 23);
  wave(scene, 0.45, c.near, 604, 8, 320, -70, scrollWidth, 31);

  // Clover's forest: round friendly trees between the hill bands (card 025).
  if (theme === 'forest') {
    trees(scene, 0.22, 470, 0.7, scrollWidth, 3, -78);
    trees(scene, 0.38, 560, 1, scrollWidth, 7, -73);
  }

  // Dougie's loch, glinting at the far end of the hills.
  if (theme === 'hills') {
    const lx = 760 + scrollWidth * 0.45;
    const loch = scene.add.graphics().setScrollFactor(0.45, 0).setDepth(-69);
    loch.fillStyle(0x4cc9f0, 1).fillEllipse(lx, 640, 700, 90);
    loch.fillStyle(0xffffff, 0.7).fillEllipse(lx - 120, 630, 120, 8).fillEllipse(lx + 90, 650, 90, 6);
  }
  if (theme === 'volcano') {
    // The storyboard's warm lava-glow haze along the bottom.
    scene.add.rectangle(0, 650, W, 70, 0xff7a2e, 0.35).setOrigin(0).setScrollFactor(0, 0).setDepth(-69);
  }
}

/**
 * One wavy band of hills from `baseY`, bumps up to `amp` px every `step` px, filled to the bottom.
 * When `amp` is small it's the near ground and gets the bright edge line on top.
 */
function wave(scene: Phaser.Scene, factor: number, colour: number, baseY: number, amp: number, step: number,
  depth: number, scrollWidth: number, seed: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setScrollFactor(factor).setDepth(depth);
  const rnd = seeded(seed);
  const span = VIEW.width + scrollWidth * factor + step * 2;
  const pts: Phaser.Math.Vector2[] = [];
  let prev = baseY;
  for (let x = -step; x <= span; x += step) {
    const next = baseY + (rnd() - 0.5) * 2 * amp;
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const bump = Math.sin(Math.PI * t) * amp * 0.9; // each stretch bulges up a little
      pts.push(new Phaser.Math.Vector2(x + t * step, prev + (next - prev) * t - bump));
    }
    prev = next;
  }
  g.fillStyle(colour, 1);
  g.fillPoints([...pts, new Phaser.Math.Vector2(span, VIEW.height + 10), new Phaser.Math.Vector2(-step, VIEW.height + 10)], true);
  if (amp <= 10) {
    const look = Object.values(STORYBOARD_SKY).find((s) => s.near === colour);
    if (look) g.lineStyle(10, look.edge, 1).strokePoints(pts, false);
  }
  return g;
}

/** Rounded, friendly type (Fredoka-style per A3, using fonts every Mac already has). */
export const FONT = '"Arial Rounded MT Bold", "Trebuchet MS", sans-serif';

/** Crystal Caves (storyboard caves scene): a rocky ceiling with crystals, and crystals glowing below. */
function buildCaveFront(scene: Phaser.Scene, scrollWidth: number, c: SkyLook): void {
  wave(scene, 0.15, c.far, 400, 40, 180, -80, scrollWidth, 5);
  wave(scene, 0.3, c.hill, 500, 20, 140, -75, scrollWidth, 9);
  const ceil = scene.add.graphics().setScrollFactor(0.25, 0).setDepth(-72);
  const span = VIEW.width + scrollWidth * 0.25 + 400;
  const top: Phaser.Math.Vector2[] = [new Phaser.Math.Vector2(-200, 0)];
  for (let x = -200, i = 0; x <= span; x += 100, i++) top.push(new Phaser.Math.Vector2(x, 80 + ((i * 37) % 3) * 30));
  top.push(new Phaser.Math.Vector2(span, 0));
  ceil.fillStyle(X.caveCeiling, 1).fillPoints(top, true);
  for (let x = 100, i = 0; x < span; x += 300, i++) {
    const h = 70 + ((i * 41) % 60);
    ceil.fillStyle(X.crystals[i % 2], 0.85).fillTriangle(x - 15, 90, x + 15, 90, x, 90 + h);
  }
  const mid = scene.add.graphics().setScrollFactor(0.5, 0).setDepth(-70);
  for (let x = 60, i = 0; x < VIEW.width + scrollWidth * 0.5; x += 260, i++) {
    const base = 600 + ((i * 13) % 12);
    for (let k = 0; k < 2; k++) {
      const h = 80 + ((i + k) * 29) % 70;
      const cx = x + k * 50;
      mid.fillStyle(X.crystals[(i + k) % 3], 0.9).fillTriangle(cx - 20 + k * 5, base, cx + 20 - k * 5, base, cx, base - h);
    }
  }
}

/**
 * Space (card 024): right up close to An Cuairteag Mhòr, so it is much bigger, with a faraway belt of
 * tiny rocks drifting past behind the real ones (parallax, B13) and extra stars. All still or slow (G7).
 */
function buildSpace(scene: Phaser.Scene, scrollWidth: number): void {
  const W = VIEW.width;
  const rnd = seeded(41);
  const more = scene.add.graphics().setScrollFactor(0, 0).setDepth(-99);
  for (let i = 0; i < 120; i++) more.fillStyle(0xffffff, 0.25 + rnd() * 0.5).fillCircle(rnd() * W, rnd() * VIEW.height, rnd() < 0.8 ? 1 : 1.8);
  drawBlackHole(scene, W * 0.58, VIEW.height * 0.46).setScale(1.9).setScrollFactor(0.03, 0).setDepth(-90);
  // The faraway belt: two rows of tiny dim rocks, a slow band across the middle.
  for (const [factor, y, size, alpha, seed] of [[0.12, 250, 7, 0.45, 3], [0.22, 520, 11, 0.55, 5]] as const) {
    const g = scene.add.graphics().setScrollFactor(factor, 0).setDepth(-80);
    const r2 = seeded(seed);
    for (let x = -50; x < W + scrollWidth * factor + 100; x += 40 + r2() * 70) {
      const s = size * (0.6 + r2() * 0.8);
      const yy = y + (r2() - 0.5) * 120;
      g.fillStyle(0x6e6888, alpha).fillEllipse(x, yy, s * 2, s * 1.6);
      g.fillStyle(0x9a94b8, alpha * 0.8).fillEllipse(x + s * 0.3, yy - s * 0.3, s, s * 0.7);
    }
  }
}

/** A row of round, friendly trees standing on `baseY` (parallax `factor`, size `scale`). Still, no motion. */
function trees(scene: Phaser.Scene, factor: number, baseY: number, scale: number, scrollWidth: number, seed: number, depth: number): void {
  const g = scene.add.graphics().setScrollFactor(factor, 0).setDepth(depth);
  const rnd = seeded(seed);
  const greens = [0x2c7a3a, 0x2a9d8f, 0x3e8f4f];
  for (let x = -40; x < VIEW.width + scrollWidth * factor + 200; x += (90 + rnd() * 120) * scale) {
    const h = (90 + rnd() * 70) * scale;
    const r = (34 + rnd() * 22) * scale;
    g.fillStyle(0x6b4a3a, 1).fillRect(x - 6 * scale, baseY - h, 12 * scale, h);
    const c = greens[Math.floor(rnd() * greens.length)];
    g.fillStyle(c, 1).fillCircle(x, baseY - h, r).fillCircle(x - r * 0.7, baseY - h + r * 0.4, r * 0.7).fillCircle(x + r * 0.7, baseY - h + r * 0.4, r * 0.7);
    g.fillStyle(0xffffff, 0.12).fillCircle(x - r * 0.3, baseY - h - r * 0.3, r * 0.45);
  }
}
