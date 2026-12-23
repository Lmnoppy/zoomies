import { describe, expect, it } from 'vitest';
import { BRIDGE } from '../config/tuning';
import { bridgeDip } from './bridges';

const phases = Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2);
const along = Array.from({ length: 101 }, (_, i) => i / 100);

describe('bridgeDip (card 029)', () => {
  it('both ends stay tied on, whatever the sway and wherever the hero stands', () => {
    for (const p of phases) for (const at of along) {
      expect(bridgeDip(0, p, 1, at, BRIDGE)).toBe(0);
      expect(bridgeDip(1, p, 1, at, BRIDGE)).toBe(0);
    }
  });
  it('is one smooth curve: no steps between planks or at the ends', () => {
    for (const p of phases) for (const at of [0, 0.1, 0.5, 0.9, 1]) {
      for (let i = 1; i < along.length; i++) {
        expect(Math.abs(bridgeDip(along[i], p, 0, at, BRIDGE) - bridgeDip(along[i - 1], p, 0, at, BRIDGE))).toBeLessThan(1);
      }
    }
  });
  it('never rises above the line the hero really stands on, and sways without the clamp', () => {
    expect(BRIDGE.sag).toBeGreaterThanOrEqual(BRIDGE.sway + 2 * BRIDGE.ripple);
    for (const p of phases) for (const u of along) expect(bridgeDip(u, p, 0, 0.5, BRIDGE)).toBeGreaterThanOrEqual(0);
  });
  it('dips most right under the hero', () => {
    const extra = (u: number) => bridgeDip(u, 0, 1, 0.3, BRIDGE) - bridgeDip(u, 0, 0, 0.3, BRIDGE);
    expect(extra(0.3)).toBeGreaterThan(extra(0.2));
    expect(extra(0.3)).toBeGreaterThan(extra(0.4));
  });
});
