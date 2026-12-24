import { describe, expect, it } from 'vitest';
import { MAP, VIEW } from '../config/tuning';
import { STAGE_SIZE } from '../levels';
import { alongRoad, arriveFrom, runTime } from './mapPath';

describe('the road on the level map', () => {
  it('goes through every stop', () => {
    MAP.stops.forEach((s, i) => {
      const p = alongRoad(MAP.stops, i);
      expect(p.x).toBeCloseTo(s.x);
      expect(p.y).toBeCloseTo(s.y);
    });
  });

  it('always heads right, so → is always onwards', () => {
    const road = [MAP.roadIn, ...MAP.stops, MAP.roadOut];
    for (let t = 0.02; t <= road.length - 1; t += 0.02) expect(alongRoad(road, t).x).toBeGreaterThan(alongRoad(road, t - 0.02).x);
  });

  it('has one stop per level, all on screen, and leaves the screen at both ends', () => {
    expect(MAP.stops).toHaveLength(STAGE_SIZE);
    for (const s of MAP.stops) {
      expect(s.x).toBeGreaterThan(60);
      expect(s.x).toBeLessThan(VIEW.width - 60);
    }
    expect(MAP.roadIn.x).toBeLessThan(0);
    expect(MAP.roadOut.x).toBeGreaterThan(VIEW.width);
  });

  it('stays at the ends when asked to go past them', () => {
    expect(alongRoad(MAP.stops, -3)).toEqual(alongRoad(MAP.stops, 0));
    expect(alongRoad(MAP.stops, 99)).toEqual(alongRoad(MAP.stops, STAGE_SIZE - 1));
  });
});

describe('running along it', () => {
  it('takes longer for further, up to a limit, either way', () => {
    expect(runTime(0, 1, 0.5, 1.2)).toBe(0.5);
    expect(runTime(3, 1, 0.5, 1.2)).toBe(1);
    expect(runTime(0, 7, 0.5, 1.2)).toBe(1.2);
  });

  it('runs in from the level next door, or from the edge of the page', () => {
    expect(arriveFrom(2, 3, 0, 8)).toBe(2);
    expect(arriveFrom(7, 8, 8, 8)).toBe(-0.8); // on to stage 2
    expect(arriveFrom(8, 7, 0, 8)).toBe(7.8); // and back again
  });

  it('is already there otherwise', () => {
    expect(arriveFrom(undefined, 5, 0, 8)).toBe(5);
    expect(arriveFrom(15, 0, 0, 8)).toBe(0); // after the very last level
    expect(arriveFrom(10, 10, 8, 8)).toBe(2);
  });
});
