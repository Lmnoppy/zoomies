/**
 * Picking a speaking voice for each storyteller (card 021). Plain TS so it's tested (E4).
 * The browser's built-in speech (Web Speech API) uses the Mac's own voices: nothing to download (E1).
 * macOS has "Fiona", a Scottish voice (free to add: System Settings > Accessibility > Spoken Content >
 * System voice > Manage Voices > English (Scotland)). When a voice is missing we fall back down the
 * list: Moira (Irish) is the nearest, and is on most Macs.
 */
export type Speaker = 'narrator' | 'wisp' | 'morag' | 'dougie' | 'ember';

export interface VoiceStyle {
  /** Preferred voice names, best first (matched as the start of the name, case ignored). */
  names: string[];
  /** Language fallbacks, best first (matched as the start of the lang tag). */
  langs: string[];
  pitch: number;
  rate: number;
}

export const VOICES: Record<Speaker, VoiceStyle> = {
  // A warm Scottish storyteller.
  narrator: { names: ['Fiona', 'Kate', 'Serena', 'Moira'], langs: ['en-GB', 'en'], pitch: 1, rate: 0.88 },
  // A shy wee Scottish ghost: Fiona, high and slow and floaty.
  wisp: { names: ['Fiona', 'Moira', 'Kate'], langs: ['en-GB', 'en-IE', 'en'], pitch: 1.6, rate: 0.78 },
  // Big fluffy Morag: Fiona again, but deep and cosy.
  morag: { names: ['Fiona', 'Moira', 'Kate'], langs: ['en-GB', 'en'], pitch: 0.55, rate: 0.85 },
  // Sleepy gentle Dougie the dino: a low, slow man's voice.
  dougie: { names: ['Rocko', 'Eddy', 'Daniel', 'Reed', 'Grandpa', 'Oliver'], langs: ['en-GB', 'en'], pitch: 0.7, rate: 0.8 },
  // Little Ember with a sniffly cold: a bright young voice.
  ember: { names: ['Flo', 'Shelley', 'Sandy', 'Kate', 'Serena', 'Samantha'], langs: ['en-GB', 'en'], pitch: 1.35, rate: 0.92 },
};

export interface VoiceLike {
  name: string;
  lang: string;
}

/** The best voice the Mac has for this storyteller, or undefined to use the browser's default. */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], style: VoiceStyle): V | undefined {
  const lower = (s: string) => s.toLowerCase();
  for (const n of style.names) {
    // Prefer an English one when a name exists in several languages ("Eddy (English (UK))").
    const hits = voices.filter((v) => lower(v.name).startsWith(lower(n)));
    const hit = hits.find((v) => lower(v.lang).startsWith('en-gb')) ?? hits.find((v) => lower(v.lang).startsWith('en')) ?? hits[0];
    if (hit) return hit;
  }
  for (const l of style.langs) {
    const hit = voices.find((v) => lower(v.lang.replace('_', '-')).startsWith(lower(l)));
    if (hit) return hit;
  }
  return undefined;
}
