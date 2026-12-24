import { describe, expect, it } from 'vitest';
import { cleanName, DEFAULT_SETTINGS, loadSettings, NAME_MAX, saveSettings } from './Settings';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe('Settings', () => {
  it('starts with music and sound on', () => {
    expect(loadSettings(mem())).toEqual(DEFAULT_SETTINGS);
    expect(loadSettings(undefined)).toEqual(DEFAULT_SETTINGS);
  });
  it('saves and loads back', () => {
    const s = mem();
    saveSettings(s, { music: false, sound: true, voices: false, lessons: true });
    expect(loadSettings(s)).toEqual({ music: false, sound: true, voices: false, lessons: true });
  });
  it('survives broken or odd saved data', () => {
    const s = mem();
    s.setItem('zoomies.settings.v1', '{not json');
    expect(loadSettings(s)).toEqual(DEFAULT_SETTINGS);
    s.setItem('zoomies.settings.v1', JSON.stringify({ music: 'yes', names: { islay: '<b>' }, best: -5 }));
    expect(loadSettings(s)).toEqual(DEFAULT_SETTINGS);
  });
  it('keeps names short and friendly', () => {
    expect(cleanName('Islay-Rose O’Neil 123', 'x').length).toBeLessThanOrEqual(NAME_MAX);
    expect(cleanName('  Eilidh  ', 'x')).toBe('Eilidh ');
    expect(cleanName('!!!', 'Fallback')).toBe('Fallback');
    expect(cleanName('Ò Sean', 'x')).toBe('Ò Sean');
  });
  it('keeps the vowel signs and accents that belong to a letter', () => {
    expect(cleanName('प्रिया', 'x')).toBe('प्रिया');
  });
});
