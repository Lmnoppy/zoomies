import type { HeroId } from '../config/tuning';

/**
 * Grown-up settings, saved on this Mac (localStorage) so they survive closing the browser.
 * Plain TS with the storage passed in, so it's tested with Vitest (E4).
 * Java analogy: a tiny preferences DAO with a validating loader.
 */
export interface SettingsData {
  music: boolean;
  sound: boolean;
  /** What each hero is called (kids can type their own names). */
  names: Record<HeroId, string>;
  /** Best total score so far (bragging rights only). */
  best: number;
  /** Ids of levels finished at least once: their secret tunnels are open. */
  cleared: string[];
}

export const DEFAULT_SETTINGS: SettingsData = {
  music: true,
  sound: true,
  names: { logan: 'Logan', islay: 'Islay' },
  best: 0,
  cleared: [],
};

export const NAME_MAX = 10;
const KEY = 'zoomies.settings.v1';

/** Keep a typed name friendly: letters (any language), spaces and - ' only, at most NAME_MAX long. */
export function cleanName(raw: string, fallback: string): string {
  const kept = [...raw.normalize('NFC')].filter((ch) => /[\p{L} '-]/u.test(ch)).join('').replace(/\s+/g, ' ').trimStart();
  const cut = [...kept].slice(0, NAME_MAX).join('');
  return cut.trim() ? cut : fallback;
}

export function loadSettings(storage: Pick<Storage, 'getItem'> | undefined): SettingsData {
  const d = DEFAULT_SETTINGS;
  try {
    const raw = JSON.parse(storage?.getItem(KEY) ?? 'null') as Partial<SettingsData> | null;
    if (!raw || typeof raw !== 'object') return structuredClone(d);
    return {
      music: typeof raw.music === 'boolean' ? raw.music : d.music,
      sound: typeof raw.sound === 'boolean' ? raw.sound : d.sound,
      names: {
        logan: cleanName(String(raw.names?.logan ?? ''), d.names.logan),
        islay: cleanName(String(raw.names?.islay ?? ''), d.names.islay),
      },
      best: Number.isFinite(raw.best) && (raw.best as number) > 0 ? Math.floor(raw.best as number) : 0,
      cleared: Array.isArray(raw.cleared) ? raw.cleared.filter((id): id is string => typeof id === 'string') : [],
    };
  } catch {
    return structuredClone(d); // broken data: just start fresh, never crash (G8)
  }
}

export function saveSettings(storage: Pick<Storage, 'setItem'> | undefined, s: SettingsData): void {
  try {
    storage?.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: settings just won't stick */
  }
}

/** The one copy the game uses, loaded once from the browser. */
let current: SettingsData | undefined;
export function settings(): SettingsData {
  current ??= loadSettings(typeof localStorage === 'undefined' ? undefined : localStorage);
  return current;
}
export function updateSettings(change: (s: SettingsData) => void): void {
  const s = settings();
  change(s);
  saveSettings(typeof localStorage === 'undefined' ? undefined : localStorage, s);
}
