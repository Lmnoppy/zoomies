import Phaser from 'phaser';
import { HERO, HITBACK } from '../config/tuning';
import type { Hero } from '../entities/Hero';
import type { Point, Rect } from '../levels/parseLevel';
import { overlaps } from './encounter';
import { groundBelow } from './groundBelow';
import type { Sfx } from './Sfx';
import { lob } from './snowballs';

/** What gets thrown: a skeleton's bone, a zombie's pillow, one of the Captain's banana skins. */
export type ThrowKind = 'bone' | 'pillow' | 'banana';

export interface ThrowsHost {
  isDashing(): boolean;
  /** The magic sword is glowing: everything thrown just goes poof. */
  isMagic(): boolean;
  /** One landed on the hero, from x. */
  hit(x: number): void;
}

interface Thrown {
  view: Phaser.GameObjects.Container;
  mark: Phaser.GameObjects.Ellipse;
  from: Point;
  to: Point;
  t: number;
}

interface Wave {
  view: Phaser.GameObjects.Container;
  dir: 1 | -1;
  left: number;
  floor: number;
}

/**
 * Everything stage 3 baddies send at the hero (card 033): silly things that fly in a slow arc with a shadow where they'll
 * land, and Big Bruno's dust wave along the ground. Zooming through one bursts it, and hiding behind a block works.
 */
export class Throws {
  private readonly flying: Thrown[] = [];
  private readonly waves: Wave[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Hero,
    private readonly floors: readonly Rect[],
    private readonly solids: readonly Rect[],
    private readonly sfx: Sfx,
    private readonly host: ThrowsHost,
  ) {}

  /** Lob something from (x, y) at where the hero is right now, so moving on always dodges it. */
  lobAtHero(kind: ThrowKind, x: number, y: number): void {
    const h = this.hero;
    const floor = groundBelow(h.x, h.y, 4, this.floors) ?? h.y + HERO.height / 2;
    // A hero up in the air: aim at the ground below them, not at the sky.
    const to = { x: h.x, y: floor - HITBACK.throwRadius };
    const view = this.scene.add.container(x, y, [drawThrow(this.scene, kind)]).setDepth(13);
    const mark = this.scene.add.ellipse(to.x, floor - 2, 70, 14, 0x0a0828, 0.4).setDepth(6).setScale(0.2);
    this.flying.push({ view, mark, from: { x, y }, to, t: 0 });
    this.sfx.swipe();
  }

  /** Bruno's stomp: a low puff of dust rolls away on both sides. */
  stomp(x: number, floor: number): void {
    this.sfx.stomp();
    for (const dir of [-1, 1] as const) {
      this.waves.push({ view: drawWave(this.scene, x + dir * 50, floor, dir), dir, left: HITBACK.waveRange, floor });
    }
  }

  update(dt: number): void {
    const h = this.hero;
    const hb = { x: h.x, y: h.y, halfW: HERO.width / 2, halfH: HERO.height / 2 };
    const r = HITBACK.throwRadius;
    for (const b of [...this.flying]) {
      b.t = Math.min(1, b.t + dt / HITBACK.flightTime);
      const p = lob(b.from, b.to, b.t, HITBACK.arc, 1);
      b.view.setPosition(p.x, p.y);
      b.view.angle += dt * 320 * (b.to.x >= b.from.x ? 1 : -1);
      b.mark.setScale(0.2 + 0.8 * b.t);
      const touched = overlaps(hb, { x: p.x, y: p.y, halfW: r * 0.7, halfH: r * 0.7 });
      if (touched) this.touch(p.x);
      if (touched || b.t >= 1 || this.inside(p.x, p.y)) this.burst(b);
    }
    for (const w of [...this.waves]) {
      const step = HITBACK.waveSpeed * dt;
      w.view.x += w.dir * step;
      w.left -= step;
      w.view.setAlpha(Math.min(1, w.left / 90));
      const y = w.floor - HITBACK.waveHeight / 2;
      const touched = w.left > 40 && overlaps(hb, { x: w.view.x, y, halfW: HITBACK.waveWidth * 0.35, halfH: HITBACK.waveHeight / 2 });
      if (touched) this.touch(w.view.x);
      const floor = groundBelow(w.view.x, w.floor - 4, 4, this.floors);
      if (touched || w.left <= 0 || this.inside(w.view.x, y) || floor === undefined || floor > w.floor + 4) this.endWave(w);
    }
  }

  /** Everything in the air goes poof (the hero is sitting down for a cuddle). */
  clear(): void {
    for (const b of [...this.flying]) this.burst(b);
    for (const w of [...this.waves]) this.endWave(w);
  }

  private touch(x: number): void {
    if (!this.host.isDashing() && !this.host.isMagic()) this.host.hit(x);
  }

  private inside(x: number, y: number): boolean {
    return this.solids.some((s) => x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h);
  }

  private burst(b: Thrown): void {
    this.flying.splice(this.flying.indexOf(b), 1);
    this.puff(b.view.x, b.view.y);
    b.view.destroy();
    b.mark.destroy();
  }

  private endWave(w: Wave): void {
    this.waves.splice(this.waves.indexOf(w), 1);
    this.puff(w.view.x, w.floor - 10);
    w.view.destroy();
  }

  private puff(x: number, y: number): void {
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI + (i / 3) * Math.PI;
      const p = this.scene.add.image(x, y, 'puff').setDepth(13);
      this.scene.tweens.add({ targets: p, x: x + Math.cos(a) * 40, y: y + Math.sin(a) * 28, scale: 0.3, alpha: 0, duration: 350, ease: 'Quad.Out', onComplete: () => p.destroy() });
    }
  }
}

const INK = 0x3a2f4a;

/** Also used by the stage 3 story pictures. */
export function drawThrow(scene: Phaser.Scene, kind: ThrowKind): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  if (kind === 'bone') {
    g.fillStyle(INK, 1).fillRect(-16, -6, 32, 12);
    for (const [x, y] of [[-16, -6], [-16, 6], [16, -6], [16, 6]]) g.fillCircle(x, y, 9);
    g.fillStyle(0xf5f1e6, 1).fillRect(-16, -4, 32, 8);
    for (const [x, y] of [[-16, -6], [-16, 6], [16, -6], [16, 6]]) g.fillCircle(x, y, 7);
  } else if (kind === 'pillow') {
    // The Snoozombie's own pillow: soft, stripy, with tufted corners.
    g.fillStyle(0xffffff, 1).fillRoundedRect(-24, -16, 48, 32, 11);
    g.fillStyle(0x9bf6ff, 1).fillRect(-12, -15, 6, 30).fillRect(6, -15, 6, 30);
    g.lineStyle(3, INK, 1).strokeRoundedRect(-24, -16, 48, 32, 11);
  } else {
    g.fillStyle(0xffd34d, 1);
    for (const a of [-0.75, 0, 0.75]) {
      const [x, y] = [Math.sin(a) * 26, Math.cos(a) * 24 - 6];
      g.fillTriangle(-7, -6, 7, -6, x, y);
      g.lineStyle(2, 0x8a6a3a, 1).lineBetween(-7, -6, x, y).lineBetween(7, -6, x, y);
    }
    g.fillStyle(0xffd34d, 1).fillCircle(0, -8, 8);
    g.fillStyle(0x8a6a3a, 1).fillRect(-3, -21, 6, 8);
  }
  return g;
}

function drawWave(scene: Phaser.Scene, x: number, floor: number, dir: 1 | -1): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  const [w, h] = [HITBACK.waveWidth, HITBACK.waveHeight];
  g.fillStyle(0xc9b79c, 1).fillCircle(-w * 0.3, -9, 10).fillCircle(0, -14, 15).fillCircle(w * 0.25, -h * 0.6, 13);
  g.fillStyle(0xf1f5e1, 1).fillCircle(-2, -15, 9).fillCircle(w * 0.27, -h * 0.65, 8);
  g.lineStyle(3, 0x7f5539, 1).beginPath().arc(w * 0.1, -14, 19, -Math.PI * 0.75, Math.PI * 0.1).strokePath();
  return scene.add.container(x, floor, [g]).setScale(dir, 1).setDepth(12);
}
