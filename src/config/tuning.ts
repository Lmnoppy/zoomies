/**
 * Every number someone might want to tweak lives here (playbook E3).
 * Units: pixels, seconds. Gravity is px/s², speeds px/s.
 */
export const VIEW = {
  width: 1280,
  height: 720,
} as const;

export const WORLD = {
  width: 6000,
  height: 720,
  groundHeight: 80,
  gravity: 1400,
} as const;

/** Hero movement. Forgiving end of every range (playbook 2b, platformer overrides). */
export const HERO = {
  width: 48,
  height: 72,
  runSpeed: 320,
  jumpVelocity: -680,
  /** Falling pulls a bit harder than rising so jumps feel snappy, not floaty (≤1.5×). */
  fallGravityMultiplier: 1.4,
  maxFallSpeed: 900,
  /** Grace after running off a ledge where Space still jumps. */
  coyoteTime: 0.15,
  /** Space pressed this long before landing still counts. */
  jumpBuffer: 0.2,
  /** Stops one press turning into a double jump while the body is still touching the floor. */
  jumpLockTime: 0.1,
  dashSpeed: 900,
  dashDuration: 0.6,
  dashCooldown: 0.25,
} as const;

export const CAMERA = {
  followLerp: 0.12,
  /** How far ahead of the hero the camera looks, so toddlers see what's coming. */
  lookAhead: 180,
  dashZoom: 0.9,
  dashZoomTime: 0.25,
} as const;

export const FX = {
  /** Seconds between dash after-images. */
  trailInterval: 0.035,
  trailPoolSize: 16,
  trailFadeTime: 0.3,
  swapPopScale: 1.25,
} as const;

export type HeroId = 'logan' | 'islay';

export const HEROES: Record<HeroId, { name: string; body: number; trim: number; trail: number }> = {
  logan: { name: 'Logan', body: 0x2f6fde, trim: 0x2a9d8f, trail: 0x6ec6ff },
  islay: { name: 'Islay', body: 0xe0559b, trim: 0x8e44ad, trail: 0xffd166 },
};

export const AUDIO = {
  musicVolume: 0.5,
  sfxVolume: 0.7,
} as const;
