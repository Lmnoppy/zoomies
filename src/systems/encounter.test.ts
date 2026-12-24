import { describe, expect, it } from 'vitest';
import { inSwipe, overlaps, Patrol, resolveTouch, PotStack } from './encounter';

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

describe('overlaps', () => {
  const a = { x: 0, y: 0, halfW: 10, halfH: 20 };
  it('is true only when the boxes share some space both ways', () => {
    expect(overlaps(a, { x: 15, y: 30, halfW: 10, halfH: 20 })).toBe(true);
    expect(overlaps(a, { x: 20, y: 0, halfW: 10, halfH: 20 })).toBe(false); // edge to edge
    expect(overlaps(a, { x: 15, y: 50, halfW: 10, halfH: 20 })).toBe(false);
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

describe('PotStack (stage 2 baddies, card 028)', () => {
  it('with no pots the first bop beats it, as in stage 1', () => {
    const s = new PotStack(0, 0.4, 2);
    expect(s.canBump).toBe(true);
    expect(s.hit()).toBe('beaten');
    expect(s.hit()).toBe('ignored');
    expect(s.canBump).toBe(false);
  });
  it('a pot takes one more bop, and one landing never counts twice', () => {
    const s = new PotStack(1, 0.4, 2);
    expect(s.hit()).toBe('pot');
    expect(s.hit()).toBe('ignored');
    s.update(0.5, false);
    expect(s.dizzy).toBe(true);
    expect(s.hit()).toBe('beaten');
  });
  it('dizzy means harmless, and it never bumps you until you have stepped away', () => {
    const s = new PotStack(1, 0.4, 2);
    s.hit();
    s.update(1, true);
    expect(s.canBump).toBe(false);
    s.update(1.5, true); // no longer dizzy, but you're still standing right there
    expect(s.dizzy).toBe(false);
    expect(s.canBump).toBe(false);
    s.update(0.1, false);
    expect(s.canBump).toBe(true);
  });
});
