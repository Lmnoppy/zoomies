import { describe, expect, it } from 'vitest';
import { pickVoice, VOICES } from './voicePick';

const mac = [
  { name: 'Samantha', lang: 'en-US' },
  { name: 'Daniel', lang: 'en-GB' },
  { name: 'Eddy (German (Germany))', lang: 'de-DE' },
  { name: 'Eddy (English (United States))', lang: 'en-US' },
  { name: 'Eddy (English (UK))', lang: 'en-GB' },
  { name: 'Fiona', lang: 'en-GB-u-sd-gbsct' },
];

describe('story voices', () => {
  it('Wisp and Morag get the Scottish voice', () => {
    expect(pickVoice(mac, VOICES.wisp)?.name).toBe('Fiona');
    expect(pickVoice(mac, VOICES.morag)?.name).toBe('Fiona');
  });
  it('prefers the English version of a voice that comes in many languages', () => {
    expect(pickVoice(mac, VOICES.dougie)?.name).toBe('Eddy (English (UK))');
  });
  it('without Fiona, Wisp gets Moira (the nearest accent)', () => {
    expect(pickVoice([...mac.filter((v) => v.name !== 'Fiona'), { name: 'Moira', lang: 'en-IE' }], VOICES.wisp)?.name).toBe('Moira');
  });
  it('falls back to a British, then any English voice, then the default', () => {
    expect(pickVoice([{ name: 'X', lang: 'en_GB' }], VOICES.wisp)?.name).toBe('X');
    expect(pickVoice([{ name: 'Y', lang: 'en-US' }], VOICES.wisp)?.name).toBe('Y');
    expect(pickVoice([{ name: 'Z', lang: 'fr-FR' }], VOICES.wisp)).toBeUndefined();
  });
});
