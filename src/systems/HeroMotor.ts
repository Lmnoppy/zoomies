/**
 * The hero's movement rules as a plain class with no Phaser import (playbook E4).
 *
 * Java analogy: think of it as a small state machine service. The scene calls `step()` once
 * per frame with what the keys say and what physics reports, and gets back the velocity to
 * apply. Because it doesn't touch Phaser, Vitest can test it like a JUnit test.
 */
export type HeroState = 'idle' | 'run' | 'jump' | 'fall' | 'dash';

export interface MotorTuning {
  runSpeed: number;
  jumpVelocity: number;
  fallGravityMultiplier: number;
  coyoteTime: number;
  jumpBuffer: number;
  jumpLockTime: number;
  dashSpeed: number;
  dashDuration: number;
  dashCooldown: number;
  /** Air time needed before touching down counts as a landing (ignores tiny bumps). */
  minAirTimeForLanding: number;
}

/** The per-hero special part of movement; swapping hero swaps this. */
export interface MotorSpecial {
  airJumps: number;
  airJumpVelocity: number;
  /** 0 = no float. */
  floatFallSpeed: number;
}

export interface MotorInput {
  left: boolean;
  right: boolean;
  /** True only on the frame the jump key went down. */
  jumpPressed: boolean;
  /** True while the jump key is held (for floating). */
  jumpHeld: boolean;
  /** True only on the frame the dash key went down. */
  dashPressed: boolean;
}

export interface MotorSense {
  onFloor: boolean;
  /** Current vertical velocity; positive is falling (screen y grows downwards). */
  vy: number;
  /** World gravity, so the motor can ask for extra pull while falling. */
  gravity: number;
}

export interface MotorOutput {
  vx: number;
  /** Set vy to this when defined (a jump fired this frame). */
  jumpVy?: number;
  /** Extra gravity to add on top of world gravity this frame. */
  extraGravity: number;
  state: HeroState;
  facing: 1 | -1;
  dashing: boolean;
  /** True on the frame a dash starts, for effects. */
  dashStarted: boolean;
  /** True on the frame a jump fires, for effects. */
  jumped: boolean;
  /** True on the frame the hero touches down after being in the air a little while, for effects. */
  landed: boolean;
  /** True on the frame an air jump (Star Spin) fires. */
  airJumped: boolean;
  /** Floating gently down (Islay, Space held). */
  floating: boolean;
  /** Clamp vertical speed to this (px/s, downwards) this frame. */
  maxFallSpeed: number;
}

export class HeroMotor {
  private coyote = 0;
  private buffer = 0;
  private jumpLock = 0;
  private dashTime = 0;
  private dashCooldown = 0;
  private facing: 1 | -1 = 1;
  private airTime = 0;
  private airJumpsLeft = 0;
  private special: MotorSpecial = { airJumps: 0, airJumpVelocity: 0, floatFallSpeed: 0 };

  constructor(
    private readonly t: MotorTuning & { maxFallSpeed: number },
    special?: MotorSpecial,
  ) {
    if (special) this.setSpecial(special);
  }

  /** Swap specials (hero swap). Keeps air jumps already used so swapping can't give endless spins. */
  setSpecial(special: MotorSpecial): void {
    this.special = special;
    this.airJumpsLeft = Math.min(this.airJumpsLeft, special.airJumps);
  }

  get isDashing(): boolean {
    return this.dashTime > 0;
  }

  /** dt is in seconds (Phaser gives milliseconds: divide by 1000). */
  step(input: MotorInput, sense: MotorSense, dt: number): MotorOutput {
    // Timers count down with real time, so behaviour is the same at 30, 60 or 120 fps (E5).
    this.buffer = Math.max(0, this.buffer - dt);
    this.jumpLock = Math.max(0, this.jumpLock - dt);
    this.dashTime = Math.max(0, this.dashTime - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    if (sense.onFloor && this.jumpLock === 0) {
      this.coyote = this.t.coyoteTime;
      this.airJumpsLeft = this.special.airJumps;
    } else this.coyote = Math.max(0, this.coyote - dt);

    if (input.jumpPressed) this.buffer = this.t.jumpBuffer;

    // Both directions held cancels out, which is harmless (G8).
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir !== 0) this.facing = dir > 0 ? 1 : -1;

    let dashStarted = false;
    if (input.dashPressed && this.dashTime === 0 && this.dashCooldown === 0) {
      this.dashTime = this.t.dashDuration;
      this.dashCooldown = this.t.dashDuration + this.t.dashCooldown;
      dashStarted = true;
    }

    let jumpVy: number | undefined;
    let jumped = false;
    if (this.buffer > 0 && this.coyote > 0) {
      jumpVy = this.t.jumpVelocity;
      jumped = true;
      this.buffer = 0;
      this.coyote = 0;
      this.jumpLock = this.t.jumpLockTime;
    }

    let airJumped = false;
    if (!jumped && input.jumpPressed && !sense.onFloor && this.coyote === 0 && this.airJumpsLeft > 0) {
      jumpVy = this.special.airJumpVelocity;
      airJumped = true;
      this.airJumpsLeft--;
      this.buffer = 0;
    }

    let landed = false;
    if (sense.onFloor && !jumped) {
      landed = this.airTime >= this.t.minAirTimeForLanding;
      this.airTime = 0;
    } else {
      this.airTime += dt;
    }

    const dashing = this.dashTime > 0;
    const vx = dashing ? this.facing * this.t.dashSpeed : dir * this.t.runSpeed;

    const airborne = !sense.onFloor || jumped;
    const vy = jumpVy ?? sense.vy;
    const floating = airborne && vy > 0 && input.jumpHeld && this.special.floatFallSpeed > 0;
    const extraGravity = airborne && vy > 0 && !floating ? sense.gravity * (this.t.fallGravityMultiplier - 1) : 0;
    const maxFallSpeed = floating ? this.special.floatFallSpeed : this.t.maxFallSpeed;

    let state: HeroState;
    if (dashing) state = 'dash';
    else if (airborne) state = vy < 0 ? 'jump' : 'fall';
    else state = dir !== 0 ? 'run' : 'idle';

    return { vx, jumpVy, extraGravity, state, facing: this.facing, dashing, dashStarted, jumped, landed, airJumped, floating, maxFallSpeed };
  }
}
