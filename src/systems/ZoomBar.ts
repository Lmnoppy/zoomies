/**
 * The zoom bar (stage 3, card 033), as plain rules (E4). Baddies tire the hero out: each bump or throw that lands
 * takes some zoom. Grabbing diamonds tops it back up. When it's empty nobody loses anything: a friend comes to the rescue
 * (FriendRescue.ts) and fills it up again (G1).
 * Java analogy: a small counter object with a floor, a ceiling and a "you just hit zero" answer.
 */
export class ZoomBar {
  left: number;
  private gems = 0;

  constructor(
    readonly max: number,
    /** This many diamonds give one bolt back. */
    private readonly gemsPerBolt: number,
  ) {
    this.left = max;
  }

  get empty(): boolean {
    return this.left === 0;
  }

  /** Bumped: lose `n` bolts. True when that was the last of them. */
  lose(n: number): boolean {
    if (this.empty) return false;
    this.left = Math.max(0, this.left - n);
    return this.empty;
  }

  /** Grabbed a diamond. True when it gives a bolt back (diamonds only count while there's a bolt to win back). */
  collect(): boolean {
    if (this.empty || this.left === this.max) return false;
    if (++this.gems < this.gemsPerBolt) return false;
    this.gems = 0;
    this.left++;
    return true;
  }

  /** The friend's snack: one bolt more. True once it's full. */
  fillOne(): boolean {
    this.left = Math.min(this.max, this.left + 1);
    if (this.left === this.max) this.gems = 0;
    return this.left === this.max;
  }
}
