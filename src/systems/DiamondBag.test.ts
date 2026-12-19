import { describe, expect, it } from 'vitest';
import { DiamondBag } from './DiamondBag';

describe('DiamondBag', () => {
  it('counts every diamond', () => {
    const bag = new DiamondBag(0.8, 8);
    for (let i = 0; i < 5; i++) bag.collect(i * 10);
    expect(bag.count).toBe(5);
  });

  it('climbs the scale for quick pickups and tops out at the last note', () => {
    const bag = new DiamondBag(0.8, 4);
    const steps = [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((t) => bag.collect(t));
    expect(steps).toEqual([0, 1, 2, 3, 3, 3]);
  });

  it('starts the scale again after a pause', () => {
    const bag = new DiamondBag(0.8, 8);
    bag.collect(0);
    bag.collect(0.5);
    expect(bag.collect(2)).toBe(0);
  });
});

describe('DiamondBag.drop', () => {
  it('drops up to n diamonds, never below zero', () => {
    const bag = new DiamondBag(0.8, 8);
    for (let i = 0; i < 4; i++) bag.collect(i);
    expect(bag.drop(10)).toBe(4);
    expect(bag.count).toBe(0);
    expect(bag.drop(10)).toBe(0);
  });
});
