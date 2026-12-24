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

/** A box by its centre and half sizes. */
export interface Box {
  x: number;
  y: number;
  halfW: number;
  halfH: number;
}

/** Are two boxes touching (overlapping, not just edge to edge)? */
export function overlaps(a: Box, b: Box): boolean {
  return Math.abs(a.x - b.x) < a.halfW + b.halfW && Math.abs(a.y - b.y) < a.halfH + b.halfH;
}

/** Is a baddie inside the sword's swipe, in front of the hero? Positions are centres; halves are half sizes. */
export function inSwipe(
  hero: Box & { facing: 1 | -1 },
  baddie: Box,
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

  /** The wolf's pounce (stage 3): a quick spring the way it's facing, still never past the ends of its patch. */
  pounce(dt: number, speed: number): number {
    this.x = Math.min(this.maxX, Math.max(this.minX, this.x + this.dir * speed * dt));
    return this.x;
  }
}

/**
 * How many bops a baddie takes (card 028). In stage 2 baddies wear cooking pots: each bop knocks one off and
 * leaves them dizzy (harmless) for a moment, and the bop after the last pot beats them. With no pots the first bop wins.
 * Java analogy: a small state object with an update(dt) tick and one command, hit().
 */
export class PotStack {
  private guard = 0;
  private dizzyLeft = 0;
  /** The hero was right here when a pot came off: no bump until they've moved apart (fair play, G1). */
  private mustPart = false;
  private done = false;

  constructor(
    public pots: number,
    private readonly guardTime: number,
    private readonly dizzyTime: number,
  ) {}

  /** `touching`: the hero is overlapping this baddie right now. */
  update(dt: number, touching: boolean): void {
    this.guard = Math.max(0, this.guard - dt);
    this.dizzyLeft = Math.max(0, this.dizzyLeft - dt);
    if (!touching) this.mustPart = false;
  }

  get dizzy(): boolean {
    return this.dizzyLeft > 0;
  }

  get canBeHit(): boolean {
    return !this.done && this.guard <= 0;
  }

  get canBump(): boolean {
    return !this.done && !this.dizzy && !this.mustPart;
  }

  hit(): 'pot' | 'beaten' | 'ignored' {
    if (!this.canBeHit) return 'ignored';
    if (this.pots === 0) {
      this.done = true;
      return 'beaten';
    }
    this.pots--;
    this.guard = this.guardTime;
    this.dizzyLeft = this.dizzyTime;
    this.mustPart = true;
    return 'pot';
  }
}
