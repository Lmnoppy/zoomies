import { describe, expect, it } from 'vitest';
import { LEVELS } from '../levels';
import { pagesFor, spokenText, STORIES, storyText } from './stories';

describe('stories', () => {
  it('every level has a short story that ends by asking for help with the player’s name', () => {
    for (const lv of LEVELS) {
      const s = STORIES[lv.id];
      expect(s, lv.id).toBeDefined();
      expect(s.pages.length).toBeGreaterThanOrEqual(3);
      expect(s.pages.length).toBeLessThanOrEqual(5);
      for (const p of s.pages) expect(p.text.split(' ').length, p.text).toBeLessThanOrEqual(16);
      const ask = s.pages[s.pages.length - 1];
      expect(ask.text).toContain('{name}');
      expect(ask.text).toContain('?');
    }
  });
  it('the friend telling the story is the level’s friend', () => {
    for (const lv of LEVELS) expect(STORIES[lv.id].speaker).toBe(lv.quest ?? 'narrator');
  });
  it('fills in the name, and says Scottish names the way they sound', () => {
    const p = { text: 'Logan and Islay help {name}', picture: { kind: 'none' as const } };
    expect(storyText(p, 'Isla')).toBe('Logan and Islay help Isla');
    expect(spokenText(p, 'Isla')).toBe('Logan and Eye-la help Isla');
  });
  it('replays only show the ask', () => {
    expect(pagesFor(STORIES.L02, false).length).toBe(4);
    expect(pagesFor(STORIES.L02, true)).toEqual([STORIES.L02.pages[3]]);
  });
});
