import { describe, expect, it } from 'vitest';
import { levelBest, addGems, toNextTreat, treatsFor, addPlayer, highScores, levelPercent, loadPlayers, MAX_PLAYERS, recordLevel, removePlayer, savePlayers, type PlayersData } from './Players';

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
    const old = { players: [{ id: 'a', name: 'Finn', hero: 'islay', created: 1, levels: { L01: { done: true, bestGems: 9, bestScore: 900 } }, best: 900, hat: 'crown', extras: {} }, { id: 'b', name: 'Amy', hero: 'logan', created: 2, levels: {}, best: 0, extras: {} }, { id: 'c', name: 'Eve', hero: 'isa', created: 3, levels: {}, best: 0, extras: {} }], current: 'a' };
    const data = loadPlayers({ getItem: () => JSON.stringify(old) });
    expect(data.players.map((p) => p.hero)).toEqual(['islay', 'logan', 'islay']);
    expect(data.players[0].levels.L01.bestScore).toBe(900);
    expect(data.players[0].hat).toBe('crown');
  });
});

