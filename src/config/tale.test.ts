import { describe, expect, it } from 'vitest';
import { LEVELS, STAGE_SIZE } from '../levels';
import { TALE, TALE_BEFORE_STAGE, TALE_END_LEVEL, taleDue, taleLines } from './tale';

describe('the big story', () => {
  it('has a part before every stage, and the ending after the very last level', () => {
    expect(TALE_BEFORE_STAGE.length).toBe(Math.ceil(LEVELS.length / STAGE_SIZE));
    expect(TALE_END_LEVEL).toBe(LEVELS[LEVELS.length - 1].id);
  });
  it('is short enough for toddlers', () => {
    for (const pages of Object.values(TALE)) {
      expect(pages.length).toBeLessThanOrEqual(7);
      for (const p of pages) expect(p.text.split(' ').length, p.text).toBeLessThanOrEqual(22);
    }
  });
  it('is told once to each player before each stage', () => {
    expect(taleDue(1, [])).toBe('open');
    expect(taleDue(1, ['L01', 'tale-open'])).toBeUndefined();
    expect(taleDue(2, ['tale-open'])).toBe('captain');
    expect(taleDue(9, [])).toBeUndefined();
  });
  it('has one line to record per page, with the names said the way they sound', () => {
    const lines = taleLines();
    expect(new Set(lines.map((l) => l.key)).size).toBe(Object.values(TALE).flat().length);
    expect(lines.find((l) => l.key === 'tale-open-6')!.text).toContain('Logan and Eye-la');
  });
});
