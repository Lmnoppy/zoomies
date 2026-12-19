import Phaser from 'phaser';
import { drawLantern, setLanternLit } from './Lantern';
import { Wisp } from './Wisp';

/**
 * The friends from docs/GAME_DESIGN.md (greybox art drawn in code), and the thing each one lost.
 * Each friend is a Container with its feet at y = 0 (Wisp floats, so Wisp's is its middle) and a
 * `cheer()` wiggle. Java analogy: a small factory keyed by an enum.
 */
export type FriendId = 'wisp' | 'morag' | 'dougie' | 'ember';

export interface Friend extends Phaser.GameObjects.Container {
  cheer(): void;
}

const INK = 0x1d3557;

export function makeFriend(scene: Phaser.Scene, id: FriendId, x: number, y: number): Friend {
  if (id === 'wisp') return new Wisp(scene, x, y - 70);
  return new GroundFriend(scene, id, x, y);
}

/** Morag, Dougie and Ember stand on the ground and bob gently. */
class GroundFriend extends Phaser.GameObjects.Container implements Friend {
  private readonly core: Phaser.GameObjects.Container;
  private readonly g: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    readonly id: Exclude<FriendId, 'wisp'>,
    x: number,
    y: number,
  ) {
    super(scene, x, y);
    this.g = scene.add.graphics();
    this.core = scene.add.container(0, 0, [this.g]);
    this.add([scene.add.ellipse(0, -2, 90, 14, 0x000000, 0.15), this.core]);
    if (id === 'morag') drawMorag(this.g);
    else if (id === 'dougie') drawDougie(this.g);
    else drawEmber(this.g, true);
    scene.add.existing(this);
    scene.tweens.add({ targets: this.core, scaleY: 1.04, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  cheer(): void {
    this.scene.tweens.add({ targets: this.core, y: -24, duration: 160, yoyo: true, repeat: 1, ease: 'Quad.Out', onComplete: () => this.core.setY(0) });
  }

  /** Ember only: all better! Redraw without the red nose and tissues. */
  getWell(): void {
    this.g.clear();
    drawEmber(this.g, false);
  }
}

function eyes(g: Phaser.GameObjects.Graphics, xs: number[], y: number, r = 7): void {
  for (const x of xs) {
    g.fillStyle(0xffffff, 1).fillCircle(x, y, r);
    g.fillStyle(INK, 1).fillCircle(x + 1.5, y + 1, r * 0.55);
    g.fillStyle(0xffffff, 1).fillCircle(x + 3, y - 2, r * 0.2);
  }
}

/** Big Morag: huge, fluffy, teal, one horn, three eyes. Drawn facing the viewer. */
function drawMorag(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0x2ec4b6, 1);
  // Fluffy outline: lots of overlapping circles round a big body.
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 9) g.fillCircle(Math.cos(a) * 46, -70 + Math.sin(a) * 58, 16);
  g.fillEllipse(0, -70, 100, 124);
  g.fillStyle(0x1f9e93, 1).fillRect(-30, -16, 20, 16).fillRect(10, -16, 20, 16); // feet
  g.fillStyle(0xfff3b0, 1).fillTriangle(-8, -128, 8, -128, 0, -156); // horn
  g.lineStyle(3, INK, 1).strokeTriangle(-8, -128, 8, -128, 0, -156);
  g.fillStyle(0x9ff0e6, 1).fillEllipse(0, -52, 60, 56); // tummy
  eyes(g, [-22, 0, 22], -98, 9);
  g.lineStyle(3, INK, 1).beginPath().arc(0, -76, 14, 0.2, Math.PI - 0.2).strokePath();
  g.fillStyle(0xffafcc, 0.7).fillCircle(-34, -80, 6).fillCircle(34, -80, 6);
}

/** Dougie the Dino: a gentle green long-neck with a tartan bow tie. Facing right. */
function drawDougie(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0x80b918, 1);
  g.fillEllipse(-10, -44, 96, 56); // body
  g.fillTriangle(-50, -50, -50, -30, -96, -26); // tail
  g.fillRect(-40, -24, 16, 24).fillRect(10, -24, 16, 24); // legs
  g.fillStyle(0x80b918, 1).fillRoundedRect(18, -128, 22, 90, 10); // neck
  g.fillEllipse(40, -128, 54, 32); // head
  g.lineStyle(3, INK, 1).strokeEllipse(-10, -44, 96, 56);
  g.fillStyle(0xb5e48c, 1).fillEllipse(-6, -34, 60, 24); // tummy
  g.fillStyle(0x55a630, 1);
  for (const sx of [-40, -22, -4]) g.fillTriangle(sx, -70, sx + 12, -70, sx + 6, -82); // back spots
  eyes(g, [44], -134, 7);
  g.lineStyle(3, INK, 1).beginPath().arc(54, -124, 6, 0.2, Math.PI - 0.6).strokePath();
  g.fillStyle(0xe0559b, 1).fillTriangle(18, -54, 18, -40, 30, -47).fillTriangle(42, -54, 42, -40, 30, -47); // bow tie
}

/** Ember, the little fire dragon. With a cold: red nose and a tissue. Facing left (towards the hero). */
export function drawEmber(g: Phaser.GameObjects.Graphics, poorly: boolean): void {
  g.fillStyle(0xff7b54, 1);
  g.fillEllipse(0, -52, 90, 72); // body
  g.fillTriangle(30, -40, 30, -20, 84, -14); // tail
  g.fillStyle(0xffb26b, 1).fillEllipse(-4, -40, 54, 40); // tummy
  g.fillStyle(0xffd166, 1).fillTriangle(-4, -86, 30, -96, 18, -60).fillTriangle(10, -86, 44, -90, 28, -60); // wings
  g.fillStyle(0xff7b54, 1).fillRect(-30, -22, 18, 22).fillRect(6, -22, 18, 22); // legs
  g.fillCircle(-34, -98, 30); // head
  g.fillStyle(0xffd166, 1).fillTriangle(-50, -122, -42, -142, -36, -122).fillTriangle(-26, -124, -16, -142, -12, -120); // horns
  g.lineStyle(3, INK, 1).strokeCircle(-34, -98, 30);
  eyes(g, [-48, -28], -104, 8);
  g.fillStyle(poorly ? 0xe63946 : 0xff9f7a, 1).fillCircle(-60, -92, poorly ? 8 : 6); // nose (red when poorly)
  if (poorly) {
    g.fillStyle(0xffffff, 1).fillRoundedRect(-30, -72, 22, 18, 4); // tissue in hand
    g.lineStyle(2, INK, 0.6).strokeRoundedRect(-30, -72, 22, 18, 4);
    g.lineStyle(3, INK, 1).beginPath().arc(-40, -80, 6, Math.PI + 0.4, -0.4).strokePath(); // wobbly mouth
  } else {
    g.lineStyle(3, INK, 1).beginPath().arc(-40, -86, 9, 0.2, Math.PI - 0.2).strokePath(); // big smile
  }
}

/* ---------- The lost things (quest items) ---------- */

export type ItemKind = 'lantern' | 'tool' | 'egg' | 'cup';

/** Draw quest item `index` (tools differ by index). `found` items are bright; missing ones pale. */
export function drawItem(scene: Phaser.Scene, kind: ItemKind, x: number, y: number, found: boolean, scale = 1, index = 0): Phaser.GameObjects.Container {
  if (kind === 'lantern') return drawLantern(scene, x, y, found, scale);
  const c = scene.add.container(x, y).setScale(scale);
  const g = scene.add.graphics().setName('art');
  c.add(g);
  paintItem(g, kind, found, index);
  c.setData('item', { kind, index });
  return c;
}

export function setItemFound(c: Phaser.GameObjects.Container, found: boolean): void {
  const info = c.getData('item') as { kind: ItemKind; index: number } | undefined;
  if (!info) return setLanternLit(c, found);
  paintItem(c.getByName('art') as Phaser.GameObjects.Graphics, info.kind, found, info.index);
}

function paintItem(g: Phaser.GameObjects.Graphics, kind: ItemKind, found: boolean, index: number): void {
  g.clear();
  const pale = 0xb8c0d9;
  g.lineStyle(3, INK, 1);
  if (kind === 'egg') {
    g.fillStyle(found ? 0xfff3b0 : pale, 1).fillEllipse(0, 0, 30, 38).strokeEllipse(0, 0, 30, 38);
    g.fillStyle(found ? 0x80b918 : 0x9aa3bd, 1).fillCircle(-6, -6, 4).fillCircle(6, 4, 5).fillCircle(-3, 10, 3);
  } else if (kind === 'cup') {
    // A warm honey-and-lemon drink with steam.
    g.fillStyle(found ? 0xff70a6 : pale, 1).fillRoundedRect(-14, -10, 28, 26, 6).strokeRoundedRect(-14, -10, 28, 26, 6);
    g.lineStyle(4, INK, 1).strokeCircle(16, 2, 7);
    g.fillStyle(found ? 0xffd166 : 0xd0d5e6, 1).fillRect(-11, -8, 22, 6);
    g.lineStyle(3, found ? 0xffffff : 0xd0d5e6, 0.9);
    g.beginPath().arc(-5, -18, 5, Math.PI / 2, -Math.PI / 2, true).strokePath();
    g.beginPath().arc(5, -22, 5, Math.PI / 2, -Math.PI / 2, true).strokePath();
  } else {
    // Morag's tools: hammer, spanner, paintbrush, cog.
    const c = found ? [0xff9f1c, 0x4cc9f0, 0xe0559b, 0xffd166][index % 4] : pale;
    const handle = found ? 0x8d5524 : 0x9aa3bd;
    const t = index % 4;
    if (t === 0) {
      g.fillStyle(handle, 1).fillRect(-3, -6, 6, 26).strokeRect(-3, -6, 6, 26);
      g.fillStyle(c, 1).fillRoundedRect(-16, -18, 32, 14, 4).strokeRoundedRect(-16, -18, 32, 14, 4);
    } else if (t === 1) {
      g.fillStyle(c, 1).fillRect(-4, -12, 8, 30).strokeRect(-4, -12, 8, 30);
      g.fillCircle(0, -16, 11).strokeCircle(0, -16, 11);
      g.fillStyle(0xffffff, 1).fillRect(-4, -28, 8, 12);
    } else if (t === 2) {
      g.fillStyle(handle, 1).fillRect(-3, -2, 6, 22).strokeRect(-3, -2, 6, 22);
      g.fillStyle(0xadb5bd, 1).fillRect(-6, -8, 12, 7);
      g.fillStyle(c, 1).fillTriangle(-7, -8, 7, -8, 0, -26);
    } else {
      g.fillStyle(c, 1);
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) g.fillCircle(Math.cos(a) * 15, Math.sin(a) * 15, 6);
      g.fillCircle(0, 0, 15).strokeCircle(0, 0, 15);
      g.fillStyle(0xffffff, 1).fillCircle(0, 0, 5);
    }
  }
}

/**
 * The building around a friend's door at the finish (drawn behind the door, feet at y = 0, door
 * centred at x = 0 and 120 × 200 px).
 */
export function drawHome(scene: Phaser.Scene, id: FriendId, x: number, y: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y }).setDepth(4);
  g.lineStyle(4, INK, 1);
  if (id === 'wisp') {
    // A little old castle tower: soft lavender stone, battlements, a round window and a tartan banner.
    g.fillStyle(0xb8b0d9, 1).fillRect(-110, -330, 220, 330).strokeRect(-110, -330, 220, 330);
    for (let bx = -110; bx < 110; bx += 44) g.fillStyle(0xb8b0d9, 1).fillRect(bx, -360, 26, 32).strokeRect(bx, -360, 26, 32);
    g.fillStyle(0x9d8fd6, 0.6);
    for (let row = 0; row < 7; row++) for (let col = 0; col < 4; col++) g.fillRoundedRect(-100 + col * 52 + (row % 2) * 24, -320 + row * 44, 40, 14, 5);
    g.fillStyle(0xfff1a8, 1).fillCircle(0, -280, 22).strokeCircle(0, -280, 22);
    g.fillStyle(0xd62828, 1).fillRect(70, -320, 26, 70);
    g.fillStyle(0x2a9d8f, 0.9).fillRect(70, -300, 26, 8).fillRect(80, -320, 6, 70);
  } else if (id === 'morag') {
    // Morag's diamond workshop: a big wooden shed, teal roof, a cog sign and a fat chimney.
    g.fillStyle(0xddb892, 1).fillRect(-140, -250, 280, 250).strokeRect(-140, -250, 280, 250);
    g.lineStyle(2, 0xb08968, 1);
    for (let py = -230; py < 0; py += 30) g.lineBetween(-140, py, 140, py);
    g.lineStyle(4, INK, 1);
    g.fillStyle(0x7f5539, 1).fillRect(80, -360, 36, 90).strokeRect(80, -360, 36, 90);
    g.fillStyle(0x2ec4b6, 1).fillTriangle(-170, -245, 170, -245, 0, -360).strokeTriangle(-170, -245, 170, -245, 0, -360);
    g.fillStyle(0xffd166, 1);
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) g.fillCircle(Math.cos(a) * 26, -300 + Math.sin(a) * 26, 9);
    g.fillCircle(0, -300, 26).strokeCircle(0, -300, 26);
    g.fillStyle(0x9bf6ff, 1).fillPoints([new Phaser.Math.Vector2(0, -314), new Phaser.Math.Vector2(12, -300), new Phaser.Math.Vector2(0, -284), new Phaser.Math.Vector2(-12, -300)], true);
    g.fillStyle(0xfff1a8, 1).fillRect(-120, -200, 44, 44).strokeRect(-120, -200, 44, 44);
  } else if (id === 'dougie') {
    // Dougie's cosy straw hut by the loch, with a big round nest at the front.
    g.fillStyle(0xe9c46a, 1).fillEllipse(0, -120, 300, 270).strokeEllipse(0, -120, 300, 270);
    g.lineStyle(3, 0xc9a227, 1);
    for (let k = -3; k <= 3; k++) g.beginPath().arc(k * 40, -120, 120, -Math.PI * 0.9, -Math.PI * 0.6).strokePath();
    g.fillStyle(0xd4a373, 1).fillEllipse(-130, -10, 120, 36).fillEllipse(130, -10, 120, 36);
    g.lineStyle(3, 0x8d5524, 1).strokeEllipse(-130, -10, 120, 36).strokeEllipse(130, -10, 120, 36);
    g.fillStyle(0xfff3b0, 1).fillEllipse(-140, -24, 22, 28).fillEllipse(-118, -22, 22, 28).fillEllipse(130, -24, 22, 28);
    g.lineStyle(4, INK, 1);
  } else {
    // Ember's cave: a big round rock mound with a warm glow inside and a tartan blanket on top.
    g.fillStyle(0xb56576, 1);
    for (const [bx, by, br] of [[-120, -60, 70], [120, -60, 70], [-70, -170, 90], [70, -170, 90], [0, -230, 90]] as const) g.fillCircle(bx, by, br);
    g.fillRect(-180, -110, 360, 110);
    g.fillStyle(0xc97b84, 1).fillCircle(-80, -200, 30).fillCircle(60, -250, 22);
    g.fillStyle(0x2a9d8f, 1).fillRoundedRect(-60, -330, 120, 30, 8);
    g.fillStyle(0xe0559b, 0.8).fillRect(-60, -320, 120, 6).fillRect(-20, -330, 8, 30).fillRect(20, -330, 8, 30);
  }
  return g;
}
