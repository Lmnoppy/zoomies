import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserStorage } from './storage';

describe('browserStorage', () => {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  afterEach(() => {
    if (before) Object.defineProperty(globalThis, 'localStorage', before);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });

  it('gives nothing, instead of crashing, when the browser blocks saved data', () => {
    const blocked = vi.fn(() => {
      throw new Error('SecurityError');
    });
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: blocked });
    expect(browserStorage()).toBeUndefined();
    expect(blocked).toHaveBeenCalled();
  });
});
