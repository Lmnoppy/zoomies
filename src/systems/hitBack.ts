/**
 * How stage 3 baddies hit back (card 033), as plain TS (tested, E4). No Phaser: BaddieRunner and Throws draw what this decides.
 * Always the same three beats, so it can be learned: "!" (the baddie stops and winds up), the move, then a rest.
 * Java analogy: a tiny state machine with a step(dt) that returns an event when something starts.
 */
export interface HitBackTimes {
  /** Seconds the "!" shows before anything happens. */
  windUp: number;
  /** Seconds the move itself takes (a pounce); throws are over at once. */
  strike: number;
  /** Seconds before it can try again. */
  rest: number;
}

export type HitBackEvent = 'windup' | 'strike' | undefined;

export class HitBack {
  phase: 'rest' | 'windup' | 'strike' = 'rest';
  private left: number;

  constructor(
    private readonly t: HitBackTimes,
    /** The first one waits this long after the hero comes near. */
    firstWait: number,
  ) {
    this.left = firstWait;
  }

  /** `near`: the hero is close enough to go for. `dizzy`: just bopped, so whatever it was planning is off. */
  step(dt: number, near: boolean, dizzy: boolean): HitBackEvent {
    if (dizzy) {
      this.phase = 'rest';
      this.left = Math.max(this.left, this.t.rest / 2);
      return undefined;
    }
    // The wait only counts down while the hero is near, so nobody is ever ambushed on arrival.
    if (this.phase === 'rest' && !near) return undefined;
    this.left -= dt;
    if (this.left > 0) return undefined;
    if (this.phase === 'rest') return this.go('windup', this.t.windUp);
    if (this.phase === 'windup') return this.go('strike', this.t.strike);
    this.go('rest', this.t.rest);
    return undefined;
  }

  private go(phase: 'rest' | 'windup' | 'strike', seconds: number): HitBackEvent {
    this.phase = phase;
    this.left = seconds;
    return phase === 'rest' ? undefined : phase;
  }
}

/** Is the hero close enough (sideways and up/down) for this baddie to go for? */
export function inRange(dx: number, dy: number, range: number, height: number): boolean {
  return Math.abs(dx) <= range && Math.abs(dy) <= height;
}

/** Which friend comes to the rescue: they take turns, and the friend whose level it is stays at home (they're waiting there). */
export function pickRescuer<T>(friends: readonly T[], turn: number, busy: T | undefined): T {
  const free = friends.filter((f) => f !== busy);
  return free[turn % free.length];
}
