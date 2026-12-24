import { describe, expect, it } from 'vitest';
import { HitBack, inRange, pickRescuer } from './hitBack';
import { ZoomBar } from './ZoomBar';

describe('ZoomBar (stage 3, card 033)', () => {
  it('goes down with bumps, says so once when it is empty, and never goes below nothing', () => {
    const z = new ZoomBar(3, 10);
    expect(z.lose(1)).toBe(false);
    expect(z.left).toBe(2);
    expect(z.lose(5)).toBe(true);
    expect(z.left).toBe(0);
    expect(z.lose(1)).toBe(false);
  });

  it('diamonds win a bolt back, but only when one is missing', () => {
    const z = new ZoomBar(3, 2);
    for (let i = 0; i < 5; i++) expect(z.collect()).toBe(false);
    z.lose(1);
    expect(z.collect()).toBe(false);
    expect(z.collect()).toBe(true);
    expect(z.left).toBe(3);
  });

  it('once empty only the friend fills it, bolt by bolt', () => {
    const z = new ZoomBar(2, 1);
    z.lose(2);
    expect(z.collect()).toBe(false);
    expect(z.fillOne()).toBe(false);
    expect(z.fillOne()).toBe(true);
    expect(z.left).toBe(2);
  });
});

describe('HitBack: baddies always warn first', () => {
  const times = { windUp: 0.8, strike: 0.5, rest: 2 };
  it('waits, winds up, strikes, then rests', () => {
    const h = new HitBack(times, 1);
    expect(h.step(0.9, true, false)).toBeUndefined();
    expect(h.step(0.2, true, false)).toBe('windup');
    expect(h.step(0.7, true, false)).toBeUndefined();
    expect(h.step(0.2, true, false)).toBe('strike');
    expect(h.step(0.6, true, false)).toBeUndefined();
    expect(h.phase).toBe('rest');
    expect(h.step(1.9, true, false)).toBeUndefined();
    expect(h.step(0.2, true, false)).toBe('windup');
  });
  it('does nothing while the hero is far away, so nobody is ambushed', () => {
    const h = new HitBack(times, 1);
    for (let i = 0; i < 20; i++) expect(h.step(1, false, false)).toBeUndefined();
    expect(h.step(0.5, true, false)).toBeUndefined();
  });
  it('a bop stops it in the middle of winding up, and it needs a moment to start again', () => {
    const h = new HitBack(times, 0.1);
    expect(h.step(0.2, true, false)).toBe('windup');
    h.step(0.1, true, true);
    expect(h.phase).toBe('rest');
    expect(h.step(0.9, true, false)).toBeUndefined();
    expect(h.step(0.2, true, false)).toBe('windup');
  });
});

describe('who and where', () => {
  it('a baddie only goes for a hero who is near, and at about its own height', () => {
    expect(inRange(-300, 0, 420, 170)).toBe(true);
    expect(inRange(500, 0, 420, 170)).toBe(false);
    expect(inRange(100, -300, 420, 170)).toBe(false);
  });
  it('friends take turns to rescue, except the one whose level it is', () => {
    const f = ['wisp', 'morag', 'dougie'];
    expect([0, 1, 2].map((t) => pickRescuer(f, t, 'morag'))).toEqual(['wisp', 'dougie', 'wisp']);
    expect(pickRescuer(f, 4, undefined)).toBe('morag');
  });
});
