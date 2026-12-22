import { describe, expect, it } from 'vitest';
import { parseDevStart } from './devStart';

describe('parseDevStart', () => {
  it('reads a 1-based level and the hero', () => {
    expect(parseDevStart('?level=2&hero=islay', 2)).toEqual({ level: 1, hero: 'islay' });
    expect(parseDevStart('?level=1', 2)).toEqual({ level: 0, hero: 'logan' });
    expect(parseDevStart('?timerloop&level=2&hero=Islay', 2)).toEqual({ level: 1, hero: 'islay' });
  });

  it('ignores missing or out-of-range levels (normal title screen)', () => {
    expect(parseDevStart('', 2)).toBeUndefined();
    expect(parseDevStart('?level=0', 2)).toBeUndefined();
    expect(parseDevStart('?level=3', 2)).toBeUndefined();
    expect(parseDevStart('?level=caves', 2)).toBeUndefined();
  });
});
