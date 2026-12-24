import Phaser from 'phaser';
import { drawLantern, setLanternLit } from './Lantern';
import { Wisp } from './Wisp';
import { starPoints } from './shapes';
import { storyImage, type StoryArtKey } from './storyArt';

/**
 * The friends from docs/GAME_DESIGN.md (greybox art drawn in code), and the thing each one lost.
 * Each friend is a Container with its feet at y = 0 (Wisp floats, so Wisp's is its middle) and a
 * `cheer()` wiggle. Java analogy: a small factory keyed by an enum.
 */
export type FriendId = 'wisp' | 'morag' | 'dougie' | 'ember' | 'zog' | 'clover';

export interface Friend extends Phaser.GameObjects.Container {
  cheer(): void;
  /** Ember only: her cold is gone. */
  getWell?(): void;
}

/** Each friend's picture when all is well (Ember without her sniffle). */
export const FRIEND_ART: Record<FriendId, StoryArtKey> = { wisp: 'wisp', morag: 'morag', dougie: 'dougie', ember: 'dragon-well', zog: 'zog', clover: 'clover' };

const INK = 0x1d3557;

export function makeFriend(scene: Phaser.Scene, id: FriendId, x: number, y: number): Friend {
  if (id === 'wisp') return new Wisp(scene, x, y - 70);
  return new GroundFriend(scene, id, x, y);
}

/** How big each storyboard picture is drawn (px square). */
const FRIEND_BOX = { morag: 175, dougie: 180, ember: 180, zog: 170, clover: 160 } as const;

/**
 * Morag, Dougie and Ember stand on the ground and bob gently. Pictures come from the storyboard (A4),
 * facing left towards the hero arriving.
 */
class GroundFriend extends Phaser.GameObjects.Container implements Friend {
  private readonly core: Phaser.GameObjects.Container;
  private readonly pic: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    readonly id: Exclude<FriendId, 'wisp'>,
    x: number,
    y: number,
  ) {
    super(scene, x, y);
    this.pic = storyImage(scene, id === 'ember' ? 'dragon' : id, 0, 0, FRIEND_BOX[id]).setFlipX(false);
    this.core = scene.add.container(0, 0, [this.pic]);
    this.add([scene.add.ellipse(0, -2, 110, 14, 0x000000, 0.18), this.core]);
    scene.add.existing(this);
    scene.tweens.add({ targets: this.core, scaleY: 1.04, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  cheer(): void {
    this.scene.tweens.add({ targets: this.core, y: -24, duration: 160, yoyo: true, repeat: 1, ease: 'Quad.Out', onComplete: () => this.core.setY(0) });
  }

  /** Ember only: all better! No more sniffle. */
  getWell(): void {
    if (this.id === 'ember') this.pic.setTexture('art-dragon-well');
  }
}

/* ---------- The lost things (quest items) ---------- */

export type ItemKind = 'lantern' | 'tool' | 'egg' | 'cup' | 'spark' | 'bunny';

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
  const info = c.getData('item') as { kind: Exclude<ItemKind, 'lantern'>; index: number } | undefined;
  if (!info) return setLanternLit(c, found);
  paintItem(c.getByName('art') as Phaser.GameObjects.Graphics, info.kind, found, info.index);
}

type ItemPainter = (g: Phaser.GameObjects.Graphics, found: boolean, index: number) => void;

const PALE = 0xb8c0d9;

/** One painter per kind of lost thing (lanterns have their own file). */
const PAINT_ITEM: Record<Exclude<ItemKind, 'lantern'>, ItemPainter> = {
  bunny(g, found, index) {
    // Clover's baby bunnies (card 025): a wee round bunny with long ears, sitting up.
    const fur = found ? [0xf6ead8, 0xd9c2a5, 0xffffff, 0xc9a27e][index % 4] : PALE;
    g.fillStyle(fur, 1).fillEllipse(-7, -22, 9, 24).fillEllipse(7, -22, 9, 24);
    g.strokeEllipse(-7, -22, 9, 24).strokeEllipse(7, -22, 9, 24);
    g.fillStyle(found ? 0xffb3c7 : 0xd0d5e6, 1).fillEllipse(-7, -22, 4, 15).fillEllipse(7, -22, 4, 15);
    g.fillStyle(fur, 1).fillEllipse(0, 4, 34, 28).strokeEllipse(0, 4, 34, 28);
    g.fillStyle(fur, 1).fillCircle(0, -6, 13).strokeCircle(0, -6, 13);
    g.fillStyle(INK, 1).fillCircle(-5, -8, 2.5).fillCircle(5, -8, 2.5);
    g.fillStyle(0xff8fab, 1).fillCircle(0, -3, 2.5);
  },
  spark(g, found) {
    // Zog's star sparks (card 024): a fat glowing star with a soft halo.
    if (found) g.fillStyle(0xfff3a0, 0.35).fillCircle(0, 0, 24);
    const pts = starPoints(0, 0, 19, 8);
    g.fillStyle(found ? 0xffd166 : PALE, 1).fillPoints(pts, true);
    g.lineStyle(3, INK, 1).strokePoints(pts, true);
    g.fillStyle(0xffffff, found ? 0.9 : 0.5).fillCircle(-4, -5, 3);
  },
  egg(g, found) {
    g.fillStyle(found ? 0xfff3b0 : PALE, 1).fillEllipse(0, 0, 30, 38).strokeEllipse(0, 0, 30, 38);
    g.fillStyle(found ? 0x80b918 : 0x9aa3bd, 1).fillCircle(-6, -6, 4).fillCircle(6, 4, 5).fillCircle(-3, 10, 3);
  },
  cup(g, found) {
    // A warm honey-and-lemon drink with steam.
    g.fillStyle(found ? 0xff70a6 : PALE, 1).fillRoundedRect(-14, -10, 28, 26, 6).strokeRoundedRect(-14, -10, 28, 26, 6);
    g.lineStyle(4, INK, 1).strokeCircle(16, 2, 7);
    g.fillStyle(found ? 0xffd166 : 0xd0d5e6, 1).fillRect(-11, -8, 22, 6);
    g.lineStyle(3, found ? 0xffffff : 0xd0d5e6, 0.9);
    g.beginPath().arc(-5, -18, 5, Math.PI / 2, -Math.PI / 2, true).strokePath();
    g.beginPath().arc(5, -22, 5, Math.PI / 2, -Math.PI / 2, true).strokePath();
  },
  tool(g, found, index) {
    // Morag's tools: hammer, spanner, paintbrush, cog.
    const c = found ? [0xff9f1c, 0x4cc9f0, 0xe0559b, 0xffd166][index % 4] : PALE;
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
  },
};

function paintItem(g: Phaser.GameObjects.Graphics, kind: Exclude<ItemKind, 'lantern'>, found: boolean, index: number): void {
  g.clear().lineStyle(3, INK, 1);
  PAINT_ITEM[kind](g, found, index);
}

/** One painter per friend's home. */
const PAINT_HOME: Record<FriendId, (g: Phaser.GameObjects.Graphics) => void> = {
  wisp(g) {
    // A little old castle tower: soft lavender stone, battlements, a round window and a tartan banner.
    g.fillStyle(0xb8b0d9, 1).fillRect(-110, -330, 220, 330).strokeRect(-110, -330, 220, 330);
    for (let bx = -110; bx < 110; bx += 44) g.fillStyle(0xb8b0d9, 1).fillRect(bx, -360, 26, 32).strokeRect(bx, -360, 26, 32);
    g.fillStyle(0x9d8fd6, 0.6);
    for (let row = 0; row < 7; row++) for (let col = 0; col < 4; col++) g.fillRoundedRect(-100 + col * 52 + (row % 2) * 24, -320 + row * 44, 40, 14, 5);
    g.fillStyle(0xfff1a8, 1).fillCircle(0, -280, 22).strokeCircle(0, -280, 22);
    g.fillStyle(0xd62828, 1).fillRect(70, -320, 26, 70);
    g.fillStyle(0x2a9d8f, 0.9).fillRect(70, -300, 26, 8).fillRect(80, -320, 6, 70);
  },
  morag(g) {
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
  },
  dougie(g) {
    // Dougie's cosy straw hut by the loch, with a big round nest at the front.
    g.fillStyle(0xe9c46a, 1).fillEllipse(0, -120, 300, 270).strokeEllipse(0, -120, 300, 270);
    g.lineStyle(3, 0xc9a227, 1);
    for (let k = -3; k <= 3; k++) g.beginPath().arc(k * 40, -120, 120, -Math.PI * 0.9, -Math.PI * 0.6).strokePath();
    g.fillStyle(0xd4a373, 1).fillEllipse(-130, -10, 120, 36).fillEllipse(130, -10, 120, 36);
    g.lineStyle(3, 0x8d5524, 1).strokeEllipse(-130, -10, 120, 36).strokeEllipse(130, -10, 120, 36);
    g.fillStyle(0xfff3b0, 1).fillEllipse(-140, -24, 22, 28).fillEllipse(-118, -22, 22, 28).fillEllipse(130, -24, 22, 28);
    g.lineStyle(4, INK, 1);
  },
  clover(g) {
    // Clover's burrow: a round grassy hill with a round wooden door, flowers, and a big tree beside it.
    g.fillStyle(0x7f5539, 1).fillRect(150, -330, 34, 330).strokeRect(150, -330, 34, 330);
    g.fillStyle(0x2c7a3a, 1).fillCircle(167, -360, 80).fillCircle(110, -320, 55).fillCircle(225, -320, 55);
    g.fillStyle(0x4cbf62, 1).fillCircle(150, -380, 45).fillCircle(200, -350, 35);
    // A half-dome hill sitting on the ground.
    g.fillStyle(0x6cc24a, 1).beginPath().arc(0, 0, 175, Math.PI, 0, false).closePath().fillPath();
    g.lineStyle(4, INK, 1).beginPath().arc(0, 0, 175, Math.PI, 0, false).strokePath();
    g.fillStyle(0x8fe388, 0.8).fillEllipse(-50, -120, 140, 46);
    for (const [fx, fy, c] of [[-120, -40, 0xff8fab], [-90, -80, 0xffd166], [110, -60, 0xc58cff], [130, -20, 0xff8fab], [-140, -10, 0xffffff]] as const) {
      g.fillStyle(c, 1).fillCircle(fx, fy, 7);
      g.fillStyle(0xffd166, 1).fillCircle(fx, fy, 2.5);
    }
  },
  zog(g) {
    // Zog's wee flying saucer, parked on a big flat space rock: a silver dish, a glass dome and a
    // ring of lights. The door sits in the middle of the dish (drawn by the quest runner).
    g.fillStyle(0x6e6888, 1).fillEllipse(0, 30, 420, 120).strokeEllipse(0, 30, 420, 120);
    g.fillStyle(0x9a94b8, 1).fillEllipse(0, 6, 400, 60);
    g.fillStyle(0x4a4462, 0.6).fillCircle(-120, 40, 14).fillCircle(90, 52, 10);
    g.lineStyle(4, INK, 1);
    g.fillStyle(0xbfe9ff, 0.5).fillEllipse(0, -250, 200, 170).strokeEllipse(0, -250, 200, 170);
    g.fillStyle(0xffffff, 0.6).fillEllipse(-40, -290, 50, 22);
    g.fillStyle(0xc4cbe0, 1).fillEllipse(0, -150, 400, 150).strokeEllipse(0, -150, 400, 150);
    g.fillStyle(0x8d99ae, 1).fillEllipse(0, -112, 300, 60).strokeEllipse(0, -112, 300, 60);
    // Three wee legs standing on the rock.
    for (const lx of [-120, 0, 120]) g.fillStyle(0x8d99ae, 1).fillRect(lx - 8, -96, 16, 80).strokeRect(lx - 8, -96, 16, 80);
    for (let i = 0; i < 7; i++) g.fillStyle([0xffd166, 0xff8fab, 0x7ef0ff][i % 3], 1).fillCircle(-165 + i * 55, -150, 10).strokeCircle(-165 + i * 55, -150, 10);
  },
  ember(g) {
    // Ember's cave: a big round rock mound with a warm glow inside and a tartan blanket on top.
    g.fillStyle(0xb56576, 1);
    for (const [bx, by, br] of [[-120, -60, 70], [120, -60, 70], [-70, -170, 90], [70, -170, 90], [0, -230, 90]] as const) g.fillCircle(bx, by, br);
    g.fillRect(-180, -110, 360, 110);
    g.fillStyle(0xc97b84, 1).fillCircle(-80, -200, 30).fillCircle(60, -250, 22);
    g.fillStyle(0x2a9d8f, 1).fillRoundedRect(-60, -330, 120, 30, 8);
    g.fillStyle(0xe0559b, 0.8).fillRect(-60, -320, 120, 6).fillRect(-20, -330, 8, 30).fillRect(20, -330, 8, 30);
  },
};

/**
 * The building around a friend's door at the finish (drawn behind the door, feet at y = 0, door
 * centred at x = 0 and 120 × 200 px).
 */
export function drawHome(scene: Phaser.Scene, id: FriendId, x: number, y: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y }).setDepth(4);
  g.lineStyle(4, INK, 1);
  PAINT_HOME[id](g);
  return g;
}
