/**
 * The yeti's snowball rules as plain TS (card 027; tested, E4). No Phaser: YetiRunner draws what these decide.
 * Java analogy: small pure static helpers plus two tiny state objects with a step(dt).
 */
export interface Pt {
  x: number;
  y: number;
}

/** A snow wall with a friend behind it: standing between `left` and `right` is always safe. */
export interface Shelter {
  left: number;
  right: number;
  /** The wall itself (balls burst on it). */
  wallX: number;
}

/** Where a lobbed snowball is at `t` (0..1): a high arc that also grows, as if flying out of the distance. */
export function lob(from: Pt, to: Pt, t: number, arc: number, startScale: number): Pt & { scale: number } {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t - Math.sin(Math.PI * t) * arc,
    scale: startScale + (1 - startScale) * t,
  };
}

export function shelterAt(x: number, shelters: readonly Shelter[]): Shelter | undefined {
  return shelters.find((s) => x >= s.left && x <= s.right);
}

export type ThrowKind = 'friend' | 'hero' | 'miss';

/**
 * Who the yeti throws at. He takes turns: a hiding friend's wall, then the hero, so only every other ball
 * needs dodging. With no friend near, that turn is a silly miss, well ahead of the hero.
 */
export function throwKind(turn: number, friendNear: boolean): ThrowKind {
  if (turn % 2 === 1) return 'hero';
  return friendNear ? 'friend' : 'miss';
}

/**
 * Where a ball meant for the hero lands. It leads a running hero, so they need to stop, turn or zoom.
 * A hero standing still is never the target: it lands `safeGap` ahead, so stopping to look is always safe (G1).
 */
export function aimAtHero(heroX: number, vx: number, flightTime: number, safeGap: number, kind: ThrowKind): number {
  const dir = vx < 0 ? -1 : 1;
  const reach = Math.abs(vx) * flightTime;
  if (reach < safeGap) return heroX + dir * safeGap;
  return heroX + dir * (kind === 'miss' ? reach + safeGap : reach);
}

/**
 * Close enough for the ninja kick? Any jump or zoom does it. If the player presses nothing it happens by
 * itself after `waitFor` seconds, or at once when they are right next to him, so nobody can get stuck (G2, G4).
 */
export class KickGate {
  private near = 0;

  constructor(
    private readonly distance: number,
    private readonly touch: number,
    private readonly waitFor: number,
  ) {}

  /** `gap` = how far in front of the yeti the hero is (negative = past him). */
  step(gap: number, pressed: boolean, dt: number): 'far' | 'ready' | 'kick' {
    if (gap > this.distance) {
      this.near = 0;
      return 'far';
    }
    this.near += dt;
    return pressed || gap <= this.touch || this.near >= this.waitFor ? 'kick' : 'ready';
  }
}
