import { describe, expect, it } from 'vitest';
import { BossFight } from './boss';

describe('Captain Grumbleguts', () => {
  it('three bops and he gives up; one landing never counts twice', () => {
    const f = new BossFight(3, 1);
    expect(f.hit()).toBe('dizzy');
    expect(f.hit()).toBe('ignored'); // still dizzy
    f.update(1.1);
    expect(f.hit()).toBe('dizzy');
    f.update(1.1);
    expect(f.hit()).toBe('beaten');
    f.update(5);
    expect(f.hit()).toBe('ignored');
    expect(f.done).toBe(true);
  });
});
