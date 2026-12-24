/**
 * The browser's saved data, or undefined if there is none. Just touching `localStorage` throws when the
 * browser blocks site data, so everything asks here: the game still plays, it just can't remember (G8).
 */
export function browserStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}
