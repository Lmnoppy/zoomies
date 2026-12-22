import type { HeroId } from '../config/tuning';

export interface DevStart {
  /** 0-based level index. */
  level: number;
  hero: HeroId;
}

/**
 * Grown-up testing shortcut, read from the page address (dev server only, so toddlers can never
 * stumble into it): `?level=2` jumps straight into level 2, `&hero=islay` picks Islay.
 * Returns undefined when there's no (valid) level in the address. Plain TS, tested.
 */
export function parseDevStart(search: string, levelCount: number): DevStart | undefined {
  const params = new URLSearchParams(search);
  const raw = params.get('level');
  if (raw === null) return undefined;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 1 || n > levelCount) return undefined;
  // Islay (and her old names Isa and Islay, so saved bookmarks still work).
  const h = params.get('hero')?.toLowerCase() ?? '';
  const hero: HeroId = h.startsWith('i') || h.startsWith('m') ? 'islay' : 'logan';
  return { level: n - 1, hero };
}
