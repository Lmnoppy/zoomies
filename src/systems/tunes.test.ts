import { describe, expect, it } from 'vitest';
import { chordFor, midiToHz, PIPE_STING, TITLE_AIR, tuneLength, ZOOMIES_JIG } from './tunes';

describe('tunes', () => {
  it('fill whole bars, so the loop never stumbles', () => {
    for (const t of [TITLE_AIR, ZOOMIES_JIG]) expect(tuneLength(t) % t.bar).toBe(0);
  });
  it('come home to D at the end of the melody', () => {
    for (const t of [TITLE_AIR, ZOOMIES_JIG, PIPE_STING]) {
      const last = [...t.notes].reverse().find(([m]) => m > 0)!;
      expect(last[0] % 12).toBe(2);
    }
  });
  it('stay in a comfortable, gentle range (no shrill notes)', () => {
    for (const t of [TITLE_AIR, ZOOMIES_JIG, PIPE_STING]) for (const [m] of t.notes) if (m) expect(midiToHz(m)).toBeLessThan(900);
  });
  it('turns midi into the right pitch', () => {
    expect(midiToHz(69)).toBe(440);
  });
});

describe('8-bit harmony', () => {
  it('picks D, G or A major chords that contain the melody note', () => {
    for (const m of [62, 64, 66, 67, 69, 71, 73, 74]) {
      expect(chordFor(m).map((n) => n % 12)).toContain(m % 12);
    }
  });
});
