import Phaser from 'phaser';

/** The outline of a five-pointed star, point up, centred at (cx, cy). */
export function starPoints(cx: number, cy: number, outer: number, inner: number): Phaser.Math.Vector2[] {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return new Phaser.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  });
}
