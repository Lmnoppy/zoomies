import type { Rect } from '../levels/parseLevel';

/**
 * Finds the top of the nearest floor under a point: the y where the hero would land.
 * Used to keep the hero's shadow on the ground while they jump (like a ray cast straight down).
 * Returns undefined when nothing is below.
 */
export function groundBelow(x: number, feetY: number, halfWidth: number, floors: readonly Rect[]): number | undefined {
  let best: number | undefined;
  for (const r of floors) {
    if (x + halfWidth <= r.x || x - halfWidth >= r.x + r.w) continue;
    if (r.y < feetY - 1) continue; // above the feet (or the hero is inside it)
    if (best === undefined || r.y < best) best = r.y;
  }
  return best;
}

/** How big and dark the shadow is at a height above the ground: 1 on the ground, smaller higher up. */
export function shadowScale(height: number, fadeOver: number, minScale: number): number {
  const t = Math.min(Math.max(height / fadeOver, 0), 1);
  return 1 - t * (1 - minScale);
}
