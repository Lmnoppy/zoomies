import { describe, expect, it } from 'vitest';
import { lessonLines } from './lessons';
import { rescueLines } from './rescue';
import { taleLines } from './tale';
import { talkLines } from './talks';
import { LEVELS } from '../levels';
import { clipKey, pagesFor, spokenText, STORIES, storyText, voiceLines } from './stories';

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
  it('every page has a clip to record; ask pages have a wee lad and a wee lass version', () => {
    const lines = voiceLines();
    const pages = Object.values(STORIES).reduce((n, s) => n + s.pages.length, 0);
    expect(lines.length).toBe(pages + Object.keys(STORIES).length);
    expect(new Set(lines.map((l) => l.key)).size).toBe(lines.length);
    expect(clipKey('L02', 3, 'islay')).toBe('L02-3-lass');
    expect(clipKey('L02', 0, 'islay')).toBe('L02-0');
    expect(lines.find((l) => l.key === 'L02-3-lad')!.text).toContain('wee lad');
    expect(lines.every((l) => !l.text.includes('{name}'))).toBe(true);
  });
  it('every line has its recording in public/voices, and there are no spare ones', () => {
    const files = Object.keys(import.meta.glob('../../public/voices/*.m4a')).map((f) => f.replace(/^.*\/|\.m4a$/g, ''));
    expect(files.sort()).toEqual([...voiceLines(), ...lessonLines(), ...rescueLines(), ...taleLines(), ...talkLines()].map((l) => l.key).sort());
  });
});
