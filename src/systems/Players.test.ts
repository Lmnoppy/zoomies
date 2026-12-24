import { describe, expect, it } from 'vitest';
import { levelBest, addGems, toNextTreat, treatsFor, addPlayer, highScores, levelPercent, loadPlayers, MAX_PLAYERS, recordLevel, removePlayer, savePlayers, wardrobe, wear, type PlayersData } from './Players';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe('Players', () => {
  it('adds a player with a tidy name and makes them current', () => {
    const d: PlayersData = { players: [] };
    const p = addPlayer(d, '  finn ', 1000)!;
    expect(p.name).toBe('Finn');
    expect(d.current).toBe(p.id);
    expect(addPlayer(d, '!!!')).toBeUndefined();
  });
  it('has a limit, and delete removes only that player', () => {
    const d: PlayersData = { players: [] };
    for (let i = 0; i < MAX_PLAYERS + 2; i++) addPlayer(d, `Kid${'abcdefghij'[i]}`, i);
    expect(d.players.length).toBe(MAX_PLAYERS);
    const gone = d.players[0].id;
    removePlayer(d, gone);
    expect(d.players.some((p) => p.id === gone)).toBe(false);
    expect(d.players.length).toBe(MAX_PLAYERS - 1);
  });
  it('saves and loads, and shrugs off broken data', () => {
    const s = mem();
    const d: PlayersData = { players: [] };
    const p = addPlayer(d, 'Isla')!;
    p.hero = 'islay';
    recordLevel(p, 'L01', { gems: 40, score: 9000, seconds: 70 });
    savePlayers(s, d);
    expect(loadPlayers(s)).toEqual(d);
    s.setItem('zoomies.players.v1', '{oops');
    expect(loadPlayers(s)).toEqual({ players: [] });
    s.setItem('zoomies.players.v1', JSON.stringify({ players: [{ name: 'Ann', hero: 'dragon', levels: { L01: { done: true, bestGems: -3 } } }, { name: '' }] }));
    const odd = loadPlayers(s);
    expect(odd.players.length).toBe(1);
    expect(odd.players[0].hero).toBe('logan'); // unknown hero falls back
    expect(odd.players[0].levels.L01.bestGems).toBe(0);
  });
  it('keeps the bests and says when a level is finished for the first time', () => {
    const p = addPlayer({ players: [] }, 'Finn')!;
    expect(recordLevel(p, 'L02', { gems: 50, score: 8000, seconds: 90 })).toBe(true);
    expect(recordLevel(p, 'L02', { gems: 30, score: 9000, seconds: 120 })).toBe(false);
    expect(p.levels.L02).toEqual({ done: true, bestGems: 50, bestScore: 9000, bestTime: 90 });
  });
  it('level % : finishing is half, the rest grows with diamonds, all of them is 100', () => {
    expect(levelPercent(undefined, 100)).toBe(0);
    expect(levelPercent({ done: true, bestGems: 0, bestScore: 0 }, 100)).toBe(50);
    expect(levelPercent({ done: true, bestGems: 60, bestScore: 0 }, 100)).toBe(80);
    expect(levelPercent({ done: true, bestGems: 99, bestScore: 0 }, 100)).toBe(99);
    expect(levelPercent({ done: true, bestGems: 100, bestScore: 0 }, 100)).toBe(100);
  });
  it('high scores rank everyone, best first', () => {
    const d: PlayersData = { players: [] };
    const a = addPlayer(d, 'Ann')!;
    const b = addPlayer(d, 'Bea')!;
    addPlayer(d, 'Cal');
    a.best = 5000;
    b.best = 12000;
    expect(highScores(d).map((h) => h.name)).toEqual(['Bea', 'Ann', 'Cal']);
  });
  it('a treat every 100 diamonds (trails and hats): the newest of each switches on by itself', () => {
    const p = addPlayer({ players: [] }, 'Finn')!;
    expect(addGems(p, 60)).toEqual([]);
    expect(p.trail).toBeUndefined();
    expect(toNextTreat(p.gemsEver)).toBe(40);
    expect(addGems(p, 250)).toEqual(['mint', 'tammy', 'pink']);
    expect(p.trail).toBe('pink');
    expect(p.hat).toBe('tammy');
    expect(treatsFor(10000).at(-1)).toBe('rainbow');
    expect(toNextTreat(10000)).toBe(0);
    expect(addGems(p, -5)).toEqual([]);
  });
  it('the wardrobe shows every hat and trail, what is unlocked, and the diamonds still to go', () => {
    const p = addPlayer({ players: [] }, 'Finn')!;
    expect(wardrobe(p, 'hat').map((i) => i.unlocked)).toEqual([true, false, false, false, false]);
    addGems(p, 250); // mint and tammy
    expect(wardrobe(p, 'hat').map((i) => [i.id, i.unlocked, i.worn, i.toGo])).toEqual([
      [undefined, true, false, 0], ['tammy', true, true, 0], ['crown', false, false, 150], ['party', false, false, 350], ['wizard', false, false, 550],
    ]);
    expect(wardrobe(p, 'trail').map((i) => i.toGo)).toEqual([0, 0, 50, 250, 450, 650, 750]);
    p.gemsEver = 1000;
    expect([...wardrobe(p, 'hat'), ...wardrobe(p, 'trail')].every((i) => i.unlocked)).toBe(true);
  });
  it('wears only what is unlocked, can take it off again, and the choice is saved', () => {
    const s = mem();
    const d: PlayersData = { players: [] };
    const p = addPlayer(d, 'Finn')!;
    addGems(p, 400); // mint, tammy, pink, crown
    expect(wear(p, 'hat', 'tammy')).toBe(true);
    expect(wear(p, 'hat', 'wizard')).toBe(false);
    expect(wear(p, 'hat', 'mint')).toBe(false); // a trail isn't a hat
    expect(p.hat).toBe('tammy');
    expect(wear(p, 'trail', undefined)).toBe(true);
    savePlayers(s, d);
    expect(loadPlayers(s).players[0].hat).toBe('tammy');
    expect(loadPlayers(s).players[0].trail).toBeUndefined();
  });
  it('a hat already being worn is never locked, even with too few diamonds', () => {
    const p = addPlayer({ players: [] }, 'Finn')!;
    p.hat = 'crown';
    expect(wardrobe(p, 'hat').find((i) => i.id === 'crown')).toEqual({ id: 'crown', unlocked: true, worn: true, toGo: 0 });
  });
  it('level best is the top single go on that level across everyone; total adds every game up', () => {
    const d: PlayersData = { players: [] };
    const a = addPlayer(d, 'Ann')!;
    const b = addPlayer(d, 'Bea')!;
    expect(levelBest(d, 'L01')).toBeUndefined();
    recordLevel(a, 'L01', { gems: 10, score: 9000, seconds: 60 });
    recordLevel(a, 'L01', { gems: 10, score: 8000, seconds: 60 });
    recordLevel(b, 'L01', { gems: 10, score: 12000, seconds: 60 });
    expect(levelBest(d, 'L01')).toEqual({ name: 'Bea', score: 12000 });
    expect(a.scoreEver).toBe(17000);
    expect(highScores(d).find((h) => h.name === 'Ann')!.total).toBe(17000);
  });
  it('players saved before the heroes were renamed keep their hero, scores and hats', () => {
    const old = { players: [{ id: 'a', name: 'Finn', hero: 'm-old', created: 1, levels: { L01: { done: true, bestGems: 9, bestScore: 900 } }, best: 900, hat: 'crown', extras: {} }, { id: 'b', name: 'Amy', hero: 'r-old', created: 2, levels: {}, best: 0, extras: {} }, { id: 'c', name: 'Eve', hero: 'isa', created: 3, levels: {}, best: 0, extras: {} }], current: 'a' };
    const data = loadPlayers({ getItem: () => JSON.stringify(old) });
    expect(data.players.map((p) => p.hero)).toEqual(['islay', 'logan', 'islay']);
    expect(data.players[0].levels.L01.bestScore).toBe(900);
    expect(data.players[0].hat).toBe('crown');
  });

  const load = (players: unknown[], current?: string) => loadPlayers({ getItem: () => JSON.stringify({ players, current }) });
  it('one damaged player never costs the others their progress', () => {
    const d = load([{ name: { toString: 1 } }, null, 7, { id: 'a', name: 'Finn', hero: { toString: 1 }, best: 900 }], 'a');
    expect(d.players.map((p) => p.name)).toEqual(['Finn']);
    expect(d.players[0].best).toBe(900);
    expect(d.players[0].hero).toBe('logan');
    expect(d.current).toBe('a');
  });
  it('a hero named after a built-in object method is not a hero', () => {
    expect(load([{ name: 'Finn', hero: 'toString' }, { name: 'Amy', hero: 'constructor' }]).players.map((p) => p.hero)).toEqual(['logan', 'logan']);
  });
  it('drops a damaged list of stories heard but keeps the other extras', () => {
    const [a, b, c] = load([
      { name: 'Ann', extras: { storiesSeen: 5, keyLessons: true } },
      { name: 'Bea', extras: { storiesSeen: ['L01', 3] } },
      { name: 'Cal', extras: ['x'] },
    ]).players;
    expect(a.extras).toEqual({ keyLessons: true });
    expect(b.extras).toEqual({ storiesSeen: ['L01'] });
    expect(c.extras).toEqual({});
  });
  it('players never share an id, so deleting one keeps the other', () => {
    const d = load([{ id: 'a', name: 'Ann' }, { id: 'a', name: 'Bea' }, { id: 'a', name: 'Cal' }], 'a');
    expect(new Set(d.players.map((p) => p.id)).size).toBe(3);
    removePlayer(d, 'a');
    expect(d.players.map((p) => p.name)).toEqual(['Bea', 'Cal']);
  });
  it('a saved level called __proto__ is ignored', () => {
    const d = loadPlayers({ getItem: () => '{"players":[{"name":"Ann","levels":{"__proto__":{"done":true}}}]}' });
    expect(Object.getPrototypeOf(d.players[0].levels)).toBe(Object.prototype);
  });
  it('capitalises whole letters, even rare ones', () => {
    expect(addPlayer({ players: [] }, '\u{10428}a')!.name).toBe('\u{10400}a');
  });
});
