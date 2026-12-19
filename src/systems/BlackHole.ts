import Phaser from 'phaser';
import { BLACK_HOLE } from '../config/tuning';
import { STORYBOARD_HOLE as H } from '../config/palette';

/**
 * An Cuairteag Mhòr, the big black hole in the sky (B12), drawn exactly as in the storyboard's Sky
 * frame (sizes and colours in palette.ts): warm glow, the flat disk behind, the soft lensed ring,
 * a thin photon ring, the black hole, then the lower half of the disk crossing in front.
 * It only moves slowly (no flashing, G7, and gentle on the eyes): glowing clumps of gas ride round the
 * disk (brighter on the side coming towards us, and hidden when they pass behind the hole), a soft
 * glint creeps round the photon ring, and the lensed ring breathes. Origin is the centre.
 */
export function drawBlackHole(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);

  // Warm glow: alpha 0.35 near the middle fading to nothing at the edge.
  const glow = scene.add.graphics();
  const steps = 12;
  for (let i = steps; i >= 1; i--) glow.fillStyle(H.glowColour, (H.glowAlpha / steps) * 1.2).fillCircle(0, 0, H.glow * (0.3 + (0.7 * i) / steps));
  c.add(glow);

  const back = scene.add.graphics();
  drawDisk(back, 0.95);
  c.add(back);

  // The soft lensed ring (blurred in the storyboard): a few strokes from wide and faint to narrow and bright.
  const lens = scene.add.graphics();
  const [light, orange, gold] = H.lensColours;
  lens.lineStyle(H.lensWidth + 12, orange, 0.25).strokeCircle(0, 0, H.lens);
  lens.lineStyle(H.lensWidth, orange, 0.6).strokeCircle(0, 0, H.lens);
  lens.lineStyle(H.lensWidth * 0.6, gold, 0.8).strokeCircle(0, -2, H.lens);
  lens.lineStyle(H.lensWidth * 0.3, light, 0.9).strokeCircle(0, -4, H.lens);
  c.add(lens);

  // Clumps on the far half of their orbit ride here, behind the hole.
  const behind = scene.add.container(0, 0);
  c.addAt(behind, 2);
  scene.tweens.add({ targets: lens, alpha: { from: 1, to: 0.75 }, duration: 5000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

  const hole = scene.add.graphics();
  hole.lineStyle(3, H.photonColour, 1).strokeCircle(0, 0, H.photon);
  hole.fillStyle(H.holeColour, 1).fillCircle(0, 0, H.hole);
  c.add(hole);

  // The disk in front: only its lower half (the storyboard clips it below the centre).
  const front = scene.add.graphics();
  drawDisk(front, 1, true);
  front.fillStyle(0xfff8e0, 0.7);
  front.fillPoints(halfEllipse(300, 14, 4), true);
  c.add(front);

  // A soft glint creeping round the photon ring.
  const glint = scene.add.graphics();
  glint.lineStyle(4, H.photonColour, 0.6).beginPath().arc(0, 0, H.photon + 1, 0, 0.9).strokePath();
  glint.lineStyle(2, H.photonColour, 1).beginPath().arc(0, 0, H.photon + 1, 0.25, 0.65).strokePath();
  c.addAt(glint, c.getIndex(hole) + 1);
  scene.tweens.add({ targets: glint, angle: 360, duration: BLACK_HOLE.glintTime * 1000, repeat: -1 });

  // Glowing clumps orbiting in the disk (anticlockwise as seen: coming towards us on the left).
  const inFront = scene.add.container(0, 0);
  c.add(inFront);
  const clumps = Array.from({ length: BLACK_HOLE.clumps }, (_, i) => ({
    dot: scene.add.ellipse(0, 0, 34, 9, H.photonColour, 1),
    phase: (i / BLACK_HOLE.clumps) * Math.PI * 2,
    r: 0.45 + 0.4 * ((i * 0.37) % 1), // spread across the disk, inner ones go round faster
  }));
  clumps.forEach((k) => inFront.add(k.dot));
  const place = (time: number): void => {
    for (const k of clumps) {
      const a = k.phase + ((time / 1000) * Math.PI * 2) / (BLACK_HOLE.orbitTime * k.r);
      const x = Math.cos(a) * H.diskRx * k.r;
      const y = Math.sin(a) * H.diskRy * k.r;
      const towards = -Math.cos(a); // left side comes towards us: brighter (beaming)
      k.dot.setPosition(x, y).setAlpha(0.6 + 0.35 * towards).setScale(0.7 + 0.5 * k.r, 1);
      const layer = y < 0 ? behind : inFront;
      if (k.dot.parentContainer !== layer) {
        k.dot.parentContainer?.remove(k.dot);
        layer.add(k.dot);
      }
    }
  };
  place(scene.time.now);
  const onUpdate = (time: number): void => place(time);
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate));

  // Slow shimmer: brighter streaks drifting along the disk.
  for (let k = 0; k < 3; k++) {
    const streak = scene.add.ellipse(-260 + k * 150, 6, 90, 5, 0xffffff, 0);
    c.add(streak);
    scene.tweens.add({
      targets: streak, x: streak.x + 150, fillAlpha: { from: 0, to: 0.5 },
      duration: BLACK_HOLE.shimmerTime * 1000, yoyo: true, repeat: -1, delay: k * 1300, ease: 'Sine.InOut',
    });
  }
  scene.tweens.add({ targets: glow, alpha: { from: 1, to: 0.8 }, duration: 4000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  return c;
}

/** The disk's gradient (clear orange at the tips, cream in the middle) as stacked ellipses. */
function drawDisk(g: Phaser.GameObjects.Graphics, alpha: number, lowerHalf = false): void {
  const [tip, orange, amber, cream] = H.diskColours;
  const bands = [
    { k: 1, c: tip, a: 0.3 },
    { k: 0.82, c: orange, a: 0.7 },
    { k: 0.6, c: amber, a: 0.9 },
    { k: 0.38, c: cream, a: 1 },
  ];
  for (const b of bands) {
    g.fillStyle(b.c, b.a * alpha);
    if (lowerHalf) g.fillPoints(halfEllipse(H.diskRx * b.k, H.diskRy * (0.55 + 0.45 * b.k), 0), true);
    else g.fillEllipse(0, 0, H.diskRx * 2 * b.k, H.diskRy * 2 * (0.55 + 0.45 * b.k));
  }
}

function halfEllipse(rx: number, ry: number, dy: number): Phaser.Math.Vector2[] {
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (Math.PI * i) / 24;
    pts.push(new Phaser.Math.Vector2(Math.cos(a) * rx, dy + Math.sin(a) * ry));
  }
  return pts;
}
