/**
 * Turns an ASCII map into level data in pixels (plain TS, no Phaser: tested with Vitest, E4).
 * Java analogy: a small parser/factory that builds an immutable LevelData DTO from text.
 *
 * Legend: # solid, = one-way platform, * diamond, C crystal wall (stands on the tile below),
 * ^ bounce pad, S start, F finish, L a friend's lost thing (quest item), W where the quest friend waits,
 * ~ wobbly bridge plank (a one-way platform that sways a little).
 * Baddies (stand on the tile below): w wolf, k skeleton, z zombie, b Big Bruno the orc, g a Grabber.
 * Power-ups (float like diamonds): O shield bubble, s sword (next one up), X magic sword, m diamond magnet.
 * Anything else is sky.
 */
import type { BaddieKind, PowerKind } from '../config/tuning';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface LevelData {
  width: number;
  height: number;
  tile: number;
  /** x = centre, y = bottom of the start tile. */
  start: Point;
  /** x = centre, y = bottom of the finish tile. */
  finish: Point;
  /** Solid blocks, merged into as few rectangles as possible. */
  solids: Rect[];
  oneWays: Rect[];
  /** The one-way platforms that are wobbly rope bridges (also listed in oneWays). */
  bridges: Rect[];
  /** Centres of diamonds. */
  diamonds: Point[];
  /** Crystal walls: x = centre, y = bottom (the ground they stand on). */
  crystals: Point[];
  /** Bounce pads: x = centre, y = bottom. */
  bouncePads: Point[];
  /** Centres of a friend's lost things (lanterns, tools, eggs, cups): legend L. */
  items: Point[];
  /** Where the quest friend waits at the start (x = centre, y = bottom): legend W. */
  friend?: Point;
  /** Baddies: x = centre, y = bottom; they patrol between minX and maxX (centres). */
  baddies: BaddieSpawn[];
  /** Power-up centres. */
  powerUps: PowerUpSpawn[];
  /** Grabbers (sneaky diamond-nickers): x = centre, y = bottom, wandering between minX and maxX. */
  grabbers: PatrolSpawn[];
}

export interface PatrolSpawn extends Point {
  minX: number;
  maxX: number;
}

export interface BaddieSpawn extends Point {
  kind: BaddieKind;
  minX: number;
  maxX: number;
}

export interface PowerUpSpawn extends Point {
  kind: PowerKind;
}

const BADDIE_CHARS: Record<string, BaddieKind> = { w: 'wolf', k: 'skeleton', z: 'zombie', b: 'orc' };
const POWER_CHARS: Record<string, PowerKind> = { O: 'shield', s: 'sword', X: 'magic', m: 'magnet' };
const BLOCKS_WALKING = new Set(['#', 'C', '^']);

/**
 * How far a baddie on (row, col) can walk each way: up to `maxTiles`, stopping before anything in
 * the way (block, crystal wall, bounce pad) or where the floor under it ends.
 */
function patrolRange(map: string[], row: number, col: number, maxTiles: number): [number, number] {
  const canStand = (c: number) =>
    c >= 0 && c < map[row].length && !BLOCKS_WALKING.has(map[row][c]) && ['#', '=', '~'].includes(map[row + 1]?.[c] ?? '');
  let left = col;
  while (col - left < maxTiles && canStand(left - 1)) left--;
  let right = col;
  while (right - col < maxTiles && canStand(right + 1)) right++;
  return [left, right];
}

/**
 * Lower routes: adds `extra` rows of solid rock under every section that doesn't already have them,
 * so a level can have tunnels below the ground. A section drawn with its own tunnel (already
 * `extra` rows deeper than the others) is left as it is.
 */
export function deepen(sections: string[][], extra: number): string[][] {
  const deepest = Math.max(...sections.map((s) => s.length));
  return sections.map((sec) =>
    sec.length === deepest ? sec : [...sec, ...Array.from({ length: extra }, () => '#'.repeat(sec[0].length))],
  );
}

/** Joins sections side by side, padding each at the top with sky to `rows` rows. */
export function joinSections(sections: string[][], rows: number): string[] {
  const out: string[] = Array.from({ length: rows }, () => '');
  for (const [i, sec] of sections.entries()) {
    const width = sec[0]?.length ?? 0;
    if (sec.length > rows) throw new Error(`Section ${i + 1} has ${sec.length} rows, max ${rows}`);
    sec.forEach((r, j) => {
      if (r.length !== width) throw new Error(`Section ${i + 1} row ${j + 1} is ${r.length} wide, expected ${width}`);
    });
    const padded = [...Array.from({ length: rows - sec.length }, () => ' '.repeat(width)), ...sec];
    padded.forEach((r, j) => (out[j] += r));
  }
  return out;
}

/**
 * Horizontal runs of `ch` per row; runs with the same span in consecutive rows are merged into one
 * taller rectangle. Fewer, bigger bodies = no snagging on tile seams (platformer skill) and less work.
 */
function mergeRuns(map: string[], ch: string, tile: number): Rect[] {
  let open = new Map<string, Rect>(); // key "col,len" → rect still growing downwards
  const done: Rect[] = [];
  map.forEach((row, r) => {
    const next = new Map<string, Rect>();
    let c = 0;
    while (c < row.length) {
      if (row[c] !== ch) {
        c++;
        continue;
      }
      const startCol = c;
      while (c < row.length && row[c] === ch) c++;
      const key = `${startCol},${c - startCol}`;
      const above = open.get(key);
      if (above) {
        above.h += tile;
        open.delete(key);
        next.set(key, above);
      } else {
        next.set(key, { x: startCol * tile, y: r * tile, w: (c - startCol) * tile, h: tile });
      }
    }
    done.push(...open.values()); // runs that didn't continue into this row are finished
    open = next;
  });
  done.push(...open.values());
  return done.sort((a, b) => a.x - b.x || a.y - b.y);
}

export function parseLevel(map: string[], tile: number, patrolTiles = 4, grabberTiles = 8): LevelData {
  const width = map[0].length;
  map.forEach((r, i) => {
    if (r.length !== width) throw new Error(`Row ${i} is ${r.length} wide, expected ${width}`);
  });
  const diamonds: Point[] = [];
  const crystals: Point[] = [];
  const bouncePads: Point[] = [];
  const items: Point[] = [];
  const baddies: BaddieSpawn[] = [];
  const powerUps: PowerUpSpawn[] = [];
  const grabbers: PatrolSpawn[] = [];
  let friend: Point | undefined;
  let start: Point | undefined;
  let finish: Point | undefined;

  map.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      const cx = c * tile + tile / 2;
      const bottom = (r + 1) * tile;
      if (ch === '*') diamonds.push({ x: cx, y: r * tile + tile / 2 });
      else if (ch === 'C') crystals.push({ x: cx, y: bottom });
      else if (ch === '^') bouncePads.push({ x: cx, y: bottom });
      else if (ch === 'S') start = { x: cx, y: bottom };
      else if (ch === 'F') finish = { x: cx, y: bottom };
      else if (ch === 'L') items.push({ x: cx, y: r * tile + tile / 2 });
      else if (ch === 'W') friend = { x: cx, y: bottom };
      else if (BADDIE_CHARS[ch]) {
        const [l, r2] = patrolRange(map, r, c, patrolTiles);
        baddies.push({ kind: BADDIE_CHARS[ch], x: cx, y: bottom, minX: l * tile + tile / 2, maxX: r2 * tile + tile / 2 });
      } else if (ch === 'g') {
        const [l, r2] = patrolRange(map, r, c, grabberTiles);
        grabbers.push({ x: cx, y: bottom, minX: l * tile + tile / 2, maxX: r2 * tile + tile / 2 });
      } else if (POWER_CHARS[ch]) powerUps.push({ kind: POWER_CHARS[ch], x: cx, y: r * tile + tile / 2 });
    });
  });
  if (!start) throw new Error('Level has no start (S)');
  if (!finish) throw new Error('Level has no finish (F)');

  // One-way platforms stay one tile thick: split any stacked ones back into single rows.
  const rows = (ch: string) =>
    mergeRuns(map, ch, tile).flatMap((r) => Array.from({ length: r.h / tile }, (_, i) => ({ ...r, y: r.y + i * tile, h: tile })));
  // Wobbly bridges are one-way platforms too (same rules), just drawn as swaying planks.
  const bridges = rows('~');
  const oneWays = [...rows('='), ...bridges];

  return {
    width: width * tile,
    height: map.length * tile,
    tile,
    start,
    finish,
    solids: mergeRuns(map, '#', tile),
    oneWays,
    bridges,
    diamonds,
    crystals,
    bouncePads,
    items,
    friend,
    baddies,
    powerUps,
    grabbers,
  };
}
