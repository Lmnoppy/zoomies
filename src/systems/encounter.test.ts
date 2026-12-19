import { describe, expect, it } from 'vitest';
import { inSwipe, Patrol, resolveTouch } from './encounter';

const base = { dashing: false, heroBottom: 600, heroVy: 0, baddieTop: 620, safe: false, bopSlack: 20 };

describe('resolveTouch', () => {
  it('dashing into a baddie always wins (super speed)', () => {
    expect(resolveTouch({ ...base, dashing: true, safe: true })).toBe('dash');
  });
  it('landing on its head bops it', () => {
    expect(resolveTouch({ ...base, heroVy: 300, heroBottom: 630 })).toBe('bop');
  });
  it('a side bump is a hit, unless still in the safe moment', () => {
    expect(resolveTouch({ ...base, heroBottom: 680, heroVy: 0 })).toBe('hit');
    expect(resolveTouch({ ...base, heroBottom: 680, heroVy: 0, safe: true })).toBe('none');
  });
  it('rising up into a baddie is not a bop', () => {
    expect(resolveTouch({ ...base, heroVy: -300, heroBottom: 630 })).toBe('hit');
  });
});

describe('inSwipe', () => {
  const hero = { x: 100, y: 500, halfW: 24, halfH: 36, facing: 1 as const };
  const wolf = { halfW: 30, halfH: 22 };
  it('hits a baddie just in front within reach', () => {
    expect(inSwipe(hero, { ...wolf, x: 100 + 24 + 30 + 30, y: 510 }, 36)).toBe(true);
  });
  it('misses one that is too far, behind, or with no sword', () => {
    expect(inSwipe(hero, { ...wolf, x: 100 + 24 + 30 + 50, y: 510 }, 36)).toBe(false);
    expect(inSwipe(hero, { ...wolf, x: 40, y: 510 }, 36)).toBe(false);
    expect(inSwipe(hero, { ...wolf, x: 150, y: 510 }, 0)).toBe(false);
  });
  it('misses one far above or below', () => {
    expect(inSwipe(hero, { ...wolf, x: 150, y: 300 }, 36)).toBe(false);
  });
});

describe('Patrol', () => {
  it('walks back and forth between its ends', () => {
    const p = new Patrol(100, 60, 140, 40);
    p.step(1);
    expect(p.x).toBe(60);
    expect(p.dir).toBe(1);
    p.step(2);
    expect(p.x).toBe(140);
    expect(p.dir).toBe(-1);
  });
});
