/**
 * The storyboard's colours and black-hole layout, copied exactly from the Design canvas
 * (the "Sky" frame). The storyboard is the visual source of truth: see docs/STYLE_GUIDE.md.
 * Change these only when the storyboard changes.
 */
export type SkyLook = {
  /** Sky gradient: top, middle (55% down) and horizon (80% down). */
  top: number; mid: number; hor: number;
  /** Far hills, middle hills, near ground and its bright top edge. */
  far: number; hill: number; near: number; edge: number;
};

/** The four storyboard scenes, colour for colour. */
export const STORYBOARD_SKY: Record<'meadow' | 'castle' | 'caves' | 'volcano', SkyLook> = {
  meadow: { top: 0x0a0830, mid: 0x2b1a66, hor: 0x8a4a9a, far: 0x4b3a8c, hill: 0x2a9d8f, near: 0x4cbf62, edge: 0x8fe388 },
  castle: { top: 0x0a0830, mid: 0x33205e, hor: 0xc0607a, far: 0x5a5f8a, hill: 0x3e7d6a, near: 0x4caf6a, edge: 0x86d98a },
  caves: { top: 0x05041a, mid: 0x151a44, hor: 0x2f4a8a, far: 0x2b2f5e, hill: 0x23466e, near: 0x3b4f8a, edge: 0x7ea0f0 },
  volcano: { top: 0x1a0820, mid: 0x4a1830, hor: 0xc0503a, far: 0x5a2a3a, hill: 0x8a3b2a, near: 0x6b4a3a, edge: 0xc0804a },
};

/** The black hole, as placed in the storyboard's 1280 × 720 frame. */
export const STORYBOARD_HOLE = {
  x: 880, y: 220,
  /** The hole itself (pure black in the storyboard). */
  hole: 112, holeColour: 0x000000,
  /** Thin bright photon ring and the soft, wide lensed ring. */
  photon: 114, photonColour: 0xfff6d8,
  lens: 132, lensWidth: 30, lensColours: [0xfff1c1, 0xff9d3d, 0xffd27a],
  /** The flat disk: half-width and half-height, colours from its edges to its bright middle. */
  diskRx: 380, diskRy: 44, diskColours: [0xff7a2e, 0xff9d3d, 0xffb35c, 0xfff3c8],
  /** Warm glow behind it all. */
  glow: 300, glowColour: 0xffb35c, glowAlpha: 0.35,
} as const;

/** Sky extras from the storyboard: a ringed purple planet, a little cyan moon, and stars. */
export const STORYBOARD_EXTRAS = {
  planet: { x: 160, y: 120, r: 34, colour: 0xc58cff, light: 0xe2c6ff },
  moon: { x: 420, y: 70, r: 12, colour: 0x7ef0ff },
  stars: 90,
  /** Purple flowers with dark green stems along the ground. */
  flower: 0xa05cd6, stem: 0x2c7a3a,
  /** Ground blocks and platforms: purple body under the green edge. */
  platformBody: 0x6b4aa0,
  /** Cave ceiling and crystals. */
  caveCeiling: 0x141436, crystals: [0x7ef0ff, 0xc58cff, 0xff8ac0],
  /** HUD: dark translucent pills with gold highlights. */
  hudPill: 0x0a0828, gold: 0xffd34d,
} as const;
