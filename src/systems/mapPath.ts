/**
 * The winding road on the level map (card 032), as plain maths so it can be tested (E4).
 * Places along it are numbers: 0 is the first stop, 1 the second, 0.5 halfway between them.
 */
export interface Spot {
  x: number;
  y: number;
}

/** A smooth curve through `points` (Catmull-Rom). `t` is in stops; past either end it stays at the end. */
export function alongRoad(points: readonly Spot[], t: number): Spot {
  const last = points.length - 1;
  const c = Math.min(last, Math.max(0, t));
  const i = Math.min(last - 1, Math.floor(c));
  if (last < 1) return { ...points[0] };
  const f = c - i;
  const [a, b, d, e] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(last, i + 2)]];
  const mix = (p: number, q: number, r: number, s: number) =>
    0.5 * (2 * q + (r - p) * f + (2 * p - 5 * q + 4 * r - s) * f * f + (3 * q - p - 3 * r + s) * f * f * f);
  return { x: mix(a.x, b.x, d.x, e.x), y: mix(a.y, b.y, d.y, e.y) };
}

/** Seconds to run from one place on the road to another: a steady pace, but never a long wait. */
export function runTime(from: number, to: number, perStop: number, longest: number): number {
  return Math.min(longest, Math.abs(to - from) * perStop);
}

/**
 * Where the hero stands when the map opens. Coming from the level next door (`from`), they start there,
 * or at the edge of the page if it's on the other page, and run in. Otherwise they're already at `index`.
 */
export function arriveFrom(from: number | undefined, index: number, first: number, size: number): number {
  const here = index - first;
  if (from === undefined || Math.abs(from - index) !== 1) return here;
  return Math.min(size - 0.2, Math.max(-0.8, from - first));
}
