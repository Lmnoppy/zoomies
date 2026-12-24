import { describe, expect, it } from 'vitest';
import { LEVELS } from '../levels';
import { CUDDLE, TALKS, talkLines } from './talks';

describe('big baddie cutscenes', () => {
  it('each big baddie really is in the level where they talk', () => {
    for (const [id, talk] of Object.entries(TALKS)) {
      const lv = LEVELS.find((l) => l.id === id);
      expect(lv, id).toBeDefined();
      const { boss, yeti, baddies } = lv!.data;
      const there = { captain: !!boss, yeti: !!yeti, bruno: baddies.some((b) => b.kind === 'orc') };
      expect(there[talk.who], id).toBe(true);
    }
  });
  it('every one of them talks once in every stage', () => {
    for (const stage of [1, 2, 3]) {
      const who = LEVELS.filter((l) => l.stage === stage && TALKS[l.id]).map((l) => TALKS[l.id].who);
      expect(who.sort()).toEqual(['bruno', 'captain', 'yeti']);
    }
  });
  it('lines are brief, and each has its own clip', () => {
    for (const t of [...Object.values(TALKS), CUDDLE]) {
      expect(t.text.split(' ').length, t.text).toBeLessThanOrEqual(16);
      expect(t.gagAt).toBeGreaterThanOrEqual(0);
      expect(t.gagAt).toBeLessThanOrEqual(1);
    }
    expect(new Set(talkLines().map((l) => l.key)).size).toBe(talkLines().length);
  });
});
