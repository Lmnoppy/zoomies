/**
 * How far a wobbly rope bridge hangs down at each point (plain TS, tested, E4; card 029). The ends are tied on
 * and never move; the middle sags, sways slowly, and dips a wee bit more under the hero's feet.
 * BridgeRunner draws the planks with this, and stands the hero's picture on them with the same number.
 */
export interface BridgeShape {
  /** Px the middle hangs down at rest, and how much it sways up and down and ripples along (less than `sag`). */
  sag: number;
  sway: number;
  ripple: number;
  /** Px it dips under the hero in the middle. */
  weight: number;
}

/**
 * Px below the bridge's flat walking line at `u` (0 = left end, 1 = right end), always 0 or more.
 * `phase`: where the slow sway is (radians). `load`: 0..1, how much the hero is standing on it, at `loadU`.
 */
export function bridgeDip(u: number, phase: number, load: number, loadU: number, s: BridgeShape): number {
  if (u <= 0 || u >= 1) return 0;
  const hang = Math.sin(Math.PI * u) * (s.sag + s.sway * Math.sin(phase)) + Math.sin(2 * Math.PI * u) * s.ripple * Math.cos(phase);
  const a = Math.min(0.98, Math.max(0.02, loadU));
  const press = (u < a ? u / a : (1 - u) / (1 - a)) * 4 * a * (1 - a) * s.weight * load;
  return Math.max(0, hang + press);
}
