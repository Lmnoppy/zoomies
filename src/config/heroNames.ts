import type { HeroId } from './tuning';

/**
 * The heroes' names. Everyone gets Logan and Islay; a family can use their own names on their own Mac
 * with these lines in .env.local, which git ignores (the _SAY ones are how the voices should say them):
 *   HERO_LOGAN_NAME=...   HERO_LOGAN_SAY=...   HERO_ISLAY_NAME=...   HERO_ISLAY_SAY=...
 * Only `npm run dev` passes them to the game (vite.config.ts). They have no VITE_ in front on purpose:
 * Vite would copy those into a build. The hero ids stay the same, so saved players aren't affected.
 */
type HeroEnv = Record<string, string | undefined>;
declare const __HERO_ENV__: HeroEnv | undefined;

const env: HeroEnv = typeof __HERO_ENV__ === 'undefined' ? {} : __HERO_ENV__;

export const HERO_NAMES: Record<HeroId, string> = {
  logan: env.HERO_LOGAN_NAME || 'Logan',
  islay: env.HERO_ISLAY_NAME || 'Islay',
};

/** How the voices should say each name. */
export const SAY_NAMES: Record<string, string> = {
  Islay: 'Eye-la',
  ...(env.HERO_LOGAN_SAY && { [HERO_NAMES.logan]: env.HERO_LOGAN_SAY }),
  ...(env.HERO_ISLAY_SAY && { [HERO_NAMES.islay]: env.HERO_ISLAY_SAY }),
};
