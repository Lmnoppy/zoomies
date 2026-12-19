/**
 * Sonic-style end-of-level scoring (plain TS, tested). Points only ever go UP: the timer counts up and
 * gives a bonus for being quick, but there's no countdown and a slow run still scores (G1, G6).
 */
export const SCORE = {
  perDiamond: 100,
  /** Every diamond in the level found. */
  perfect: 5000,
  /** Helping the level's friend home. */
  friend: 2000,
  /** Par time = run the level end to end at full speed × this, plus a little per lost thing. */
  parFactor: 2.2,
  perItem: 6,
  /** Time bonus tiers, as multiples of par: [limit, points]. Anything slower still gets the last one. */
  timeTiers: [
    [1, 10000],
    [1.5, 5000],
    [2, 3000],
    [3, 1000],
  ] as const,
  slowBonus: 500,
} as const;

export function parTime(distancePx: number, runSpeed: number, items: number): number {
  return Math.max(10, Math.round((distancePx / runSpeed) * SCORE.parFactor + items * SCORE.perItem));
}

export function timeBonus(seconds: number, par: number): number {
  for (const [limit, points] of SCORE.timeTiers) if (seconds <= par * limit) return points;
  return SCORE.slowBonus;
}

export interface Tally {
  diamonds: number;
  time: number;
  friend: number;
  perfect: number;
  total: number;
}

export function tally(o: { diamonds: number; total: number; seconds: number; par: number; friend: boolean }): Tally {
  const t = {
    diamonds: o.diamonds * SCORE.perDiamond,
    time: timeBonus(o.seconds, o.par),
    friend: o.friend ? SCORE.friend : 0,
    perfect: o.total > 0 && o.diamonds >= o.total ? SCORE.perfect : 0,
  };
  return { ...t, total: t.diamonds + t.time + t.friend + t.perfect };
}

/** "1:05" for the HUD clock. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
