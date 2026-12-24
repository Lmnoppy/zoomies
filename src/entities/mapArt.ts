import Phaser from 'phaser';
import { STORYBOARD_EXTRAS as X } from '../config/palette';
import { MAP, THEMES, VIEW } from '../config/tuning';
import type { Theme } from '../levels';
import { seeded } from '../systems/Backdrop';
import { alongRoad, type Spot } from '../systems/mapPath';
import { drawPot, HEAD } from './Baddie';
import { drawHome, type FriendId } from './Friends';
import { storyImage, type StoryArtKey } from './storyArt';

/**
 * The picture map of the planet (card 032), drawn in code (A1): a patch of land for each level in that
 * level's own ground colours, the road, and a wee place on each patch (the friends' real homes, small).
 */

const INK = 0x1d3557;
type G = Phaser.GameObjects.Graphics;
const V = (x: number, y: number) => new Phaser.Math.Vector2(x, y);

/** Who lives in each place, and the home from the end of their level (Ember has her whole volcano instead). */
const WHO: Record<Theme, { art: StoryArtKey; home?: Exclude<FriendId, 'ember'> }> = {
  meadow: { art: 'wolf' }, caves: { art: 'wisp', home: 'wisp' }, workshop: { art: 'morag', home: 'morag' },
  hills: { art: 'dougie', home: 'dougie' }, volcano: { art: 'dragon-well' },
  space: { art: 'zog', home: 'zog' }, forest: { art: 'clover', home: 'clover' }, snow: { art: 'yeti' },
};

/** Where each home sits in its place, and how small. */
const HOME_AT: Record<Exclude<FriendId, 'ember'>, { x: number; y: number; scale: number }> = {
  wisp: { x: -20, y: 0, scale: 0.29 }, morag: { x: -20, y: 0, scale: 0.3 }, dougie: { x: -14, y: 0, scale: 0.34 },
  zog: { x: -14, y: -8, scale: 0.29 }, clover: { x: -26, y: 0, scale: 0.26 },
};

const horizonAt = (x: number) => MAP.horizon + 9 * Math.sin(x / 150) + 5 * Math.sin(x / 57 + 1);

export interface Road {
  points: readonly Spot[];
  /** The stretch to draw, as places along `points`. */
  from: number;
  to: number;
}

export function drawMapLand(scene: Phaser.Scene, themes: Theme[], road: Road): void {
  const g = scene.add.graphics().setDepth(-60);
  const { width: W, height: H } = VIEW;
  const hills: Phaser.Math.Vector2[] = [];
  for (let x = -20; x <= W + 20; x += 20) hills.push(V(x, horizonAt(x)));
  g.fillStyle(THEMES.meadow.ground, 1).fillPoints([...hills, V(W + 20, H + 10), V(-20, H + 10)], true);
  g.lineStyle(8, THEMES.meadow.top, 1).strokePoints(hills);

  // A patch of each level's land, the ones at the back first.
  const order = themes.map((_, i) => i).sort((a, b) => MAP.stops[a].y - MAP.stops[b].y);
  for (const i of order) patch(g, themes[i], i);
  drawRoad(g, road);
  for (const i of order) scatter(g, themes[i], i, road);

  // The sea along the bottom, and a compass, because every good map has one.
  const shore: Phaser.Math.Vector2[] = [];
  for (let x = -20; x <= W + 20; x += 20) shore.push(V(x, 706 + 4 * Math.sin(x / 38)));
  g.fillStyle(0x4cc9f0, 1).fillPoints([...shore, V(W + 20, H + 10), V(-20, H + 10)], true);
  g.lineStyle(4, 0xffffff, 0.8).strokePoints(shore);
  compass(g, 1216, 652);
}

const isBack = (i: number) => i % 2 === 1;

function patch(g: G, theme: Theme, i: number): void {
  const { x } = MAP.stops[i];
  const back = isBack(i);
  const cy = back ? 370 : 602;
  const pts: Phaser.Math.Vector2[] = [];
  for (let k = 0; k < 40; k++) {
    const a = (k / 40) * Math.PI * 2;
    const r = 1 + 0.07 * Math.sin(a * 3 + i * 1.7) + 0.05 * Math.sin(a * 5 + i);
    const px = x + Math.cos(a) * 112 * r;
    pts.push(V(px, Math.max(cy + Math.sin(a) * (back ? 122 : 128) * r, horizonAt(px))));
  }
  const look = THEMES[theme];
  g.fillStyle(theme === 'forest' ? 0x3e8f4f : look.ground, 1).fillPoints(pts, true);
  g.lineStyle(5, look.top, 0.75).strokePoints(pts, true, true);
}

/** The road as one ribbon: a dark edge, sand, and pale dashes along the middle. */
function drawRoad(g: G, road: Road): void {
  const ribbon = (from: number, to: number, w: number) => {
    const [left, right]: Phaser.Math.Vector2[][] = [[], []];
    const n = Math.max(2, Math.ceil((to - from) * 24));
    for (let k = 0; k <= n; k++) {
      const t = from + ((to - from) * k) / n;
      const p = alongRoad(road.points, t);
      const [a, b] = [alongRoad(road.points, t - 0.01), alongRoad(road.points, t + 0.01)];
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const [nx, ny] = [(-(b.y - a.y) / len) * w * 0.5, ((b.x - a.x) / len) * w * 0.5];
      left.push(V(p.x + nx, p.y + ny));
      right.push(V(p.x - nx, p.y - ny));
    }
    g.fillPoints([...left, ...right.reverse()], true);
  };
  g.fillStyle(0x8a5a3a, 1);
  ribbon(road.from, road.to, MAP.roadWidth + 8);
  g.fillStyle(0xf2d6a2, 1);
  ribbon(road.from, road.to, MAP.roadWidth);
  g.fillStyle(0xffffff, 0.9);
  for (let t = road.from + 0.05; t < road.to - 0.05; t += 0.125) ribbon(t, t + 0.055, 5);
}

/** Wee details on a patch, kept clear of the road, the place and its label. */
function scatter(g: G, theme: Theme, i: number, road: Road): void {
  const rnd = seeded(101 + i * 37);
  const { x: sx, y: sy } = MAP.stops[i];
  const back = isBack(i);
  let left = 7;
  for (let tries = 0; tries < 60 && left > 0; tries++) {
    const x = sx + (rnd() - 0.5) * 190;
    const y = back ? 292 + rnd() * 170 : 500 + rnd() * 190;
    const inPlace = Math.abs(x - sx) < 84 && (back ? y < sy + 72 : y > sy + 40);
    if (inPlace || y < horizonAt(x) + 14 || x < 12 || x > VIEW.width - 100) continue;
    let near = false;
    for (let t = i; t <= i + 2 && !near; t += 0.05) {
      const p = alongRoad(road.points, t);
      near = Math.hypot(p.x - x, p.y - y) < 36;
    }
    if (near) continue;
    DETAIL[theme](g, x, y, left);
    left--;
  }
}

function flower(g: G, x: number, y: number, colour: number): void {
  g.lineStyle(2, X.stem, 1).lineBetween(x, y, x, y - 9);
  g.fillStyle(colour, 1).fillCircle(x - 3, y - 11, 3).fillCircle(x + 3, y - 11, 3).fillCircle(x, y - 14, 3);
  g.fillStyle(X.gold, 1).fillCircle(x, y - 11, 2);
}
function tree(g: G, x: number, y: number, s: number): void {
  g.fillStyle(0x6b4a3a, 1).fillRect(x - 3 * s, y - 14 * s, 6 * s, 14 * s);
  g.fillStyle(0x2c7a3a, 1).fillCircle(x, y - 26 * s, 15 * s).fillCircle(x - 10 * s, y - 18 * s, 9 * s).fillCircle(x + 10 * s, y - 18 * s, 9 * s);
  g.fillStyle(0xffffff, 0.15).fillCircle(x - 5 * s, y - 31 * s, 6 * s);
}
function pine(g: G, x: number, y: number): void {
  g.fillStyle(0x6b4a3a, 1).fillRect(x - 2, y - 6, 4, 6);
  g.fillStyle(0x23466e, 1).fillTriangle(x - 12, y - 5, x + 12, y - 5, x, y - 24).fillTriangle(x - 9, y - 16, x + 9, y - 16, x, y - 33);
  g.fillStyle(0xffffff, 1).fillTriangle(x - 4, y - 26, x + 4, y - 26, x, y - 34);
}
function pebble(g: G, x: number, y: number, colour: number): void {
  g.fillStyle(colour, 1).fillEllipse(x, y, 16, 9);
  g.fillStyle(0xffffff, 0.3).fillEllipse(x - 3, y - 2, 6, 3);
}
function crystal(g: G, x: number, y: number, s: number, colour: number): void {
  g.fillStyle(colour, 1).fillPoints([V(x - 6 * s, y), V(x - 7 * s, y - 14 * s), V(x, y - 26 * s), V(x + 7 * s, y - 14 * s), V(x + 6 * s, y)], true);
  g.fillStyle(0xffffff, 0.45).fillPoints([V(x - 5 * s, y - 2 * s), V(x - 5 * s, y - 13 * s), V(x, y - 23 * s), V(x - 1 * s, y - 2 * s)], true);
}

const DETAIL: Record<Theme, (g: G, x: number, y: number, k: number) => void> = {
  meadow: (g, x, y, k) => flower(g, x, y, [X.flower, 0xff8fab, 0xffffff][k % 3]),
  hills: (g, x, y, k) => (k % 3 ? flower(g, x, y, 0xffffff) : tree(g, x, y, 0.8)),
  forest: (g, x, y, k) => (k % 3 ? tree(g, x, y, 0.9) : flower(g, x, y, 0xff8fab)),
  caves: (g, x, y, k) => crystal(g, x, y, 0.75, X.crystals[k % 3]),
  workshop: (g, x, y, k) => (k % 2 ? pebble(g, x, y, 0x9a94b8) : tree(g, x, y, 0.8)),
  volcano: (g, x, y, k) => {
    if (k % 2) return pebble(g, x, y, 0x3a1a22);
    g.fillStyle(0xff7a2e, 1).fillEllipse(x, y, 26, 11);
    g.fillStyle(0xffd27a, 1).fillEllipse(x, y, 15, 6);
  },
  space: (g, x, y) => {
    g.fillStyle(0x2a2440, 0.6).fillEllipse(x, y, 26, 12);
    g.lineStyle(2, 0x9a94b8, 1).strokeEllipse(x, y, 26, 12);
  },
  snow: (g, x, y) => pine(g, x, y),
};

function compass(g: G, x: number, y: number): void {
  g.fillStyle(X.hudPill, 0.72).fillCircle(x, y, 34).lineStyle(3, X.gold, 1).strokeCircle(x, y, 34);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 - Math.PI / 2;
    const tip = V(x + Math.cos(a) * 27, y + Math.sin(a) * 27);
    const side = (d: number) => V(x + Math.cos(a + d) * 9, y + Math.sin(a + d) * 9);
    g.fillStyle(k === 0 ? 0xff8ac0 : 0xffffff, 1).fillPoints([tip, side(Math.PI / 4), V(x, y)], true);
    g.fillStyle(k === 0 ? 0xe0559b : 0xc4cbe0, 1).fillPoints([tip, side(-Math.PI / 4), V(x, y)], true);
  }
}

/** The land behind each home, its foot at y = 0. */
const SCENERY: Record<Theme, (g: G) => void> = {
  meadow(g) {
    // The start of the adventure: a giant spotty mushroom, and Scotland's flag.
    g.fillStyle(0xffffff, 1).fillRect(-62, -104, 5, 104).lineStyle(2, INK, 1).strokeRect(-62, -104, 5, 104);
    g.fillStyle(0x005eb8, 1).fillRect(-57, -102, 45, 30);
    g.lineStyle(5, 0xffffff, 1).lineBetween(-57, -102, -12, -72).lineBetween(-57, -72, -12, -102);
    g.lineStyle(2, INK, 1).strokeRect(-57, -102, 45, 30);
    g.fillStyle(0xfff3e0, 1).fillRoundedRect(-24, -34, 24, 34, 8).strokeRoundedRect(-24, -34, 24, 34, 8);
    g.fillStyle(0xff70a6, 1).fillEllipse(-12, -38, 76, 34).strokeEllipse(-12, -38, 76, 34);
    g.fillStyle(0xffffff, 1).fillCircle(-32, -40, 5).fillCircle(-10, -46, 6).fillCircle(12, -38, 5);
  },
  caves(g) {
    // A rocky mound with crystals round the castle.
    g.fillStyle(THEMES.caves.block, 1).fillPoints([V(-78, 0), V(-66, -46), V(-40, -72), V(6, -84), V(42, -56), V(72, -30), V(80, 0)], true);
    crystal(g, -62, 2, 1.3, X.crystals[0]);
    crystal(g, 26, -44, 1.1, X.crystals[2]);
  },
  workshop(g) {
    g.fillStyle(THEMES.workshop.block, 1).fillTriangle(-84, 0, 26, 0, -40, -88).fillTriangle(-10, 0, 86, 0, 40, -104);
    g.fillStyle(0xe2c6ff, 1).fillTriangle(27, -75, 53, -75, 40, -104);
  },
  hills(g) {
    const hump = (x: number, w: number, h: number) =>
      g.fillPoints(Array.from({ length: 21 }, (_, k) => V(x - Math.cos((k / 20) * Math.PI) * w / 2, -Math.sin((k / 20) * Math.PI) * h)), true);
    g.fillStyle(0x2a9d8f, 1);
    hump(-46, 84, 50);
    hump(36, 100, 68);
    // Dougie's loch.
    g.fillStyle(0x4cc9f0, 1).fillEllipse(-52, 10, 76, 22);
    g.fillStyle(0xffffff, 0.7).fillEllipse(-62, 7, 26, 3).fillEllipse(-40, 13, 18, 3);
  },
  volcano(g) {
    g.fillStyle(0x4a1f2a, 1).fillPoints([V(-74, 0), V(-18, -106), V(24, -106), V(80, 0)], true);
    g.fillStyle(0xff9d3d, 1).fillEllipse(3, -106, 42, 13);
    g.fillStyle(0xff7a2e, 1).fillPoints([V(-8, -104), V(12, -104), V(10, -72), V(20, -50), V(8, -58), V(0, -80)], true);
  },
  space(g) {
    g.fillStyle(0x2a2440, 0.55).fillEllipse(-14, 0, 150, 26);
  },
  forest(g) {
    tree(g, -70, 0, 1.5);
    tree(g, 40, -14, 1.7);
    tree(g, 70, -4, 1.3);
  },
  snow(g) {
    const peak = (x: number, w: number, h: number, rock: number) => {
      const k = w / 2 / h;
      g.fillStyle(rock, 1).fillTriangle(x - w / 2, 0, x + w / 2, 0, x, -h);
      g.fillStyle(0xf3edff, 1).fillPoints([V(x, -h), V(x + 40 * k, -h + 40), V(x + 16 * k, -h + 32), V(x, -h + 46), V(x - 18 * k, -h + 32), V(x - 40 * k, -h + 40)], true);
    };
    peak(34, 104, 112, 0x5a5f8a);
    peak(-24, 124, 146, 0x3e4a86);
  },
};

/** One level's place, its foot at (x, y): scenery, the friend's home, and who you'll meet there. */
export function drawPlace(scene: Phaser.Scene, theme: Theme, x: number, y: number, stage: number): Phaser.GameObjects.Container {
  const land = scene.add.graphics();
  SCENERY[theme](land);
  const parts: Phaser.GameObjects.GameObject[] = [land];
  const { art, home } = WHO[theme];
  if (home) {
    const at = HOME_AT[home];
    parts.push(drawHome(scene, home, at.x, at.y).setScale(at.scale));
  }
  const box = 76;
  const who = storyImage(scene, art, 48, 6, box);
  parts.push(who);
  if (stage > 1 && theme === 'meadow') {
    // From stage 2 on the baddies wear Morag's cooking pots.
    const k = box / 90;
    const pot = scene.add.graphics({ x: 48 + HEAD.wolf.x * k, y: 6 + HEAD.wolf.y * k }).setScale(HEAD.wolf.scale * k);
    drawPot(pot);
    parts.push(pot);
  }
  return scene.add.container(x, y, parts);
}
