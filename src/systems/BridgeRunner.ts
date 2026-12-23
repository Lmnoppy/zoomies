import Phaser from 'phaser';
import { BRIDGE, HERO } from '../config/tuning';
import type { Hero } from '../entities/Hero';
import type { Rect } from '../levels/parseLevel';
import { bridgeDip } from './bridges';
import { groundBelow } from './groundBelow';

interface Bridge {
  rect: Rect;
  g: Phaser.GameObjects.Graphics;
  phase: number;
  /** 0..1: how much the hero's weight is on it (eased), and where (0..1 along). */
  load: number;
  loadU: number;
}

/**
 * Morag's wobbly rope bridges (cards 007 and 029). The physics body stays flat and still, so landing is always
 * reliable; this draws the planks hanging between two posts, and lowers the hero's picture (never the body)
 * by the same amount, so their feet stay on the planks. An end with no block beside it gets a leg to stand on.
 */
export class BridgeRunner {
  private readonly bridges: Bridge[];
  /** 0..1: how far the hero's picture has settled onto the planks (eased, so it never jumps). */
  private settle = 0;
  private lastDip = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    rects: readonly Rect[],
    solids: readonly Rect[],
    private readonly hero: Hero,
  ) {
    this.bridges = rects.map((rect, i) => {
      this.drawPosts(rect, solids);
      return { rect, g: scene.add.graphics({ x: rect.x, y: rect.y }).setDepth(4), phase: i * 1.7, load: 0, loadU: 0.5 };
    });
    for (const b of this.bridges) this.draw(b);
  }

  /** Px the planks hang below the flat line at x, for a bridge whose line is at `floorY` (0 if there's none). */
  dipAt(x: number, floorY: number): number {
    const b = this.bridges.find((o) => o.rect.y === floorY && x >= o.rect.x && x <= o.rect.x + o.rect.w);
    return b ? this.dip(b, (x - b.rect.x) / b.rect.w) : 0;
  }

  update(dt: number): void {
    if (this.bridges.length === 0) return;
    const h = this.hero;
    // The body has already moved this frame; the hero itself catches up just before drawing.
    const x = h.body.center.x;
    const feet = h.y + HERO.height / 2;
    const view = this.scene.cameras.main.worldView;
    let on = false;
    for (const b of this.bridges) {
      const r = b.rect;
      const standing = h.body.blocked.down && Math.abs(feet - r.y) < 4 && x > r.x && x < r.x + r.w;
      b.phase += (dt * Math.PI * 2) / BRIDGE.swayTime;
      b.load += ((standing ? 1 : 0) - b.load) * (1 - Math.exp(-BRIDGE.loadRate * dt));
      if (standing) {
        b.loadU = (x - r.x) / r.w;
        this.lastDip = this.dip(b, b.loadU);
        on = true;
      }
      if (r.x < view.right + 80 && r.x + r.w > view.x - 80) this.draw(b);
    }
    this.settle += ((on ? 1 : 0) - this.settle) * (1 - Math.exp(-BRIDGE.settleRate * dt));
    if (this.settle < 0.01) this.settle = 0;
    h.picture.y = HERO.height / 2 + this.lastDip * this.settle;
  }

  private dip(b: Bridge, u: number): number {
    return bridgeDip(u, b.phase, b.load, b.loadU, BRIDGE);
  }

  /** The planks, each leaning along the curve, and a rope handrail behind the hero. */
  private draw(b: Bridge): void {
    const { g, rect } = b;
    const n = Math.round(rect.w / BRIDGE.plank);
    const w = rect.w / n;
    const y = (x: number) => this.dip(b, x / rect.w);
    g.clear();
    g.lineStyle(4, 0x7f5539, 1).beginPath().moveTo(0, -BRIDGE.postHeight + 6);
    for (let i = 1; i <= n; i++) g.lineTo(i * w, -BRIDGE.postHeight + 6 + y(i * w) * 1.6);
    g.strokePath();
    g.lineStyle(2, 0x7f5539, 1);
    for (let i = 2; i < n; i += 2) g.lineBetween(i * w, -BRIDGE.postHeight + 6 + y(i * w) * 1.6, i * w, y(i * w));
    for (let i = 0; i < n; i++) {
      const l = i * w + 1;
      const r = (i + 1) * w - 1;
      const pts = [[l, y(l)], [r, y(r)], [r, y(r) + 16], [l, y(l) + 16]].map(([px, py]) => new Phaser.Math.Vector2(px, py));
      g.fillStyle(0xddb892, 1).fillPoints(pts, true).strokePoints(pts, true);
    }
  }

  private drawPosts(r: Rect, solids: readonly Rect[]): void {
    const g = this.scene.add.graphics().setDepth(3);
    for (const [x, inward] of [[r.x, 1], [r.x + r.w, -1]] as const) {
      const beside = solids.some((s) => (inward > 0 ? s.x + s.w : s.x) === x && s.y <= r.y + 20 && s.y + s.h > r.y);
      const foot = beside ? r.y + 20 : (groundBelow(x + inward * 6, r.y + 1, 4, solids) ?? r.y + 20);
      g.fillStyle(0x7f5539, 1).fillRoundedRect(x - 6, r.y - BRIDGE.postHeight, 12, foot - r.y + BRIDGE.postHeight, 4);
      g.lineStyle(2, 0x0a0828, 0.6).strokeRoundedRect(x - 6, r.y - BRIDGE.postHeight, 12, foot - r.y + BRIDGE.postHeight, 4);
    }
  }
}
