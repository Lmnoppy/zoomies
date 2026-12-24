import { describe, expect, it } from 'vitest';
import { parseDevStart } from './devStart';

describe('parseDevStart', () => {
  it('reads a 1-based level and the hero', () => {
    expect(parseDevStart('?level=2&hero=islay', 2)).toEqual({ level: 1, hero: 'islay' });
    expect(parseDevStart('?level=1', 2)).toEqual({ level: 0, hero: 'logan' });
    expect(parseDevStart('?timerloop&level=2&hero=Islay', 2)).toEqual({ level: 1, hero: 'islay' });
  });

  it('reads the stage', () => {
    expect(parseDevStart('?stage=2&level=3', 16, 8)).toEqual({ level: 10, hero: 'logan' });
    expect(parseDevStart('?stage=1&level=3', 16, 8)).toEqual({ level: 2, hero: 'logan' });
    expect(parseDevStart('?stage=3&level=1', 24, 8)).toEqual({ level: 16, hero: 'logan' });
    expect(parseDevStart('?stage=3&level=1', 16, 8)).toBeUndefined();
    expect(parseDevStart('?stage=x&level=1', 16, 8)).toBeUndefined();
  });

  it('ignores missing or out-of-range levels (normal title screen)', () => {
    expect(parseDevStart('', 2)).toBeUndefined();
    expect(parseDevStart('?level=0', 2)).toBeUndefined();
    expect(parseDevStart('?level=3', 2)).toBeUndefined();
    expect(parseDevStart('?level=caves', 2)).toBeUndefined();
  });
});
