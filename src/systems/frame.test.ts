import { describe, expect, it } from 'vitest';
import { frameSeconds } from './frame';

describe('frameSeconds', () => {
  it('turns ms into seconds, and caps a long hiccup', () => {
    expect(frameSeconds(16)).toBeCloseTo(0.016);
    expect(frameSeconds(5000)).toBe(0.05);
  });
});
