/**
 * Captain Grumbleguts' "fight" as plain TS (tested, E4). Not really a fight: three bops and he gives up.
 * After each bop he's dizzy for a moment (can't be bopped again, so one landing never counts twice).
 * Java analogy: a small state object with an update(dt) tick and one command, hit().
 */
export type BossHit = 'dizzy' | 'beaten' | 'ignored';

export class BossFight {
  hits = 0;
  dizzy = 0;
  done = false;

  constructor(
    readonly hitsNeeded: number,
    readonly dizzyTime: number,
  ) {}

  update(dt: number): void {
    this.dizzy = Math.max(0, this.dizzy - dt);
  }

  get canBeHit(): boolean {
    return !this.done && this.dizzy <= 0;
  }

  hit(): BossHit {
    if (!this.canBeHit) return 'ignored';
    this.hits++;
    if (this.hits >= this.hitsNeeded) {
      this.done = true;
      return 'beaten';
    }
    this.dizzy = this.dizzyTime;
    return 'dizzy';
  }
}
