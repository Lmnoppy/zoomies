/**
 * Counts diamonds and works out the "ding scale": diamonds grabbed close together play rising
 * notes (like Sonic rings), and a pause starts the scale again. Plain TS, tested (E4).
 */
export class DiamondBag {
  count = 0;
  private streak = 0;
  private lastAt = -Infinity;

  constructor(
    private readonly streakGap: number,
    private readonly scaleLength: number,
  ) {}

  /** Add one diamond at time `now` (seconds). Returns the note step to play, 0..scaleLength-1. */
  collect(now: number): number {
    this.count++;
    this.streak = now - this.lastAt <= this.streakGap ? this.streak + 1 : 0;
    this.lastAt = now;
    return Math.min(this.streak, this.scaleLength - 1);
  }

  /** Lose up to `n` diamonds (a bump, G1). Returns how many actually dropped. */
  drop(n: number): number {
    const lost = Math.max(0, Math.min(n, this.count));
    this.count -= lost;
    this.streak = 0;
    return lost;
  }
}
