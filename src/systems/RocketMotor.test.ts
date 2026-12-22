import { describe, expect, it } from 'vitest';
import { ROCKET } from '../config/tuning';
import { RocketMotor, type RocketInput } from './RocketMotor';

const none: RocketInput = { left: false, right: false, up: false, down: false, boostPressed: false };
const run = (m: RocketMotor, input: Partial<RocketInput>, seconds: number, hz = 60) => {
  let out = m.step({ ...none, ...input }, 1 / hz);
  for (let t = 1 / hz; t < seconds; t += 1 / hz) out = m.step({ ...none, ...input, boostPressed: false }, 1 / hz);
  return out;
};

describe('RocketMotor (the space rocket)', () => {
  it('glides up to full speed the way you point, and eases to a stop when you let go', () => {
    const m = new RocketMotor();
    const first = m.step({ ...none, right: true }, 1 / 60);
    expect(first.vx).toBeGreaterThan(0);
    expect(first.vx).toBeLessThan(ROCKET.speed / 2); // no snapping (G7)
    expect(run(m, { right: true, up: true }, 2).vx).toBeCloseTo(ROCKET.speed, 0);
    expect(run(m, { up: true }, 2).vy).toBeCloseTo(-ROCKET.climb, 0);
    const stop = run(m, {}, 2);
    expect(Math.abs(stop.vx) + Math.abs(stop.vy)).toBeLessThan(1);
  });

  it('feels the same at 60 Hz and 120 Hz', () => {
    const a = run(new RocketMotor(), { right: true }, 0.3, 60);
    const b = run(new RocketMotor(), { right: true }, 0.3, 120);
    expect(Math.abs(a.vx - b.vx)).toBeLessThan(8);
  });

  it('Shift zooms forward the way you face, then has a short rest', () => {
    const m = new RocketMotor();
    run(m, { left: true }, 0.2);
    const zoom = m.step({ ...none, boostPressed: true }, 1 / 60);
    expect(zoom.boostStarted).toBe(true);
    expect(zoom.vx).toBe(-ROCKET.boostSpeed);
    const after = run(m, {}, ROCKET.boostTime + 0.05);
    expect(after.boosting).toBe(false);
    expect(m.step({ ...none, boostPressed: true }, 1 / 60).boostStarted).toBe(false); // resting
    run(m, {}, ROCKET.boostCooldown);
    expect(m.step({ ...none, boostPressed: true }, 1 / 60).boostStarted).toBe(true);
  });

  it('a bump pushes it, and the arrows win back control smoothly', () => {
    const m = new RocketMotor();
    m.push(-300, 200);
    const out = run(m, { right: true }, 1.5);
    expect(out.vx).toBeGreaterThan(ROCKET.speed * 0.9);
    expect(Math.abs(out.vy)).toBeLessThan(5);
  });
});
