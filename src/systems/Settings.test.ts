import { describe, expect, it } from 'vitest';
import { cleanName, DEFAULT_SETTINGS, loadSettings, NAME_MAX, saveSettings } from './Settings';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe('Settings', () => {
  it('starts with music and sound on and the heroes’ own names', () => {
    expect(loadSettings(mem())).toEqual(DEFAULT_SETTINGS);
    expect(loadSettings(undefined)).toEqual(DEFAULT_SETTINGS);
  });
  it('saves and loads back', () => {
    const s = mem();
    saveSettings(s, { music: false, sound: true, names: { logan: 'Finn', islay: 'Isla' }, best: 1234, cleared: ['L02'] });
    expect(loadSettings(s)).toEqual({ music: false, sound: true, names: { logan: 'Finn', islay: 'Isla' }, best: 1234, cleared: ['L02'] });
  });
  it('survives broken or odd saved data', () => {
    const s = mem();
    s.setItem('zoomies.settings.v1', '{not json');
    expect(loadSettings(s)).toEqual(DEFAULT_SETTINGS);
    s.setItem('zoomies.settings.v1', JSON.stringify({ music: 'yes', names: { islay: '<b>' }, best: -5 }));
    expect(loadSettings(s)).toEqual({ ...DEFAULT_SETTINGS, names: { logan: 'Logan', islay: 'b' } });
  });
  it('keeps names short and friendly', () => {
    expect(cleanName('Islay-Rose O’Neil 123', 'x').length).toBeLessThanOrEqual(NAME_MAX);
    expect(cleanName('  Eilidh  ', 'x')).toBe('Eilidh ');
    expect(cleanName('!!!', 'Fallback')).toBe('Fallback');
    expect(cleanName('Ò Sean', 'x')).toBe('Ò Sean');
  });
});
