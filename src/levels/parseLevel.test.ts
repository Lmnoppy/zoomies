import { describe, expect, it } from 'vitest';
import { DIAMONDS, HERO, LEVEL, WORLD } from '../config/tuning';
import { L01 } from './L01-meadow';
import { joinSections, parseLevel } from './parseLevel';

describe('parseLevel', () => {
  const map = [
    '      ', //
    ' * =  ',
    'S C ^F',
    '######',
    '######',
  ];

  it('reads every kind of tile in pixels', () => {
    const lv = parseLevel(map, 10);
    expect(lv).toMatchObject({ width: 60, height: 50, start: { x: 5, y: 30 }, finish: { x: 55, y: 30 } });
    expect(lv.diamonds).toEqual([{ x: 15, y: 15 }]);
    expect(lv.crystals).toEqual([{ x: 25, y: 30 }]);
    expect(lv.bouncePads).toEqual([{ x: 45, y: 30 }]);
    expect(lv.oneWays).toEqual([{ x: 30, y: 10, w: 10, h: 10 }]);
  });

  it('merges solid tiles into one big rectangle (no seams to snag on)', () => {
    expect(parseLevel(map, 10).solids).toEqual([{ x: 0, y: 30, w: 60, h: 20 }]);
  });

  it('keeps differently shaped blocks separate and finds every tile', () => {
    const lv = parseLevel(['S##  F', '###   ', '######'], 10);
    const area = lv.solids.reduce((sum, r) => sum + (r.w / 10) * (r.h / 10), 0);
    expect(area).toBe(2 + 3 + 6);
    expect(lv.solids).toContainEqual({ x: 0, y: 20, w: 60, h: 10 });
  });

  it('complains about missing start or finish and ragged rows', () => {
    expect(() => parseLevel(['   ', '###'], 10)).toThrow(/start/);
    expect(() => parseLevel(['S  ', '###'], 10)).toThrow(/finish/);
    expect(() => parseLevel(['SF', '###'], 10)).toThrow(/wide/);
  });

  it('joins sections side by side, padding the top', () => {
    expect(joinSections([['ab'], ['cd', 'ef']], 2)).toEqual(['  cd', 'abef']);
  });
});

describe('L01 Black Hole Meadow (Toddler Rules checked on the real map)', () => {
  it('has ground under every column: no pits anywhere (G1)', () => {
    for (const row of L01.map.slice(-2)) expect(row).toMatch(/^#+$/);
  });

  it('has plenty of diamonds (at least 100, enough for a treat) and the start before the finish', () => {
    expect(L01.data.diamonds.length).toBeGreaterThanOrEqual(100);
    expect(L01.data.start.x).toBeLessThan(L01.data.finish.x);
  });

  it('every crystal wall and bounce pad stands on solid ground', () => {
    for (const c of [...L01.data.crystals, ...L01.data.bouncePads]) {
      const onGround = L01.data.solids.some((s) => s.y === c.y && c.x >= s.x && c.x <= s.x + s.w);
      expect(onGround).toBe(true);
    }
  });

  it('no diamond is buried inside a solid block', () => {
    for (const d of L01.data.diamonds) {
      const buried = L01.data.solids.some((s) => d.x > s.x && d.x < s.x + s.w && d.y > s.y && d.y < s.y + s.h);
      expect(buried).toBe(false);
    }
  });

  it('every diamond can be reached by BOTH heroes: a plain jump (no Star Spin) or a bounce pad', () => {
    const jump = HERO.jumpVelocity ** 2 / (2 * WORLD.gravity);
    const bounce = LEVEL.bounceVelocity ** 2 / (2 * WORLD.gravity);
    const t = L01.data.tile;
    const surfaces = [...L01.data.solids, ...L01.data.oneWays];
    const unreachable = L01.data.diamonds.filter((d) => {
      const gemBottom = d.y + DIAMONDS.size / 2;
      return !surfaces.some((s) => {
        // Standing on this surface within a couple of tiles of the diamond, can the hero's head reach it?
        if (d.x < s.x - 2 * t || d.x > s.x + s.w + 2 * t || s.y < d.y) return false;
        const nearPad = L01.data.bouncePads.some((p) => p.y === s.y && Math.abs(p.x - d.x) <= 8 * t);
        const headAtPeak = s.y - HERO.height - (nearPad ? bounce : jump);
        return headAtPeak <= gemBottom;
      });
    });
    expect(unreachable).toEqual([]);
  });
});
