import type { PowerKind } from '../config/tuning';

export interface PowerTuning {
  swordReach: readonly number[];
  magicTime: number;
  magicReach: number;
  magnetTime: number;
}

/**
 * The hero's power-ups (M4), as plain rules (E4). Java analogy: a small value-holding service the
 * scene asks questions ("can I swipe?", "did the shield save me?") instead of keeping flags itself.
 */
export class Powers {
  shield = false;
  /** 0 = no sword, 1 wooden, 2 iron, 3 crystal. Kept for the whole game (passed between levels). */
  swordTier: number;
  magicLeft = 0;
  magnetLeft = 0;
  /** Water and fire bubbles last the whole level (card 020; kinder than losing one mid-swim). */
  water = false;
  fire = false;

  constructor(
    private readonly t: PowerTuning,
    swordTier = 0,
  ) {
    this.swordTier = swordTier;
  }

  get magic(): boolean {
    return this.magicLeft > 0;
  }

  get magnet(): boolean {
    return this.magnetLeft > 0;
  }

  get maxTier(): number {
    return this.t.swordReach.length - 1;
  }

  /** Picked something up. A sword is always the next one up (wooden → iron → crystal). */
  pick(kind: PowerKind): void {
    if (kind === 'shield') this.shield = true;
    else if (kind === 'sword') this.swordTier = Math.min(this.swordTier + 1, this.maxTier);
    else if (kind === 'magic') this.magicLeft = this.t.magicTime;
    else if (kind === 'water') this.water = true;
    else if (kind === 'fire') this.fire = true;
    else this.magnetLeft = this.t.magnetTime;
  }

  update(dt: number): void {
    this.magicLeft = Math.max(0, this.magicLeft - dt);
    this.magnetLeft = Math.max(0, this.magnetLeft - dt);
  }

  /** How far in front of the hero a swipe reaches; 0 = no sword yet. The magic sword reaches furthest. */
  get reach(): number {
    return this.magic ? this.t.magicReach : this.t.swordReach[this.swordTier];
  }

  /** A baddie bumped the hero. The shield takes it (and pops); otherwise the hero is "hurt" (G1: a hop and dropped diamonds). */
  takeHit(): 'shield' | 'hurt' {
    if (this.shield) {
      this.shield = false;
      return 'shield';
    }
    return 'hurt';
  }
}
