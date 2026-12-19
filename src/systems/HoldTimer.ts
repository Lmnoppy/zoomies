/**
 * "Hold a key for N seconds" as a plain class (E4). Used for hold-Esc-to-quit (G8): taps and mashing
 * never trigger it, only a steady hold. Fires once per hold; the key must be released to fire again.
 */
export class HoldTimer {
  private held = 0;
  private fired = false;

  constructor(private readonly duration: number) {}

  /** 0..1, for drawing the filling ring. */
  get progress(): number {
    return Math.min(1, this.held / this.duration);
  }

  /** Call every frame. Returns true on the single frame the hold completes. */
  update(isDown: boolean, dt: number): boolean {
    if (!isDown) {
      this.held = 0;
      this.fired = false;
      return false;
    }
    if (this.fired) return false;
    this.held += dt;
    if (this.held >= this.duration) {
      this.fired = true;
      return true;
    }
    return false;
  }

  reset(): void {
    this.held = 0;
    this.fired = false;
  }
}
