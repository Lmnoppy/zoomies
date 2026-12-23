import Phaser from 'phaser';
import { ASTEROIDS } from '../config/tuning';
import type { AsteroidSpawn } from '../levels/parseLevel';
import type { Sfx } from './Sfx';

interface Rock {
  view: Phaser.GameObjects.Container;
  r: number;
  /** Time until this rock can boing again (stops a buzz of boings while you're touching it). */
  rest: number;
}

/**
 * The space rocks (card 024): lumpy, cratered asteroids that drift slowly up and down and turn.
 * Bumping one is harmless (G1): a soft boing, the rock squishes, and the rocket bounces gently away.
 */
export class AsteroidRunner {
  private readonly rocks: Rock[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    spawns: AsteroidSpawn[],
    private readonly hero: Phaser.GameObjects.Container,
    private readonly sfx: Sfx,
    /** Push the rocket with this speed (vx, vy). */
    private readonly push: (vx: number, vy: number) => void,
    /** How far from its middle the rocket counts as touching (px). */
    private readonly heroRadius: number,
    /** Seconds for a rock to drift one way (STAGES). */
    driftTime: number,
  ) {
    spawns.forEach((s, i) => {
      const r = s.big ? ASTEROIDS.big : ASTEROIDS.small;
      const view = scene.add.container(s.x, s.y, [drawRock(scene, r, i)]).setDepth(8);
      // Each rock drifts on its own beat, so the field gently breathes rather than marching.
      scene.tweens.add({
        targets: view,
        y: s.y + (i % 2 ? ASTEROIDS.drift : -ASTEROIDS.drift),
        duration: driftTime * 1000 * (0.85 + ((i * 37) % 30) / 100),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
        delay: (i * 413) % 1500,
      });
      scene.tweens.add({ targets: view.list[0], angle: i % 2 ? 360 : -360, duration: 26000 + ((i * 3100) % 12000), repeat: -1 });
      this.rocks.push({ view, r, rest: 0 });
    });
  }

  update(dt: number): void {
    const h = this.hero;
    for (const rock of this.rocks) {
      rock.rest = Math.max(0, rock.rest - dt);
      const dx = h.x - rock.view.x;
      const dy = h.y - rock.view.y;
      const reach = rock.r + this.heroRadius;
      const d2 = dx * dx + dy * dy;
      if (d2 >= reach * reach) continue;
      const d = Math.sqrt(d2) || 1;
      const nx = dx / d;
      let ny = dy / d;
      // Head-on, a bump alone would just bounce you back into it again and again. Nudge the rocket
      // over or under the rock as well, so holding an arrow glides you round it.
      if (Math.abs(ny) < 0.5) ny = (dy < 0 ? -1 : 1) * 0.6;
      // Slide the rocket just outside the rock, so it never gets stuck inside.
      h.x = rock.view.x + nx * reach;
      h.y = rock.view.y + ny * reach;
      this.push(nx * ASTEROIDS.bumpSpeed, ny * ASTEROIDS.bumpSpeed);
      if (rock.rest > 0) continue;
      rock.rest = 0.5;
      this.sfx.boing();
      const art = rock.view.list[0] as Phaser.GameObjects.Graphics;
      this.scene.tweens.add({ targets: art, scaleX: 1.12, scaleY: 0.9, duration: 120, yoyo: true, ease: 'Sine.Out' });
    }
  }
}

/** A friendly lumpy space rock: lilac-grey, a light side towards the black hole's glow, soft craters. */
function drawRock(scene: Phaser.Scene, r: number, seed: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  let s = (seed * 7919 + 13) % 233280;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const k = 0.86 + rnd() * 0.2;
    pts.push(new Phaser.Math.Vector2(Math.cos(a) * r * k, Math.sin(a) * r * k));
  }
  g.fillStyle(0x6e6888, 1).fillPoints(pts, true);
  // 2.5D: a lighter top-right, a darker bottom-left.
  g.fillStyle(0x9a94b8, 0.9).fillEllipse(r * 0.18, -r * 0.22, r * 1.25, r * 1.05);
  g.fillStyle(0x4a4462, 0.5).fillEllipse(-r * 0.3, r * 0.35, r * 0.9, r * 0.6);
  for (let i = 0; i < 3; i++) {
    const cx = (rnd() - 0.5) * r;
    const cy = (rnd() - 0.5) * r;
    const cr = r * (0.13 + rnd() * 0.1);
    g.fillStyle(0x4a4462, 0.7).fillCircle(cx, cy, cr);
    g.fillStyle(0xc4bedd, 0.6).fillCircle(cx + cr * 0.3, cy + cr * 0.3, cr * 0.5);
  }
  g.lineStyle(4, 0x2a2440, 1).strokePoints(pts, true);
  return g;
}
