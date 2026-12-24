import Phaser from 'phaser';
import { ASTEROIDS } from '../config/tuning';
import type { AsteroidSpawn } from '../levels/parseLevel';
import type { Sfx } from './Sfx';

interface Rock {
  view: Phaser.GameObjects.Container;
  r: number;
  /** Time until this rock can boing again (stops a buzz of boings while you're touching it). */
  rest: number;
  /** Stage 3: glowing hot, so bumping it costs some zoom (card 033). */
  hot: boolean;
}

/**
 * The space rocks (card 024): lumpy, cratered asteroids that drift slowly up and down and turn.
 * Bumping one is harmless (G1): a soft boing, the rock squishes, and the rocket bounces gently away.
 * Stage 3 adds small glowing hot ones: they boing too, but cost some zoom.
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
    /** Bumped a hot one, from x. */
    private readonly ouch: (x: number) => void,
  ) {
    spawns.forEach((s, i) => {
      const r = s.big ? ASTEROIDS.big : ASTEROIDS.small;
      const view = scene.add.container(s.x, s.y, s.hot ? [drawRock(scene, r, i, true), hotGlow(scene, r)] : [drawRock(scene, r, i)]).setDepth(8);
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
      this.rocks.push({ view, r, rest: 0, hot: s.hot });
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
      if (rock.hot) this.ouch(rock.view.x);
      const art = rock.view.list[0] as Phaser.GameObjects.Graphics;
      this.scene.tweens.add({ targets: art, scaleX: 1.12, scaleY: 0.9, duration: 120, yoyo: true, ease: 'Sine.Out' });
    }
  }
}

/** A friendly lumpy space rock: lilac-grey, a light side towards the black hole's glow, soft craters. */
export function drawRock(scene: Phaser.Scene, r: number, seed: number, hot = false): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  let s = (seed * 7919 + 13) % 233280;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const k = 0.86 + rnd() * 0.2;
    pts.push(new Phaser.Math.Vector2(Math.cos(a) * r * k, Math.sin(a) * r * k));
  }
  const [base, light, dark, spot, edge] = hot ? [0xe8590c, 0xffb347, 0x9d2f1a, 0xffe066, 0x5a1a10] : [0x6e6888, 0x9a94b8, 0x4a4462, 0xc4bedd, 0x2a2440];
  g.fillStyle(base, 1).fillPoints(pts, true);
  // 2.5D: a lighter top-right, a darker bottom-left.
  g.fillStyle(light, 0.9).fillEllipse(r * 0.18, -r * 0.22, r * 1.25, r * 1.05);
  g.fillStyle(dark, 0.5).fillEllipse(-r * 0.3, r * 0.35, r * 0.9, r * 0.6);
  for (let i = 0; i < 3; i++) {
    const cx = (rnd() - 0.5) * r;
    const cy = (rnd() - 0.5) * r;
    const cr = r * (0.13 + rnd() * 0.1);
    g.fillStyle(dark, 0.7).fillCircle(cx, cy, cr);
    g.fillStyle(spot, 0.6).fillCircle(cx + cr * 0.3, cy + cr * 0.3, cr * 0.5);
  }
  g.lineStyle(4, edge, 1).strokePoints(pts, true);
  return g;
}

/** A soft orange glow round a hot rock, breathing slowly (G7), so it's easy to tell from the harmless ones. */
export function hotGlow(scene: Phaser.Scene, r: number): Phaser.GameObjects.Arc {
  const glow = scene.add.circle(0, 0, r * 1.45, 0xff9d3d, 0.28).setStrokeStyle(4, 0xffd27a, 0.7);
  scene.tweens.add({ targets: glow, scale: 1.12, alpha: 0.7, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  return glow;
}
