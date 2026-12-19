import { describe, expect, it } from 'vitest';
import { HERO, HEROES } from '../config/tuning';
import { HeroMotor, type MotorInput, type MotorSense } from './HeroMotor';

const DT = 1 / 60;
const none: MotorInput = { left: false, right: false, jumpPressed: false, jumpHeld: false, dashPressed: false };
const ground: MotorSense = { onFloor: true, vy: 0, gravity: 1400 };
const air: MotorSense = { onFloor: false, vy: 100, gravity: 1400 };

function frames(m: HeroMotor, n: number, input: MotorInput, sense: MotorSense) {
  let out = m.step(input, sense, DT);
  for (let i = 1; i < n; i++) out = m.step(input, sense, DT);
  return out;
}

describe('HeroMotor', () => {
  it('stands idle with no keys', () => {
    const m = new HeroMotor(HERO);
    const out = m.step(none, ground, DT);
    expect(out.state).toBe('idle');
    expect(out.vx).toBe(0);
  });

  it('runs right and left at run speed and remembers facing', () => {
    const m = new HeroMotor(HERO);
    expect(m.step({ ...none, right: true }, ground, DT)).toMatchObject({ vx: HERO.runSpeed, state: 'run', facing: 1 });
    expect(m.step({ ...none, left: true }, ground, DT)).toMatchObject({ vx: -HERO.runSpeed, facing: -1 });
    expect(m.step(none, ground, DT).facing).toBe(-1);
  });

  it('holding left and right together just stands still', () => {
    const m = new HeroMotor(HERO);
    expect(m.step({ ...none, left: true, right: true }, ground, DT).vx).toBe(0);
  });

  it('jumps from the ground with the full jump velocity', () => {
    const m = new HeroMotor(HERO);
    const out = m.step({ ...none, jumpPressed: true }, ground, DT);
    expect(out.jumped).toBe(true);
    expect(out.jumpVy).toBe(HERO.jumpVelocity);
    expect(out.state).toBe('jump');
  });

  it('cannot jump again in mid-air (no double jump from mashing)', () => {
    const m = new HeroMotor(HERO);
    m.step({ ...none, jumpPressed: true }, ground, DT);
    // Body may still report the floor for a frame after the jump.
    expect(m.step({ ...none, jumpPressed: true }, ground, DT).jumped).toBe(false);
    expect(frames(m, 30, { ...none, jumpPressed: true }, { ...air, vy: -300 }).jumped).toBe(false);
  });

  it('coyote time: still jumps just after leaving a ledge', () => {
    const m = new HeroMotor(HERO);
    m.step(none, ground, DT);
    frames(m, Math.floor(HERO.coyoteTime / DT) - 1, none, air);
    expect(m.step({ ...none, jumpPressed: true }, air, DT).jumped).toBe(true);
  });

  it('coyote time runs out', () => {
    const m = new HeroMotor(HERO);
    m.step(none, ground, DT);
    frames(m, Math.ceil(HERO.coyoteTime / DT) + 1, none, air);
    expect(m.step({ ...none, jumpPressed: true }, air, DT).jumped).toBe(false);
  });

  it('jump buffer: pressing just before landing jumps on landing', () => {
    const m = new HeroMotor(HERO);
    frames(m, 30, none, air); // long fall, coyote gone
    expect(m.step({ ...none, jumpPressed: true }, air, DT).jumped).toBe(false);
    frames(m, Math.floor(HERO.jumpBuffer / DT) - 2, none, air);
    expect(m.step(none, ground, DT).jumped).toBe(true);
  });

  it('jump buffer expires', () => {
    const m = new HeroMotor(HERO);
    frames(m, 30, none, air);
    m.step({ ...none, jumpPressed: true }, air, DT);
    frames(m, Math.ceil(HERO.jumpBuffer / DT) + 1, none, air);
    expect(m.step(none, ground, DT).jumped).toBe(false);
  });

  it('adds extra gravity only while falling', () => {
    const m = new HeroMotor(HERO);
    expect(m.step(none, { ...air, vy: -200 }, DT).extraGravity).toBe(0);
    expect(m.step(none, { ...air, vy: 200 }, DT).extraGravity).toBeCloseTo(1400 * (HERO.fallGravityMultiplier - 1));
    expect(m.step(none, ground, DT).extraGravity).toBe(0);
  });

  it('dash goes fast in the facing direction for its duration, then stops', () => {
    const m = new HeroMotor(HERO);
    m.step({ ...none, left: true }, ground, DT);
    const start = m.step({ ...none, dashPressed: true }, ground, DT);
    expect(start).toMatchObject({ dashStarted: true, dashing: true, vx: -HERO.dashSpeed, state: 'dash' });
    const mid = frames(m, Math.floor(HERO.dashDuration / DT) - 2, none, ground);
    expect(mid.dashing).toBe(true);
    const after = frames(m, 5, none, ground);
    expect(after.dashing).toBe(false);
    expect(after.vx).toBe(0);
  });

  it('mashing Shift does not chain dashes forever (cooldown)', () => {
    const m = new HeroMotor(HERO);
    m.step({ ...none, dashPressed: true }, ground, DT);
    let starts = 0;
    const totalFrames = Math.round((HERO.dashDuration + HERO.dashCooldown) / DT) - 2;
    for (let i = 0; i < totalFrames; i++) {
      if (m.step({ ...none, dashPressed: true }, ground, DT).dashStarted) starts++;
    }
    expect(starts).toBe(0);
    frames(m, 5, none, ground);
    expect(m.step({ ...none, dashPressed: true }, ground, DT).dashStarted).toBe(true);
  });

  it('can jump while dashing', () => {
    const m = new HeroMotor(HERO);
    m.step({ ...none, dashPressed: true }, ground, DT);
    const out = m.step({ ...none, jumpPressed: true }, ground, DT);
    expect(out.jumped).toBe(true);
    expect(out.dashing).toBe(true);
  });

  it('behaves the same at 30 fps (frame-rate safe)', () => {
    const m = new HeroMotor(HERO);
    m.step(none, ground, 1 / 30);
    m.step(none, air, 1 / 30);
    m.step(none, air, 1 / 30);
    expect(m.step({ ...none, jumpPressed: true }, air, 1 / 30).jumped).toBe(true); // 0.1 s < coyote
  });

  it('reports a landing once after real air time, not after tiny bumps', () => {
    const m = new HeroMotor(HERO);
    m.step(none, ground, DT);
    m.step(none, air, DT); // one-frame bump
    expect(m.step(none, ground, DT).landed).toBe(false);
    frames(m, 20, none, air);
    expect(m.step(none, ground, DT).landed).toBe(true);
    expect(m.step(none, ground, DT).landed).toBe(false);
  });

  it('a jump frame is never a landing', () => {
    const m = new HeroMotor(HERO);
    frames(m, 20, none, air);
    const out = m.step({ ...none, jumpPressed: true }, ground, DT); // buffered press lands and jumps
    expect(out.jumped).toBe(true);
    expect(out.landed).toBe(false);
  });

  describe('Star Spin (Islay)', () => {
    const islay = () => new HeroMotor(HERO, HEROES.islay.special);
    const press = { ...none, jumpPressed: true, jumpHeld: true };

    it('gets exactly one extra jump in the air', () => {
      const m = islay();
      m.step(none, ground, DT);
      m.step(press, ground, DT);
      frames(m, 20, none, { ...air, vy: -200 });
      const spin = m.step(press, { ...air, vy: -100 }, DT);
      expect(spin).toMatchObject({ airJumped: true, jumpVy: HEROES.islay.special.airJumpVelocity });
      frames(m, 5, none, air);
      expect(m.step(press, air, DT).airJumped).toBe(false);
    });

    it('gets the spin back after landing', () => {
      const m = islay();
      m.step(none, ground, DT);
      m.step(press, ground, DT);
      frames(m, 20, none, air);
      expect(m.step(press, air, DT).airJumped).toBe(true);
      frames(m, 3, none, ground);
      m.step(press, ground, DT);
      frames(m, 20, none, air);
      expect(m.step(press, air, DT).airJumped).toBe(true);
    });

    it('walking off a ledge and pressing late still gives a normal jump first (coyote)', () => {
      const m = islay();
      m.step(none, ground, DT);
      const out = m.step(press, air, DT);
      expect(out.jumped).toBe(true);
      expect(out.airJumped).toBe(false);
    });

    it('floats slowly only while Space is held and falling', () => {
      const m = islay();
      const held = { ...none, jumpHeld: true };
      expect(m.step(held, { ...air, vy: 300 }, DT)).toMatchObject({ floating: true, extraGravity: 0, maxFallSpeed: HEROES.islay.special.floatFallSpeed });
      expect(m.step(held, { ...air, vy: -300 }, DT).floating).toBe(false);
      expect(m.step(none, { ...air, vy: 300 }, DT)).toMatchObject({ floating: false, maxFallSpeed: HERO.maxFallSpeed });
    });
  });

  describe('Logan', () => {
    it('has no air jump and no float', () => {
      const m = new HeroMotor(HERO, HEROES.logan.special);
      frames(m, 20, none, air);
      expect(m.step({ ...none, jumpPressed: true, jumpHeld: true }, air, DT)).toMatchObject({ airJumped: false, floating: false });
    });
  });

  it('swapping hero in mid-air cannot refill spins', () => {
    const m = new HeroMotor(HERO, HEROES.islay.special);
    m.step(none, ground, DT);
    m.step({ ...none, jumpPressed: true }, ground, DT);
    frames(m, 20, none, air);
    expect(m.step({ ...none, jumpPressed: true }, air, DT).airJumped).toBe(true);
    m.setSpecial(HEROES.logan.special);
    m.setSpecial(HEROES.islay.special);
    expect(m.step({ ...none, jumpPressed: true }, air, DT).airJumped).toBe(false);
  });
});
