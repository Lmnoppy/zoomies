/**
 * Our own little tunes, written for Zoomies in a gentle Scottish style (D major, pentatonic-ish,
 * dotted rhythms). Original melodies, so nothing to credit (A1).
 * Each note is [midi, length in steps]; midi 0 is a rest. Java analogy: plain data records.
 */
export type Note = readonly [midi: number, steps: number];
export interface Tune {
  /** Seconds per step. */
  step: number;
  /** Steps per bar, for the soft bass pulse. */
  bar: number;
  notes: readonly Note[];
  /** Root of the drone underneath (midi), or 0 for none. */
  drone: number;
}

/** Title: a slow, calm air in 3/4 (a step is a crotchet). */
export const TITLE_AIR: Tune = {
  step: 0.62,
  bar: 3,
  drone: 50,
  notes: [
    [62, 1], [66, 0.5], [69, 0.5], [71, 1.5], [69, 0.5], [66, 2],
    [64, 1], [66, 0.5], [64, 0.5], [62, 2], [0, 2],
    [62, 1], [66, 0.5], [69, 0.5], [74, 1.5], [73, 0.5], [71, 2],
    [69, 1], [71, 0.5], [66, 0.5], [69, 2], [0, 2],
    [74, 1], [73, 0.5], [71, 0.5], [69, 1.5], [66, 0.5], [69, 2],
    [71, 1], [69, 0.5], [66, 0.5], [64, 2], [0, 2],
    [62, 1], [66, 0.5], [69, 0.5], [71, 1], [69, 1], [66, 0.5], [64, 1.5],
    [62, 3], [0, 3],
  ],
};

/** Levels: a bouncy (but not hectic) jig in 6/8 (a step is a quaver). */
export const ZOOMIES_JIG: Tune = {
  step: 0.21,
  bar: 6,
  drone: 50,
  notes: [
    // A part
    [62, 1], [66, 1], [69, 1], [69, 1], [66, 1], [69, 1],
    [71, 1], [69, 1], [66, 1], [69, 2], [66, 1],
    [64, 1], [66, 1], [67, 1], [66, 1], [64, 1], [62, 1],
    [64, 3], [64, 2], [66, 1],
    [62, 1], [66, 1], [69, 1], [69, 1], [66, 1], [69, 1],
    [74, 1], [73, 1], [71, 1], [69, 2], [66, 1],
    [67, 1], [66, 1], [64, 1], [66, 1], [64, 1], [61, 1],
    [62, 3], [0, 3],
    // B part
    [74, 2], [74, 1], [73, 1], [71, 1], [69, 1],
    [71, 2], [71, 1], [69, 1], [66, 1], [64, 1],
    [66, 1], [69, 1], [66, 1], [64, 1], [62, 1], [64, 1],
    [66, 3], [69, 3],
    [74, 2], [74, 1], [73, 1], [71, 1], [69, 1],
    [71, 1], [73, 1], [74, 1], [69, 2], [66, 1],
    [67, 1], [66, 1], [64, 1], [66, 1], [64, 1], [61, 1],
    [62, 3], [0, 3],
  ],
};

/** End of a level: a short bagpipe flourish (chanter range, A4 to A5). */
export const PIPE_STING: Tune = {
  step: 0.18,
  bar: 4,
  drone: 45,
  notes: [[69, 1], [74, 1], [78, 1], [76, 0.5], [74, 0.5], [78, 2], [81, 1], [78, 1], [74, 4]],
};

export function tuneLength(t: Tune): number {
  return t.notes.reduce((s, [, n]) => s + n, 0);
}

export function midiToHz(m: number): number {
  return 440 * 2 ** ((m - 69) / 12);
}

/** A simple chord (three midi notes, around middle C) to go with a melody note in D major. */
export function chordFor(midi: number): [number, number, number] {
  switch (midi % 12) {
    case 4: case 1: return [57, 61, 64]; // E or C# → A major
    case 7: case 11: return [55, 59, 62]; // G or B → G major
    default: return [50, 54, 57]; // D, F#, A → D major
  }
}
