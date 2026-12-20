import { describe, expect, it } from 'vitest';
import { POWERS } from '../config/tuning';
import { Powers } from './Powers';

describe('Powers', () => {
  it('starts with no sword unless one is carried over from the last level', () => {
    expect(new Powers(POWERS).swordTier).toBe(0);
    expect(new Powers(POWERS, 2).swordTier).toBe(2);
  });

  it('each sword pickup is the next one up, stopping at crystal', () => {
    const p = new Powers(POWERS);
    p.pick('sword');
    expect(p.swordTier).toBe(1);
    expect(p.reach).toBe(POWERS.swordReach[1]);
    p.pick('sword');
    p.pick('sword');
    p.pick('sword');
    expect(p.swordTier).toBe(3);
  });

  it('the shield takes one bump and pops', () => {
    const p = new Powers(POWERS);
    expect(p.takeHit()).toBe('hurt');
    p.pick('shield');
    expect(p.takeHit()).toBe('shield');
    expect(p.shield).toBe(false);
    expect(p.takeHit()).toBe('hurt');
  });

  it('magic sword reaches furthest and wears off after its time', () => {
    const p = new Powers(POWERS, 1);
    p.pick('magic');
    expect(p.magic).toBe(true);
    expect(p.reach).toBe(POWERS.magicReach);
    p.update(POWERS.magicTime - 0.1);
    expect(p.magic).toBe(true);
    p.update(0.2);
    expect(p.magic).toBe(false);
    expect(p.reach).toBe(POWERS.swordReach[1]);
  });

  it('magnet wears off after its time', () => {
    const p = new Powers(POWERS);
    p.pick('magnet');
    p.update(POWERS.magnetTime + 0.01);
    expect(p.magnet).toBe(false);
  });

  it('water and fire bubbles stay for the level, even after a bump', () => {
    const p = new Powers(POWERS);
    p.pick('water');
    p.pick('fire');
    expect(p.takeHit()).toBe('hurt');
    p.update(100);
    expect(p.water && p.fire).toBe(true);
  });
});
