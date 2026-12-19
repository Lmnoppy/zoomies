/**
 * What happens when the hero touches a baddie (M3). Plain functions, tested (E4).
 * Order matters: dashing always wins (super speed!), then landing on its head, then a bump.
 */
export type TouchResult = 'dash' | 'bop' | 'hit' | 'none';

export interface TouchInput {
  dashing: boolean;
  /** Hero's feet y and vertical speed (down is +). */
  heroBottom: number;
  heroVy: number;
  baddieTop: number;
  /** Still in the safe moment after a bump. */
  safe: boolean;
  bopSlack: number;
}

export function resolveTouch(t: TouchInput): TouchResult {
  if (t.dashing) return 'dash';
  if (t.heroVy > 0 && t.heroBottom <= t.baddieTop + t.bopSlack) return 'bop';
  if (t.safe) return 'none';
  return 'hit';
}

/** Is a baddie inside the sword's swipe, in front of the hero? Positions are centres; halves are half sizes. */
export function inSwipe(
  hero: { x: number; y: number; halfW: number; halfH: number; facing: 1 | -1 },
  baddie: { x: number; y: number; halfW: number; halfH: number },
  reach: number,
): boolean {
  if (reach <= 0) return false;
  const ahead = (baddie.x - hero.x) * hero.facing; // distance in front of the hero's centre
  const gap = ahead - hero.halfW - baddie.halfW; // distance between the two near edges
  if (ahead < 0 || gap > reach) return false;
  return Math.abs(baddie.y - hero.y) < hero.halfH + baddie.halfH;
}

/**
 * A baddie walking back and forth between two x positions (like Goombas, but gentler).
 */
export class Patrol {
  dir: 1 | -1 = -1;

  constructor(
    public x: number,
    private readonly minX: number,
    private readonly maxX: number,
    private readonly speed: number,
  ) {}

  step(dt: number): number {
    this.x += this.dir * this.speed * dt;
    if (this.x <= this.minX) {
      this.x = this.minX;
      this.dir = 1;
    } else if (this.x >= this.maxX) {
      this.x = this.maxX;
      this.dir = -1;
    }
    return this.x;
  }
}
