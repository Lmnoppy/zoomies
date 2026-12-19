import Phaser from 'phaser';
import { BLACK_HOLE } from '../config/tuning';

/**
 * An Cuairteag Mhòr, the big black hole in the sky (B12), drawn in layers (the "cheap layered-image"
 * look from Play 6; a shader can replace it later). Interstellar-style shape:
 *  - a soft halo of light,
 *  - the lensed back of the glowing disk bending up over the top and under the bottom,
 *  - the hole itself, a deep calm indigo (never pitch black, G3),
 *  - a thin bright photon ring,
 *  - the flat front of the disk crossing in front.
 * It only shimmers slowly (no flashing, G7). Origin is the centre.
 */
export function drawBlackHole(scene: Phaser.Scene, x: number, y: number, r: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  const warm = [0xfff3c4, 0xffd88a, 0xffb26b, 0xff9f9f];

  // Halo: wide, very soft rings of light.
  const halo = scene.add.graphics();
  for (let i = 8; i >= 1; i--) halo.fillStyle(0xffe8c2, 0.035 * BLACK_HOLE.glow).fillCircle(0, 0, r * (1.2 + i * 0.22));
  c.add(halo);

  // Back of the disk, bent by gravity into a ring around the hole (the "lensed" arcs).
  const back = scene.add.graphics();
  for (let i = 0; i < 6; i++) {
    back.lineStyle(r * 0.2 - i * 2.5, warm[Math.min(i, 3)], 0.4 + i * 0.1);
    back.strokeEllipse(0, 0, r * (2.5 - i * 0.07), r * (2.25 - i * 0.06));
  }
  c.add(back);

  // Front disk behind the hole's lower half (left and right wings of the flat disk).
  const diskBack = scene.add.graphics();
  drawDisk(diskBack, r, warm, 0.55);
  c.add(diskBack);

  // The hole: deep indigo with a soft edge.
  const hole = scene.add.graphics();
  hole.fillStyle(0x3b2a6b, 1).fillCircle(0, 0, r);
  hole.fillStyle(0x2c2052, 1).fillCircle(0, 0, r * 0.82);
  c.add(hole);

  // Photon ring: a thin bright line hugging the hole.
  const ring = scene.add.graphics();
  ring.lineStyle(4, 0xfffbe6, 0.95).strokeCircle(0, 0, r * 1.02);
  ring.lineStyle(10, 0xffd88a, 0.35).strokeCircle(0, 0, r * 1.06);
  c.add(ring);

  // Front of the disk crossing in front of the hole (only the middle part, so the hole shows above it).
  const diskFront = scene.add.graphics();
  drawDisk(diskFront, r, warm, 1);
  c.add(diskFront);

  // Slow shimmer: a few brighter streaks drift along the disk and fade in and out.
  for (let k = 0; k < 3; k++) {
    const streak = scene.add.ellipse(-r * 1.6 + k * r * 1.2, r * 0.02, r * 0.7, r * 0.06, 0xffffff, 0);
    c.add(streak);
    scene.tweens.add({
      targets: streak,
      x: streak.x + r * 1.2,
      fillAlpha: { from: 0, to: 0.55 },
      duration: BLACK_HOLE.shimmerTime * 1000,
      yoyo: true,
      repeat: -1,
      delay: k * 1300,
      ease: 'Sine.InOut',
    });
  }
  // A very slow "breath" of the whole glow.
  scene.tweens.add({ targets: [halo, back], alpha: { from: 1, to: 0.8 }, duration: 4000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  c.setAngle(BLACK_HOLE.tilt);
  return c;
}

/** The flat, thin, bright accretion disk seen almost edge-on. */
function drawDisk(g: Phaser.GameObjects.Graphics, r: number, warm: number[], alpha: number): void {
  const bands = [
    { w: 4.2, h: 0.5, c: warm[3], a: 0.35 },
    { w: 3.8, h: 0.36, c: warm[2], a: 0.55 },
    { w: 3.3, h: 0.24, c: warm[1], a: 0.8 },
    { w: 2.8, h: 0.13, c: warm[0], a: 1 },
  ];
  for (const b of bands) g.fillStyle(b.c, b.a * alpha).fillEllipse(0, 0, r * b.w, r * b.h);
}
