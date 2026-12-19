import { describe, expect, it } from 'vitest';
import { LanternQuest } from './LanternQuest';

const spots = [100, 500, 900].map((x) => ({ x, y: 0 }));

describe('LanternQuest', () => {
  it('counts lanterns once each and is done when all are found', () => {
    const q = new LanternQuest(spots);
    expect(q.collect(1)).toBe(true);
    expect(q.collect(1)).toBe(false);
    expect(q.count).toBe(1);
    expect(q.done).toBe(false);
    q.collect(0);
    q.collect(2);
    expect(q.done).toBe(true);
  });

  it('ignores ids that do not exist', () => {
    const q = new LanternQuest(spots);
    expect(q.collect(7)).toBe(false);
    expect(q.count).toBe(0);
  });

  it('points to the nearest missing lantern, in either direction', () => {
    const q = new LanternQuest(spots);
    expect(q.nearestMissing(450)).toBe(1);
    q.collect(1);
    expect(q.nearestMissing(450)).toBe(0); // 100 is closer than 900
    q.collect(0);
    expect(q.nearestMissing(0)).toBe(2);
    q.collect(2);
    expect(q.nearestMissing(0)).toBe(-1);
  });
});
