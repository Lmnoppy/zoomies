/**
 * Turns an ASCII map into level data in pixels (plain TS, no Phaser: tested with Vitest, E4).
 * Java analogy: a small parser/factory that builds an immutable LevelData DTO from text.
 *
 * Legend: # solid, = one-way platform, * diamond, C crystal wall (stands on the tile below),
 * ^ bounce pad, S start, F finish, L lantern (Wisp's quest), W where Wisp waits. Anything else is sky.
 */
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
  /** Centres of diamonds. */
  diamonds: Point[];
  /** Crystal walls: x = centre, y = bottom (the ground they stand on). */
  crystals: Point[];
  /** Bounce pads: x = centre, y = bottom. */
  bouncePads: Point[];
  /** Lantern centres (Wisp's quest). */
  lanterns: Point[];
  /** Where Wisp waits (x = centre, y = bottom), if this level has Wisp. */
  wisp?: Point;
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

export function parseLevel(map: string[], tile: number): LevelData {
  const width = map[0].length;
  map.forEach((r, i) => {
    if (r.length !== width) throw new Error(`Row ${i} is ${r.length} wide, expected ${width}`);
  });
  const diamonds: Point[] = [];
  const crystals: Point[] = [];
  const bouncePads: Point[] = [];
  const lanterns: Point[] = [];
  let wisp: Point | undefined;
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
      else if (ch === 'L') lanterns.push({ x: cx, y: r * tile + tile / 2 });
      else if (ch === 'W') wisp = { x: cx, y: bottom };
    });
  });
  if (!start) throw new Error('Level has no start (S)');
  if (!finish) throw new Error('Level has no finish (F)');

  // One-way platforms stay one tile thick: split any stacked ones back into single rows.
  const oneWays = mergeRuns(map, '=', tile).flatMap((r) =>
    Array.from({ length: r.h / tile }, (_, i) => ({ ...r, y: r.y + i * tile, h: tile })),
  );

  return {
    width: width * tile,
    height: map.length * tile,
    tile,
    start,
    finish,
    solids: mergeRuns(map, '#', tile),
    oneWays,
    diamonds,
    crystals,
    bouncePads,
    lanterns,
    wisp,
  };
}
