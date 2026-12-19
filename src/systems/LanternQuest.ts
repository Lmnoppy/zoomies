/**
 * Wisp's lantern quest rules (plain TS, tested, E4). Lanterns are identified by index.
 * Java analogy: a tiny domain object with a Set<Integer> of found ids.
 */
export class LanternQuest {
  private readonly found = new Set<number>();

  constructor(private readonly positions: { x: number; y: number }[]) {}

  get total(): number {
    return this.positions.length;
  }

  get count(): number {
    return this.found.size;
  }

  get done(): boolean {
    return this.found.size === this.positions.length;
  }

  isFound(i: number): boolean {
    return this.found.has(i);
  }

  /** Mark lantern `i` found. Returns true only the first time (so effects play once). */
  collect(i: number): boolean {
    if (i < 0 || i >= this.positions.length || this.found.has(i)) return false;
    this.found.add(i);
    return true;
  }

  /** Index of the closest lantern not found yet (by x), or -1 when all are found. */
  nearestMissing(x: number): number {
    let best = -1;
    let bestDist = Infinity;
    this.positions.forEach((p, i) => {
      if (this.found.has(i)) return;
      const d = Math.abs(p.x - x);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  }
}
