import { describe, expect, it } from 'vitest';
import { groundBelow, shadowScale } from './groundBelow';

const floors = [
  { x: 0, y: 680, w: 1000, h: 40 }, // ground
  { x: 200, y: 500, w: 120, h: 20 }, // platform
];

describe('groundBelow', () => {
  it('finds the ground under a jumping hero', () => {
    expect(groundBelow(100, 600, 24, floors)).toBe(680);
  });
  it('finds a platform before the ground', () => {
    expect(groundBelow(250, 400, 24, floors)).toBe(500);
  });
  it('ignores a platform above the feet', () => {
    expect(groundBelow(250, 600, 24, floors)).toBe(680);
  });
  it('counts a hero standing on the platform', () => {
    expect(groundBelow(250, 500, 24, floors)).toBe(500);
  });
  it('returns undefined over nothing', () => {
    expect(groundBelow(2000, 600, 24, floors)).toBeUndefined();
  });
});

describe('shadowScale', () => {
  it('is full size on the ground and shrinks with height, but never below the minimum', () => {
    expect(shadowScale(0, 300, 0.4)).toBe(1);
    expect(shadowScale(150, 300, 0.4)).toBeCloseTo(0.7);
    expect(shadowScale(900, 300, 0.4)).toBeCloseTo(0.4);
  });
});
