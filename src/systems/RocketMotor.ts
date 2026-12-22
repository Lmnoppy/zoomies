import { ROCKET } from '../config/tuning';

/**
 * The space level's flying rules (card 024), plain TypeScript so Vitest can check them (E4).
 * Java analogy: a small stateful service; LevelScene calls step() once a frame and applies the result.
 *
 * Arrows (or WASD, Space for up) fly the rocket any way you point. Speed eases in and out, so a
 * toddler's quick taps make smooth glides. Shift is a big zoom forward the way you face.
 */
export interface RocketInput {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  boostPressed: boolean;
}

export interface RocketOut {
  vx: number;
  vy: number;
  facing: 1 | -1;
  boosting: boolean;
  boostStarted: boolean;
}

type Tuning = { [K in keyof typeof ROCKET]: number };

export class RocketMotor {
  private vx = 0;
  private vy = 0;
  private facing: 1 | -1 = 1;
  private boostLeft = 0;
  private cooldown = 0;

  constructor(private readonly t: Tuning = ROCKET) {}

  get isBoosting(): boolean {
    return this.boostLeft > 0;
  }

  /** A bump (from an asteroid) sets the speed directly; the easing then brings it back to the arrows. */
  push(vx: number, vy: number): void {
    this.vx = vx;
    this.vy = vy;
    this.boostLeft = 0;
  }

  step(input: RocketInput, dt: number): RocketOut {
    const t = this.t;
    const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (dx !== 0) this.facing = dx > 0 ? 1 : -1;

    let boostStarted = false;
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (input.boostPressed && this.boostLeft <= 0 && this.cooldown <= 0) {
      this.boostLeft = t.boostTime;
      boostStarted = true;
    }

    let targetX = dx * t.speed;
    if (this.boostLeft > 0) {
      targetX = this.facing * t.boostSpeed;
      this.boostLeft -= dt;
      if (this.boostLeft <= 0) this.cooldown = t.boostCooldown;
    }
    const targetY = dy * t.climb;
    // 1 - e^(-ease·dt): the same glide at 60 Hz or 120 Hz.
    const k = 1 - Math.exp(-t.ease * dt);
    this.vx += (targetX - this.vx) * (this.boostLeft > 0 ? 1 : k);
    this.vy += (targetY - this.vy) * k;
    return { vx: this.vx, vy: this.vy, facing: this.facing, boosting: this.boostLeft > 0, boostStarted };
  }
}
