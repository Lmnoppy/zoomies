import { describe, expect, it } from 'vitest';
import { HoldTimer } from './HoldTimer';

const DT = 1 / 60;

describe('HoldTimer', () => {
  it('fires once after holding for the full duration', () => {
    const t = new HoldTimer(2);
    let fires = 0;
    for (let i = 0; i < 119; i++) if (t.update(true, DT)) fires++;
    expect(fires).toBe(0);
    expect(t.progress).toBeGreaterThan(0.95);
    for (let i = 0; i < 200; i++) if (t.update(true, DT)) fires++;
    expect(fires).toBe(1);
  });

  it('mashing (tap, release, tap) never fires', () => {
    const t = new HoldTimer(2);
    let fires = 0;
    for (let i = 0; i < 1000; i++) if (t.update(i % 10 < 5, DT)) fires++;
    expect(fires).toBe(0);
  });

  it('releasing empties the ring and allows another hold', () => {
    const t = new HoldTimer(1);
    for (let i = 0; i < 70; i++) t.update(true, DT);
    t.update(false, DT);
    expect(t.progress).toBe(0);
    let fired = false;
    for (let i = 0; i < 70; i++) fired = t.update(true, DT) || fired;
    expect(fired).toBe(true);
  });
});
