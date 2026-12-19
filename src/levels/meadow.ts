/**
 * Greybox layout for the M0 test meadow. Plain data so a level can later come from Tiled JSON.
 * x, y are the top-left corner in world pixels. No pits anywhere (G1): the ground runs the full width.
 */
export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const MEADOW_PLATFORMS: PlatformDef[] = [
  { x: 700, y: 520, w: 260, h: 32 },
  { x: 1100, y: 430, w: 260, h: 32 },
  { x: 1500, y: 520, w: 320, h: 32 },
  { x: 2300, y: 560, w: 400, h: 80 },
  { x: 2700, y: 480, w: 400, h: 160 },
  { x: 3400, y: 500, w: 220, h: 32 },
  { x: 3700, y: 420, w: 220, h: 32 },
  { x: 4000, y: 340, w: 300, h: 32 },
  { x: 4900, y: 520, w: 500, h: 32 },
];

export const MEADOW_START = { x: 200, y: 500 };

/** Crystal walls stand on the ground at these x positions (left edge). Logan dashes through, Islay spins over. */
export const MEADOW_CRYSTALS: number[] = [1950, 3250, 4600];
