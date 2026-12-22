/**
 * Grown-up settings for the whole Mac (each kid's own progress is in Players.ts), saved on this Mac (localStorage) so they survive closing the browser.
 * Plain TS with the storage passed in, so it's tested with Vitest (E4).
 * Java analogy: a tiny preferences DAO with a validating loader.
 */
export interface SettingsData {
  music: boolean;
  sound: boolean;
  /** The friends read their stories aloud (card 021). */
  voices: boolean;
  /** The key lessons in level 1 every go, not just until a player has done them once (card 026). */
  lessons: boolean;
}

export const DEFAULT_SETTINGS: SettingsData = {
  music: true,
  sound: true,
  voices: true,
  lessons: false,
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
      voices: typeof raw.voices === 'boolean' ? raw.voices : d.voices,
      lessons: typeof raw.lessons === 'boolean' ? raw.lessons : d.lessons,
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
