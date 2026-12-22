import { describe, expect, it } from 'vitest';
import { LESSONS } from '../config/tuning';
import { KeyLessons, type LessonInput } from './KeyLessons';

const still: LessonInput = { vx: 0, jumped: false, dashStarted: false, airJumped: false, canSpin: false };
const dt = 1 / 60;

/** Run frames until something happens (or give up), returning the event. */
function until(k: KeyLessons, input: Partial<LessonInput>, max = 2000) {
  for (let i = 0; i < max; i++) {
    const e = k.step({ ...still, ...input }, dt);
    if (Object.keys(e).length) return e;
  }
  return {};
}

describe('KeyLessons', () => {
  it('waits a moment, then shows run right first', () => {
    const k = new KeyLessons();
    expect(k.step(still, 0.1)).toEqual({});
    expect(until(k, {}).show?.id).toBe('right');
  });

  it('a tap is not enough to finish running; a short run is', () => {
    const k = new KeyLessons();
    until(k, {});
    for (let t = 0; t < LESSONS.runFor / 2; t += dt) expect(k.step({ ...still, vx: 300 }, dt)).toEqual({});
    k.step(still, dt); // let go: start again
    expect(until(k, { vx: 300 }).done?.id).toBe('right');
  });

  it('goes right, left, jump, zoom, then finishes (Logan has no spin)', () => {
    const k = new KeyLessons();
    const seen: string[] = [];
    until(k, {});
    const doIt: Record<string, Partial<LessonInput>> = {
      right: { vx: 300 }, left: { vx: -300 }, jump: { jumped: true }, zoom: { dashStarted: true },
    };
    for (;;) {
      const id = k.current!.id;
      seen.push(id);
      expect(until(k, doIt[id]).done?.id).toBe(id);
      const e = until(k, {});
      if (e.finished) break;
    }
    expect(seen).toEqual(['right', 'left', 'jump', 'zoom']);
    expect(k.finished).toBe(true);
    expect(k.step({ ...still, jumped: true }, dt)).toEqual({});
  });

  it('Islay also learns the Star Spin', () => {
    const k = new KeyLessons();
    until(k, { canSpin: true });
    for (const input of [{ vx: 300 }, { vx: -300 }, { jumped: true }, { dashStarted: true }]) {
      until(k, { ...input, canSpin: true });
      until(k, { canSpin: true });
    }
    expect(k.current?.id).toBe('spin');
    expect(until(k, { airJumped: true, canSpin: true }).done?.id).toBe('spin');
    expect(until(k, { canSpin: true }).finished).toBe(true);
  });

  it('the wrong key never fails a lesson, and the line is said again kindly, only twice', () => {
    const k = new KeyLessons();
    until(k, {});
    for (let i = 0; i < LESSONS.nudges; i++) expect(until(k, { jumped: true }).nudge?.id).toBe('right');
    expect(until(k, { jumped: true }, 60 * 60)).toEqual({});
    expect(k.current?.id).toBe('right');
  });

  it('swapping to Logan during the spin lesson just finishes', () => {
    const k = new KeyLessons();
    until(k, { canSpin: true });
    for (const input of [{ vx: 300 }, { vx: -300 }, { jumped: true }, { dashStarted: true }]) {
      until(k, { ...input, canSpin: true });
      until(k, { canSpin: true });
    }
    expect(k.current?.id).toBe('spin');
    expect(k.step(still, dt).finished).toBe(true);
  });
});

describe('lesson voices', () => {
  it('every lesson line is recorded', async () => {
    // node:fs without @types/node (the game itself never touches files).
    const fsName = 'node:fs';
    const { existsSync } = (await import(/* @vite-ignore */ fsName)) as { existsSync: (p: string) => boolean };
    const { lessonLines } = await import('../config/lessons');
    for (const l of lessonLines()) expect(existsSync(`public/voices/${l.key}.m4a`), l.key).toBe(true);
  });
});
