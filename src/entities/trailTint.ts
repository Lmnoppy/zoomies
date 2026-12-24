import Phaser from 'phaser';
import { TREATS } from '../config/tuning';

/** The plain trail treat colours (everything but the rainbow, which is made of them). */
export const TRAIL_COLOURS = TREATS.trails.filter((t) => t.id !== 'rainbow').map((t) => t.colour);

/**
 * The colour of a trail treat right now: `own` (the hero's colour) with no treat on. The rainbow drifts
 * slowly round the treat colours (a smooth blend, never a flash: G7).
 */
export function trailTint(id: string | undefined, own: number, seconds: number): number {
  if (!id) return own;
  if (id !== 'rainbow') return TREATS.trails.find((t) => t.id === id)?.colour ?? own;
  const f = ((seconds / TREATS.rainbowTime) % 1) * TRAIL_COLOURS.length;
  const a = Phaser.Display.Color.IntegerToColor(TRAIL_COLOURS[Math.floor(f)]);
  const b = Phaser.Display.Color.IntegerToColor(TRAIL_COLOURS[(Math.floor(f) + 1) % TRAIL_COLOURS.length]);
  const mix = Phaser.Display.Color.Interpolate.ColorWithColor(a, b, 100, Math.round((f % 1) * 100));
  return Phaser.Display.Color.GetColor(mix.r, mix.g, mix.b);
}
