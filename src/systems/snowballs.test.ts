import { describe, expect, it } from 'vitest';
import { YETI } from '../config/tuning';
import { aimAtHero, KickGate, lob, shelterAt, throwKind } from './snowballs';

describe('the yeti’s snowballs (card 027)', () => {
  it('a lob starts small far away, goes up, and lands full size on its mark', () => {
    const a = { x: 1000, y: 400 };
    const b = { x: 200, y: 640 };
    expect(lob(a, b, 0, 200, 0.3)).toMatchObject({ x: 1000, y: 400, scale: 0.3 });
    const end = lob(a, b, 1, 200, 0.3);
    expect(end.x).toBeCloseTo(200);
    expect(end.y).toBeCloseTo(640);
    expect(end.scale).toBeCloseTo(1);
    expect(lob(a, b, 0.5, 200, 0.3).y).toBeLessThan(400);
  });

  it('never lands on a hero who stands still (stopping to look is safe, G1)', () => {
    for (const kind of ['hero', 'miss'] as const) {
      const x = aimAtHero(500, 0, YETI.flightTime, YETI.safeGap, kind);
      expect(Math.abs(x - 500)).toBeGreaterThan(YETI.ballRadius + 60);
    }
  });

  it('leads a running hero, both ways, and a miss goes well past them', () => {
    expect(aimAtHero(500, 320, 2, 200, 'hero')).toBe(500 + 640);
    expect(aimAtHero(500, -320, 2, 200, 'hero')).toBe(500 - 640);
    expect(aimAtHero(500, 320, 2, 200, 'miss')).toBe(500 + 840);
  });

  it('takes turns, so only every other ball is for the hero', () => {
    expect([0, 1, 2, 3].map((n) => throwKind(n, true))).toEqual(['friend', 'hero', 'friend', 'hero']);
    expect(throwKind(0, false)).toBe('miss');
  });

  it('knows when you are behind a snow wall', () => {
    const s = [{ left: 100, right: 220, wallX: 200 }];
    expect(shelterAt(150, s)).toBe(s[0]);
    expect(shelterAt(260, s)).toBeUndefined();
  });

  it('kicks on a press when close, on touch, or by itself after a while: never stuck', () => {
    const gate = () => new KickGate(240, 80, 1.5);
    expect(gate().step(500, true, 0.1)).toBe('far');
    expect(gate().step(200, false, 0.1)).toBe('ready');
    expect(gate().step(200, true, 0.1)).toBe('kick');
    expect(gate().step(60, false, 0.1)).toBe('kick');
    expect(gate().step(-300, false, 0.1)).toBe('kick');
    const g = gate();
    let r = 'ready';
    for (let i = 0; i < 16; i++) r = g.step(200, false, 0.1);
    expect(r).toBe('kick');
  });
});
