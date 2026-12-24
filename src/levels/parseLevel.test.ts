import { describe, expect, it } from 'vitest';
import { ASTEROIDS, BADDIES, BOSS, CRYSTAL, DIAMONDS, GRABBERS, HERO, HITBACK, LEVEL, ROCKET, STAGES, WORLD, YETI } from '../config/tuning';
import { LEVELS, STAGE_SIZE } from './index';
import { deepen, ground, joinSections, lockTunnels, parseLevel, withPool, withTunnel } from './parseLevel';

/** Wisp, Morag, Dougie, Ember, Zog and Clover. */
const YETI_FRIEND_COUNT = 6;

/** Running-and-jumping levels; the space level (flying, card 024) has its own checks below. */
const GROUND_LEVELS = LEVELS.filter((l) => !l.flying);

describe('parseLevel', () => {
  const map = [
    '      ', //
    ' * =  ',
    'S C ^F',
    '######',
    '######',
  ];

  it('reads every kind of tile in pixels', () => {
    const lv = parseLevel(map, 10);
    expect(lv).toMatchObject({ width: 60, height: 50, start: { x: 5, y: 30 }, finish: { x: 55, y: 30 } });
    expect(lv.diamonds).toEqual([{ x: 15, y: 15 }]);
    expect(lv.crystals).toEqual([{ x: 25, y: 30 }]);
    expect(lv.bouncePads).toEqual([{ x: 45, y: 30 }]);
    expect(lv.oneWays).toEqual([{ x: 30, y: 10, w: 10, h: 10 }]);
  });

  it('merges solid tiles into one big rectangle (no seams to snag on)', () => {
    expect(parseLevel(map, 10).solids).toEqual([{ x: 0, y: 30, w: 60, h: 20 }]);
  });

  it('keeps differently shaped blocks separate and finds every tile', () => {
    const lv = parseLevel(['S##  F', '###   ', '######'], 10);
    const area = lv.solids.reduce((sum, r) => sum + (r.w / 10) * (r.h / 10), 0);
    expect(area).toBe(2 + 3 + 6);
    expect(lv.solids).toContainEqual({ x: 0, y: 20, w: 60, h: 10 });
  });

  it('complains about missing start or finish and ragged rows', () => {
    expect(() => parseLevel(['   ', '###'], 10)).toThrow(/start/);
    expect(() => parseLevel(['S  ', '###'], 10)).toThrow(/finish/);
    expect(() => parseLevel(['SF', '###'], 10)).toThrow(/wide/);
  });

  it('joins sections side by side, padding the top', () => {
    expect(joinSections([['ab'], ['cd', 'ef']], 2)).toEqual(['  cd', 'abef']);
  });
});

describe.each(GROUND_LEVELS)('$id: Toddler Rules checked on the real map', ({ map, data, quest, stage }) => {
  it('has ground under every column: no pits anywhere (G1)', () => {
    for (const row of map.slice(-2)) expect(row).toMatch(/^#+$/);
  });

  it('has plenty of diamonds and the start before the finish', () => {
    expect(data.diamonds.length).toBeGreaterThanOrEqual(80);
    expect(data.start.x).toBeLessThan(data.finish.x);
  });

  it('every crystal wall and bounce pad stands on solid ground', () => {
    for (const c of [...data.crystals, ...data.bouncePads]) {
      const onGround = data.solids.some((s) => s.y === c.y && c.x >= s.x && c.x <= s.x + s.w);
      expect(onGround).toBe(true);
    }
  });

  it('no diamond or lantern touches a solid block or a crystal wall (either hero must be able to grab it)', () => {
    const half = DIAMONDS.size / 2;
    const walls = data.crystals.map((c) => ({ x: c.x - CRYSTAL.width / 2, y: c.y - CRYSTAL.height, w: CRYSTAL.width, h: CRYSTAL.height }));
    const blockers = [...data.solids, ...walls];
    const stuck = [...data.diamonds, ...data.items, ...data.powerUps].filter((d) =>
      blockers.some((b) => d.x + half > b.x && d.x - half < b.x + b.w && d.y + half > b.y && d.y - half < b.y + b.h),
    );
    expect(stuck).toEqual([]);
  });

  it('has a friend and 3 to 5 lost things when it is a quest level (and none otherwise)', () => {
    if (quest) {
      expect(data.items.length).toBeGreaterThanOrEqual(3);
      expect(data.items.length).toBeLessThanOrEqual(5);
    } else expect(data.items.length).toBe(0);
    expect(Boolean(data.friend)).toBe(Boolean(quest));
  });

  it('every diamond and lantern can be reached by BOTH heroes: a plain jump (no Star Spin) or a bounce pad', () => {
    const jump = HERO.jumpVelocity ** 2 / (2 * WORLD.gravity);
    const bounce = LEVEL.bounceVelocity ** 2 / (2 * WORLD.gravity);
    const t = data.tile;
    const surfaces = [...data.solids, ...data.oneWays];
    const unreachable = [...data.diamonds, ...data.items, ...data.powerUps].filter((d) => {
      const itemBottom = d.y + DIAMONDS.size / 2;
      return !surfaces.some((s) => {
        // Standing on this surface within a couple of tiles of the item, can the hero's head reach it?
        if (d.x < s.x - 2 * t || d.x > s.x + s.w + 2 * t || s.y < d.y) return false;
        const nearPad = data.bouncePads.some((p) => p.y === s.y && Math.abs(p.x - d.x) <= 8 * t);
        const headAtPeak = s.y - HERO.height - (nearPad ? bounce : jump);
        return headAtPeak <= itemBottom;
      });
    });
    expect(unreachable).toEqual([]);
  });

  it('nothing sits in a gap too low for the hero (or a rider on Thistle) to get into', () => {
    // A block hanging just above the ground makes a slot the hero can't fit in. Everything the hero
    // must reach (diamonds, lost things, power-ups) and every baddie and Grabber needs headroom.
    const room = HERO.height + 8;
    const t = data.tile;
    const surfaces = [...data.solids, ...data.oneWays];
    const over = (r: { x: number; w: number }, x: number) => x > r.x && x < r.x + r.w;
    const headroom = (x: number, y: number) => {
      const floor = Math.min(...surfaces.filter((s) => over(s, x) && s.y >= y).map((s) => s.y));
      const ceilings = data.solids.filter((s) => over(s, x) && s.y + s.h <= y).map((s) => s.y + s.h);
      return ceilings.length ? floor - Math.max(...ceilings) : Infinity;
    };
    const things = [...data.diamonds, ...data.items, ...data.powerUps].map((p) => ({ x: p.x, y: p.y, what: 'thing' }));
    const walkers = [...data.baddies, ...data.grabbers].map((b) => ({ x: b.x, y: b.y - t / 2, what: 'baddie' }));
    const cramped = [...things, ...walkers].filter((p) => headroom(p.x, p.y) < room);
    expect(cramped).toEqual([]);
  });

  it('baddies stand on the ground, away from the start, and never walk into a wall or pad (M3)', () => {
    const t = data.tile;
    for (const b of [...data.baddies, ...data.grabbers]) {
      expect(data.solids.some((s) => s.y === b.y && b.x >= s.x && b.x <= s.x + s.w)).toBe(true);
      expect(Math.abs(b.minX - data.start.x)).toBeGreaterThanOrEqual(6 * t);
      const blockers = [...data.crystals, ...data.bouncePads];
      expect(blockers.filter((c) => c.y === b.y && c.x >= b.minX && c.x <= b.maxX)).toEqual([]);
      expect(b.maxX - b.minX).toBeGreaterThanOrEqual(2 * t);
    }
  });

  it('every ledge can be climbed to from the start by a plain jump or a bounce pad, by BOTH heroes', () => {
    // Spread out from the start: which surfaces can be hopped to from the ones already reached?
    const t = data.tile;
    const jump = HERO.jumpVelocity ** 2 / (2 * WORLD.gravity);
    const bounce = LEVEL.bounceVelocity ** 2 / (2 * WORLD.gravity);
    const all = [...data.solids, ...data.oneWays];
    const reached = new Set(all.filter((s) => s.y === data.start.y && data.start.x > s.x && data.start.x < s.x + s.w));
    for (let grew = true; grew; ) {
      grew = false;
      for (const to of all) {
        if (reached.has(to)) continue;
        const ok = [...reached].some((from) => {
          const gap = Math.max(to.x - (from.x + from.w), from.x - (to.x + to.w), 0);
          const pad = data.bouncePads.some((p) => p.x > from.x && p.x < from.x + from.w && p.x > to.x - 6 * t && p.x < to.x + to.w + 6 * t);
          return gap <= 4 * t && from.y - to.y <= (pad ? bounce : jump);
        });
        if (ok) grew = !!reached.add(to);
      }
    }
    expect(all.filter((s) => !reached.has(s))).toEqual([]);
  });

  it('eggs only ever roll along dry, open ground', () => {
    if (quest !== 'dougie') return;
    for (const egg of data.items) {
      const pools = data.water.filter((w) => w.x + w.w > egg.x && w.x < egg.x + STAGES[stage].eggRollMax + data.tile);
      expect(pools).toEqual([]);
    }
  });

  it('Grabbers have diamonds within reach to nick (so they have a job to do)', () => {
    for (const g of data.grabbers) {
      expect(data.diamonds.some((d) => d.x >= g.minX && d.x <= g.maxX && g.y - d.y < 2 * data.tile)).toBe(true);
    }
  });

  it('Captain Grumbleguts (if here) stands on the ground, away from the start, with room to pace', () => {
    const b = data.boss;
    if (!b) return;
    expect(data.solids.some((s) => s.y === b.y && b.x >= s.x && b.x <= s.x + s.w)).toBe(true);
    expect(Math.abs(b.x - data.start.x)).toBeGreaterThan(10 * data.tile);
    expect(b.maxX - b.minX).toBeGreaterThanOrEqual(6 * data.tile);
  });

  it('power-ups: at most one magic sword, and only after the first level (M4)', () => {
    const magic = data.powerUps.filter((p) => p.kind === 'magic').length;
    expect(magic).toBeLessThanOrEqual(1);
    if (data === LEVELS[0].data) expect(magic).toBe(0);
  });

  it('the ground can be climbed BOTH ways by a plain jump, so you can always go back for something you missed', () => {
    // Walking height per column: the top of the solid stack in that column (blocks all sit on the ground).
    const t = data.tile;
    const cols = Math.round(data.width / t);
    const top = Array.from({ length: cols }, (_, c) => {
      const x = c * t + t / 2;
      // Water counts as a surface: you pop out of it (or swim up), never stuck down there.
      return Math.min(...[...data.solids, ...data.water].filter((s) => x > s.x && x < s.x + s.w).map((s) => s.y));
    });
    const jump = HERO.jumpVelocity ** 2 / (2 * WORLD.gravity);
    const tooHigh: string[] = [];
    for (let c = 0; c + 1 < cols; c++) {
      const rise = Math.abs(top[c] - top[c + 1]); // the same climb is needed going left or right
      // A lower route (tunnel) is fine if a bounce pad down there, near the edge, springs you back up.
      const low = Math.max(top[c], top[c + 1]);
      const edgeX = (c + 1) * t;
      const padOut = data.bouncePads.some((p) => p.y === low && Math.abs(p.x - edgeX) <= 4 * t);
      if (rise > jump && !padOut) tooHigh.push(`cols ${c}-${c + 1}: ${rise}px (jump ${Math.round(jump)}px)`);
    }
    expect(tooHigh).toEqual([]);
  });
});

describe('lower routes', () => {
  it('deepen adds rock under the shallow sections only', () => {
    const out = deepen([['  ', '##'], ['  ', '##', '  ', '##']], 2);
    expect(out[0]).toEqual(['  ', '##', '##', '##']);
    expect(out[1]).toEqual(['  ', '##', '  ', '##']);
  });

  it.each(GROUND_LEVELS.map((l) => l.id))('%s has a secret tunnel full of diamonds, with a bounce pad out at BOTH ends', (id) => {
    const { data } = LEVELS.find((l) => l.id === id)!;
    const surface = (LEVEL.rows - 2) * data.tile;
    const wet = (d: { x: number; y: number }) => data.water.some((w) => d.x >= w.x && d.x <= w.x + w.w && d.y >= w.y && d.y <= w.y + w.h);
    const below = data.diamonds.filter((d) => d.y > surface && !wet(d));
    expect(below.length).toBeGreaterThanOrEqual(15);
    const pads = data.bouncePads.filter((p) => p.y > surface);
    const left = Math.min(...below.map((d) => d.x));
    const right = Math.max(...below.map((d) => d.x));
    expect(pads.some((p) => p.x <= left)).toBe(true);
    expect(pads.some((p) => p.x >= right)).toBe(true);
  });

  it.each(GROUND_LEVELS.map((l) => [l.id, l.data] as const))('%s before its first finish: the holes are ground and nothing below counts', (_id, data) => {
    const locked = lockTunnels(data);
    const surface = (LEVEL.rows - 2) * data.tile;
    expect(data.lids.length).toBeGreaterThan(0);
    expect(locked.lids).toEqual([]);
    const wet = (d: { x: number; y: number }) => data.water.some((w) => d.x >= w.x && d.x <= w.x + w.w && d.y >= w.y && d.y <= w.y + w.h);
    expect([...locked.diamonds, ...locked.powerUps, ...locked.bouncePads].every((p) => p.y <= surface || wet(p))).toBe(true);
    // The walking surface is flat over the holes: every column has ground at the surface.
    const cols = Math.round(data.width / data.tile);
    for (let c = 0; c < cols; c++) {
      const x = c * data.tile + data.tile / 2;
      const bridges = locked.oneWays.filter((o) => o.y === surface); // a bridge at ground level is ground too
      const top = Math.min(...[...locked.solids, ...locked.water, ...bridges].filter((r) => x > r.x && x < r.x + r.w).map((r) => r.y));
      expect(top).toBeLessThanOrEqual(surface);
    }
    // Every diamond left is still there to find, so "all of them" is possible the first time.
    expect(locked.diamonds.length).toBe(data.diamonds.filter((d) => d.y <= surface || wet(d)).length);
  });

  it('withTunnel refuses to put a hole under a baddie', () => {
    const sec = [...Array(10).fill(' '.repeat(30)), '#'.repeat(30), '#'.repeat(30)];
    sec[9] = '   w' + ' '.repeat(26);
    expect(() => withTunnel(sec)).toThrow();
  });
  it('Captain Grumbleguts is only in the Workshop', () => {
    expect(LEVELS.filter((l) => l.data.boss).map((l) => l.id)).toEqual(['L03', 'S2L03', 'S3L03']);
  });
  it.each(['L04', 'S2L04', 'S3L04'])('%s has a loch with a water bubble before it, and diamonds on the bottom to swim for', (id) => {
    const { data } = LEVELS.find((l) => l.id === id)!;
    expect(data.water.length).toBeGreaterThan(0);
    const loch = data.water.reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a));
    const bubble = data.powerUps.find((p) => p.kind === 'water')!;
    expect(bubble.x).toBeLessThan(loch.x);
    const wet = data.diamonds.filter((d) => d.x > loch.x && d.x < loch.x + loch.w && d.y > loch.y);
    expect(wet.length).toBeGreaterThanOrEqual(8);
    // Still there before the tunnels open.
    expect(lockTunnels(data).diamonds.filter((d) => wet.includes(d)).length).toBe(wet.length);
  });

  it.each(['L05', 'S2L05', 'S3L05'])('%s has a fire bubble before Ember', (id) => {
    const { data } = LEVELS.find((l) => l.id === id)!;
    const fire = data.powerUps.find((p) => p.kind === 'fire')!;
    expect(fire.x).toBeLessThan(data.finish.x);
  });
});

describe.each(['L06', 'S2L06', 'S3L06'])('%s Zog\'s Asteroids (space, card 024): Toddler Rules for flying', (id) => {
  const def = LEVELS.find((l) => l.id === id)!;
  const { data } = def;
  /** How close a rock ever gets to a point: its radius, plus its drift up and down, plus the rocket. */
  const sweep = (rock: { x: number; y: number; big: boolean }, p: { x: number; y: number }, extra: number) => {
    const r = (rock.big ? ASTEROIDS.big : ASTEROIDS.small) + extra;
    const dx = Math.abs(p.x - rock.x);
    const dy = Math.max(0, Math.abs(p.y - rock.y) - ASTEROIDS.drift);
    return dx * dx + dy * dy < r * r;
  };

  it('is a flying level with Zog, its star sparks and plenty of rocks and diamonds', () => {
    expect(def.flying).toBe(true);
    expect(def.quest).toBe('zog');
    expect(data.items).toHaveLength(def.stage + 2);
    expect(data.asteroids.length).toBeGreaterThanOrEqual(12);
    expect(data.diamonds.length).toBeGreaterThanOrEqual(80);
    expect(data.baddies).toHaveLength(0); // just rocks: nothing chases you in space
    expect(data.solids).toHaveLength(0);
  });

  it('a drifting rock never sits on a diamond, spark or power-up, so they can always be grabbed (G1)', () => {
    const things = [...data.diamonds, ...data.items, ...data.powerUps];
    const blocked = things.filter((p) => data.asteroids.some((a) => sweep(a, p, DIAMONDS.size / 2 + 6)));
    expect(blocked).toEqual([]);
  });

  it('the start, Zog and his saucer have room around them (no rock bumps you at the start or the end)', () => {
    for (const p of [data.start, data.friend!, data.finish]) {
      expect(data.asteroids.filter((a) => sweep(a, { x: p.x, y: p.y - ROCKET.bodyH / 2 }, ROCKET.bodyW))).toEqual([]);
    }
  });

  it('everything is inside the screen\'s height, so the rocket can fly to all of it', () => {
    for (const p of [...data.diamonds, ...data.items]) {
      expect(p.y).toBeGreaterThan(ROCKET.bodyH / 2);
      expect(p.y).toBeLessThan(data.height - ROCKET.bodyH / 2);
    }
  });
});


describe.each(['L08', 'S2L08', 'S3L08'])('%s The Snowy Mountains (card 027): Toddler Rules for the yeti', (id) => {
  const { data, stage } = LEVELS.find((l) => l.id === id)!;
  const t = data.tile;

  it('is the last level of its stage, with all six friends hiding along the way and the yeti before the flag', () => {
    expect(LEVELS.filter((l) => l.stage === stage).at(-1)!.id).toBe(id);
    expect(data.hiders).toHaveLength(YETI_FRIEND_COUNT);
    for (const h of data.hiders) expect(h.x).toBeLessThan(data.yeti!.x);
    // Room for him to slide back before each extra kick, and still 10 tiles for everyone before the flag.
    const slide = (STAGES[stage].yetiKicks - 1) * YETI.slideBack;
    expect(data.finish.x).toBeGreaterThan(data.yeti!.x + slide + 10 * t);
    expect(data.solids.some((s) => s.y < data.yeti!.y && s.x + s.w > data.yeti!.x && s.x < data.finish.x)).toBe(false);
    expect(LEVELS.filter((l) => l.data.yeti).map((l) => l.id)).toEqual(['L08', 'S2L08', 'S3L08']);
  });

  it('friends and the yeti stand on flat open ground, with nothing in the way of their walls', () => {
    for (const p of [...data.hiders, data.yeti!]) {
      expect(data.solids.some((s) => s.y === p.y && p.x - 2 * t >= s.x && p.x + 3 * t <= s.x + s.w)).toBe(true);
      expect(data.solids.some((s) => s.y < p.y && s.x < p.x + 3 * t && s.x + s.w > p.x - 2 * t)).toBe(false);
      expect([...data.crystals, ...data.bouncePads].some((c) => Math.abs(c.x - p.x) < 4 * t)).toBe(false);
      expect([...data.baddies, ...data.grabbers].some((b) => b.minX - 2 * t < p.x + 3 * t && b.maxX + 2 * t > p.x)).toBe(false);
    }
  });

  it('the ground he rolls snowballs along is flat, with a wall to shelter behind', () => {
    const from = data.yeti!.x - YETI.nearDistance;
    expect(data.solids.some((s) => s.y < data.yeti!.y && s.x + s.w > from && s.x < data.yeti!.x)).toBe(false);
    expect(data.hiders.some((h) => h.x > from)).toBe(true);
  });
});

describe.each([2, 3] as const)('stage %i (cards 028 and 033)', (stage) => {
  const one = LEVELS.slice((stage - 2) * STAGE_SIZE, (stage - 1) * STAGE_SIZE); // the stage before
  const two = LEVELS.slice((stage - 1) * STAGE_SIZE, stage * STAGE_SIZE);
  const foes = (l: (typeof LEVELS)[number]) => l.data.baddies.length + l.data.grabbers.length + l.data.asteroids.length;

  it('brings back the same eight worlds, friends and rides in the same order', () => {
    const look = (l: (typeof LEVELS)[number]) => [l.theme, l.quest, l.flying, l.ride];
    expect(two.map(look)).toEqual(one.map(look));
    expect(two.every((l) => l.stage === stage) && one.every((l) => l.stage === stage - 1)).toBe(true);
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(3 * STAGE_SIZE);
  });

  it.each(two.map((l, i) => [l.id, l, one[i]] as const))('%s is trickier than the stage before: more baddies or rocks, and a bit longer', (_id, hard, easy) => {
    expect(foes(hard)).toBeGreaterThan(foes(easy));
    expect(hard.data.width).toBeGreaterThanOrEqual(easy.data.width);
  });

  it('everything still moves far slower than the heroes run (G1)', () => {
    const s = STAGES[stage];
    const fastest = Math.max(BADDIES.wolf.speed * s.baddiePace, GRABBERS.sneakSpeed * s.grabberPace, BOSS.speed[2] * s.bossPace, s.eggSpeed, s.puffSpeed, s.rollSpeed, HITBACK.pounceSpeed, HITBACK.waveSpeed);
    expect(fastest).toBeLessThanOrEqual(HERO.runSpeed * 0.75);
  });

  it('only stage 3 hits back, and hot rocks are only there', () => {
    expect(STAGES[stage].hitBack).toBe(stage === 3);
    expect(STAGES[1].hitBack).toBe(false);
    expect(two.some((l) => l.data.asteroids.some((a) => a.hot))).toBe(stage === 3);
  });

  it('ground() fills a short section up to 12 rows', () => {
    const sec = ground(['  *  ']);
    expect(sec).toHaveLength(12);
    expect(sec.slice(-3)).toEqual(['  *  ', '#####', '#####']);
  });

  it('withPool cuts a pool with rock below, and refuses to put water under a baddie', () => {
    const sec = withPool(ground(['w     ']), [2, 2]);
    expect(sec.slice(-8)).toEqual(['w     ', '##vv##', '##vv##', '######', '######', '######', '######', '######']);
    expect(() => withPool(ground(['  w   ']), [2, 2])).toThrow();
  });
});
