import { DIAMONDS, HEROES, TREATS, type HeroId } from '../config/tuning';
import { NAME_MAX, cleanName } from './Settings';
import { browserStorage } from './storage';

/**
 * Players on this Mac (not a real login): each kid has a name, a favourite hero and their own progress.
 * Plain TS with the storage passed in, so it's tested with Vitest (E4).
 * Java analogy: a small repository of Player records, serialised to one JSON blob in localStorage.
 *
 * Built to grow: new heroes only need a HeroId; new per-level facts go in LevelProgress; anything else
 * per player can go in `extras` without changing the save format.
 */
export interface LevelProgress {
  /** Finished at least once (also opens the level's secret tunnel). */
  done: boolean;
  /** Most diamonds found in one go. */
  bestGems: number;
  bestScore: number;
  /** Quickest finish, seconds. */
  bestTime?: number;
}

export interface Player {
  id: string;
  name: string;
  hero: HeroId;
  created: number;
  levels: Record<string, LevelProgress>;
  /** Best whole-game score (levels in a row since picking a hero). */
  best: number;
  /** Every point this player has ever scored, all games added up (only ever goes up). */
  scoreEver: number;
  /** Every diamond this player has ever picked up: a treat every DIAMONDS.treatAt. */
  gemsEver: number;
  /** The dash-trail treat in use (an id from TREATS.trails), or none for the hero's own colour. */
  trail?: string;
  /** The hat treat being worn (an id from TREATS.hats), or none. */
  hat?: string;
  extras: Record<string, unknown>;
}

export interface PlayersData {
  players: Player[];
  current?: string;
}

export const MAX_PLAYERS = 8;
const KEY = 'zoomies.players.v1';

/**
 * The heroes were renamed on 2026-12-22. A save from before then has an older hero id: one starting with
 * "i" or "m" was the girl (now Islay), anything else the boy (Logan). Their scores, diamonds and hats stay.
 */
function oldHero(id: unknown): HeroId {
  const s = typeof id === 'string' ? id.toLowerCase() : '';
  return s.startsWith('i') || s.startsWith('m') ? 'islay' : 'logan';
}

const isHero = (h: unknown): h is HeroId => typeof h === 'string' && Object.hasOwn(HEROES, h);
const num = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

/** Extras from a save: a plain object, with the list of stories heard only if it really is a list. */
function cleanExtras(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const { storiesSeen, ...rest } = raw as Record<string, unknown>;
  return Array.isArray(storiesSeen) ? { ...rest, storiesSeen: storiesSeen.filter((s) => typeof s === 'string') } : rest;
}

function cleanPlayer(raw: Partial<Player>, i: number): Player | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const name = typeof raw.name === 'string' ? cleanName(raw.name, '') : '';
  if (!name) return undefined;
  const levels: Record<string, LevelProgress> = {};
  for (const [id, p] of Object.entries(raw.levels ?? {})) {
    if (!p || typeof p !== 'object' || id === '__proto__') continue;
    levels[id] = { done: p.done === true, bestGems: num(p.bestGems), bestScore: num(p.bestScore), bestTime: num(p.bestTime) || undefined };
  }
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `p${i}-${Date.now()}`,
    name,
    hero: isHero(raw.hero) ? raw.hero : oldHero(raw.hero),
    created: num(raw.created),
    levels,
    best: num(raw.best),
    gemsEver: num(raw.gemsEver),
    scoreEver: num(raw.scoreEver),
    trail: TREATS.trails.some((t) => t.id === raw.trail) ? raw.trail : undefined,
    hat: TREATS.hats.includes(raw.hat as string) ? raw.hat : undefined,
    extras: cleanExtras(raw.extras),
  };
}

export function loadPlayers(storage: Pick<Storage, 'getItem'> | undefined): PlayersData {
  try {
    const raw = JSON.parse(storage?.getItem(KEY) ?? 'null') as Partial<PlayersData> | null;
    const players = (Array.isArray(raw?.players) ? raw.players : [])
      .map((p, i) => cleanPlayer(p, i))
      .filter((p): p is Player => !!p)
      .slice(0, MAX_PLAYERS);
    // Two players must never share an id, or deleting one would delete both.
    const ids = new Set<string>();
    players.forEach((p, i) => {
      while (ids.has(p.id)) p.id = `${p.id}-${i}`;
      ids.add(p.id);
    });
    const current = players.some((p) => p.id === raw?.current) ? raw!.current : undefined;
    return { players, current };
  } catch {
    return { players: [] }; // broken data: start fresh, never crash (G8)
  }
}

export function savePlayers(storage: Pick<Storage, 'setItem'> | undefined, data: PlayersData): void {
  try {
    storage?.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked: progress just won't stick */
  }
}

export function addPlayer(data: PlayersData, rawName: string, now = Date.now()): Player | undefined {
  const name = cleanName(rawName, '').trim();
  if (!name || data.players.length >= MAX_PLAYERS) return undefined;
  const [first, ...rest] = name; // by whole letters, so none is ever cut in half
  const p: Player = {
    id: `p${now.toString(36)}${data.players.length}`,
    name: first.toLocaleUpperCase() + rest.slice(0, NAME_MAX - 1).join(''),
    hero: 'logan',
    created: now,
    levels: {},
    best: 0,
    gemsEver: 0,
    scoreEver: 0,
    extras: {},
  };
  data.players.push(p);
  data.current = p.id;
  return p;
}

export function removePlayer(data: PlayersData, id: string): void {
  data.players = data.players.filter((p) => p.id !== id);
  if (data.current === id) data.current = undefined;
}

/** After a level's party: keep the bests. Returns true the first time the level is finished. */
export function recordLevel(p: Player, levelId: string, r: { gems: number; score: number; seconds: number }): boolean {
  const old = p.levels[levelId];
  const first = !old?.done;
  p.scoreEver = p.scoreEver + Math.max(0, Math.floor(r.score));
  p.levels[levelId] = {
    done: true,
    bestGems: Math.max(old?.bestGems ?? 0, r.gems),
    bestScore: Math.max(old?.bestScore ?? 0, r.score),
    bestTime: Math.min(old?.bestTime ?? Infinity, Math.round(r.seconds)),
  };
  return first;
}

/** Treats (trail and hat ids) earned with this many diamonds, oldest first. */
export function treatsFor(gemsEver: number): string[] {
  return TREATS.order.slice(0, Math.floor(gemsEver / DIAMONDS.treatAt));
}

/**
 * Adds a level's diamonds to the player's lifetime count. Any treat just earned is switched on straight
 * away (the newest one wins) and returned, so the party can show it.
 */
export function addGems(p: Player, n: number): string[] {
  const before = treatsFor(p.gemsEver);
  p.gemsEver += Math.max(0, Math.floor(n));
  const fresh = treatsFor(p.gemsEver).slice(before.length);
  // The newest of each kind goes on straight away.
  for (const id of fresh) {
    if (TREATS.hats.includes(id)) p.hat = id;
    else p.trail = id;
  }
  return fresh;
}

export type TreatKind = 'hat' | 'trail';

/** One thing on a shelf of the dress-up screen (card 031). */
export interface WardrobeItem {
  /** The treat's id, or undefined for "no hat" / "the hero's own trail colour" (always there). */
  id: string | undefined;
  unlocked: boolean;
  worn: boolean;
  /** Diamonds still to find before it unlocks (0 once it has). */
  toGo: number;
}

/** Every hat or trail there is, in the order they're earned, and whether this player has it yet. */
export function wardrobe(p: Player, kind: TreatKind): WardrobeItem[] {
  const worn = p[kind];
  const earned = treatsFor(p.gemsEver);
  const isKind = (id: string) => TREATS.hats.includes(id) === (kind === 'hat');
  const items = TREATS.order.filter(isKind).map((id) => {
    // Something already being worn always counts as earned, whatever the diamonds say (nothing is ever taken away, G1).
    const unlocked = earned.includes(id) || id === worn;
    return { id, unlocked, worn: id === worn, toGo: unlocked ? 0 : (TREATS.order.indexOf(id) + 1) * DIAMONDS.treatAt - p.gemsEver };
  });
  return [{ id: undefined, unlocked: true, worn: worn === undefined, toGo: 0 }, ...items];
}

/** Put on a hat or trail (undefined = none). Returns false, changing nothing, if it isn't unlocked yet. */
export function wear(p: Player, kind: TreatKind, id: string | undefined): boolean {
  if (!wardrobe(p, kind).some((item) => item.id === id && item.unlocked)) return false;
  p[kind] = id;
  return true;
}

/** Diamonds still to find for the next treat (0 when every treat is earned). */
export function toNextTreat(gemsEver: number): number {
  if (treatsFor(gemsEver).length >= TREATS.order.length) return 0;
  return DIAMONDS.treatAt - (gemsEver % DIAMONDS.treatAt);
}

/**
 * How much of a level is done, 0–100: finishing it is half; the other half fills up with the most
 * diamonds found (out of every diamond, the secret tunnel's included). All diamonds = 100%.
 */
export function levelPercent(progress: LevelProgress | undefined, totalGems: number): number {
  if (!progress?.done) return 0;
  const gems = totalGems > 0 ? Math.min(1, progress.bestGems / totalGems) : 1;
  return Math.floor(50 + 50 * gems);
}

export interface HighScore {
  name: string;
  hero: HeroId;
  hat?: string;
  best: number;
  /** All points ever, every game added up. */
  total: number;
  gems: number;
  finished: number;
}

/** Everyone's best, highest first (players with no score yet come last, by name). */
export function highScores(data: PlayersData): HighScore[] {
  return data.players
    .map((p) => ({
      name: p.name,
      hero: p.hero,
      hat: p.hat,
      best: p.best,
      total: p.scoreEver,
      gems: Object.values(p.levels).reduce((n, l) => n + l.bestGems, 0),
      finished: Object.values(p.levels).filter((l) => l.done).length,
    }))
    .sort((a, b) => b.best - a.best || b.gems - a.gems || a.name.localeCompare(b.name));
}

/** The highest score anyone on this Mac has got on one level (one go), or undefined if nobody has. */
export function levelBest(data: PlayersData, levelId: string): { name: string; score: number } | undefined {
  let top: { name: string; score: number } | undefined;
  for (const p of data.players) {
    const s = p.levels[levelId]?.bestScore ?? 0;
    if (s > 0 && (!top || s > top.score)) top = { name: p.name, score: s };
  }
  return top;
}

/** The one copy the game uses, loaded once from the browser. */
let cache: PlayersData | undefined;
export function players(): PlayersData {
  cache ??= loadPlayers(browserStorage());
  return cache;
}
export function currentPlayer(): Player | undefined {
  const d = players();
  return d.players.find((p) => p.id === d.current);
}
export function updatePlayers(change: (d: PlayersData) => void): void {
  const d = players();
  change(d);
  savePlayers(browserStorage(), d);
}
