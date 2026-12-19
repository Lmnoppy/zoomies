import { describe, expect, it } from 'vitest';
import { clock, parTime, SCORE, tally, timeBonus } from './Score';

describe('Score', () => {
  it('quicker is more points, but slow still scores (never zero, never negative)', () => {
    const par = 60;
    const times = [30, 60, 80, 110, 170, 600, 6000];
    const bonuses = times.map((t) => timeBonus(t, par));
    for (let i = 1; i < bonuses.length; i++) expect(bonuses[i]).toBeLessThanOrEqual(bonuses[i - 1]);
    expect(Math.min(...bonuses)).toBe(SCORE.slowBonus);
    expect(bonuses[0]).toBe(10000);
  });
  it('more diamonds, more points; all of them is a big bonus', () => {
    const a = tally({ diamonds: 10, total: 50, seconds: 100, par: 60, friend: false });
    const b = tally({ diamonds: 20, total: 50, seconds: 100, par: 60, friend: false });
    const all = tally({ diamonds: 50, total: 50, seconds: 100, par: 60, friend: false });
    expect(b.total).toBeGreaterThan(a.total);
    expect(all.perfect).toBe(SCORE.perfect);
    expect(all.total).toBe(50 * 100 + timeBonus(100, 60) + SCORE.perfect);
  });
  it('helping a friend adds a bonus', () => {
    expect(tally({ diamonds: 0, total: 10, seconds: 1, par: 60, friend: true }).friend).toBe(SCORE.friend);
  });
  it('par time grows with the level and its lost things', () => {
    expect(parTime(9000, 320, 5)).toBeGreaterThan(parTime(9000, 320, 0));
    expect(parTime(100, 320, 0)).toBe(10);
  });
  it('shows a friendly clock', () => {
    expect(clock(0)).toBe('0:00');
    expect(clock(65.7)).toBe('1:05');
  });
});
