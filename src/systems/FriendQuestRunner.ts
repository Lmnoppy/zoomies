import Phaser from 'phaser';
import { EGGS, EMBER, WISP, type StageRules } from '../config/tuning';
import { drawHome, drawItem, makeFriend, setItemFound, type Friend, type FriendId, type ItemKind } from '../entities/Friends';
import type { LevelData, Point } from '../levels/parseLevel';
import { FetchQuest } from './FetchQuest';
import type { Sfx } from './Sfx';

/** How each friend's quest looks and behaves. */
interface QuestStyle {
  item: ItemKind;
  /** Wisp floats after you. The others show what they need, then hurry home to wait for you. */
  follows: boolean;
  /** Starting dimness of the level (Wisp's caves brighten with each lantern). 0 = none. */
  dim: number;
  /** Home colours: wall, roof/arch, lit inside. */
  home: [number, number, number];
}

const STYLES: Record<FriendId, QuestStyle> = {
  wisp: { item: 'lantern', follows: true, dim: WISP.startDim, home: [0x6d597a, 0x4a3d80, 0xfff1a8] },
  morag: { item: 'tool', follows: false, dim: 0, home: [0x2ec4b6, 0x7f5539, 0xfff1a8] },
  dougie: { item: 'egg', follows: false, dim: 0, home: [0xddb892, 0x80b918, 0xfff3b0] },
  ember: { item: 'cup', follows: false, dim: 0, home: [0xc8553d, 0x8c3a2b, 0xffd166] },
  clover: { item: 'bunny', follows: false, dim: 0, home: [0xb08968, 0x7f5539, 0xfff3b0] },
  zog: { item: 'spark', follows: false, dim: 0, home: [0x8d99ae, 0x3ec9b0, 0xfff3a0] },
};

interface Item {
  view: Phaser.GameObjects.Container;
  glow: Phaser.GameObjects.Arc;
  pos: Point;
  /** Eggs: where it rolls to, and whether it is rolling. */
  rollTo?: number;
  rolling?: boolean;
}

/**
 * A friend's fetch quest (cards 004 and 007): the friend, the lost things, the corner slots, the
 * friend's home at the finish, and the picture bubble ("find these, then come home", G5).
 *  - Wisp (lanterns) floats after you; the cave brightens with each lantern.
 *  - Morag (tools) and Ember (warm drinks) hurry home and wait for you there.
 *  - Dougie (eggs): the eggs roll away when you get close, and stop to wait (G1).
 *  - Ember sneezes soapy bubbles from home until she gets her drinks (no fire: the developer's call).
 *    Touching one just pops it with a little boing; nothing is lost.
 * The rules live in FetchQuest (tested); this class draws and reacts.
 */
export class FriendQuestRunner {
  readonly quest: FetchQuest;
  readonly friendId: FriendId;
  private readonly style: QuestStyle;
  private readonly friend: Friend;
  private following = false;
  private metFriend = false;
  private readonly items: Item[] = [];
  private readonly slots: Phaser.GameObjects.Container[] = [];
  private readonly holes: Phaser.GameObjects.Arc[] = [];
  private readonly dim?: Phaser.GameObjects.Rectangle;
  private readonly doorPanel: Phaser.GameObjects.Rectangle;
  private bubble?: Phaser.GameObjects.Container;
  private lastNag = -Infinity;
  private doorOpen = false;
  private sneezeIn: number;
  private readonly puffs: Phaser.GameObjects.Container[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    friendId: FriendId,
    private readonly level: LevelData,
    private readonly hero: Phaser.GameObjects.Container & { body: Phaser.Physics.Arcade.Body },
    private readonly sfx: Sfx,
    /** True while the hero has the fire bubble: Ember's sneezes just fizzle away on it (card 020). */
    private readonly fireProof: () => boolean,
    private readonly stage: StageRules,
  ) {
    this.friendId = friendId;
    this.sneezeIn = stage.sneezeEvery;
    this.style = STYLES[friendId];
    this.quest = new FetchQuest(level.items);
    const meet = level.friend ?? level.start;
    // Out in space Zog waits on a wee flat rock of his own (there's no ground).
    if (friendId === 'zog') {
      scene.add.graphics({ x: meet.x, y: meet.y }).setDepth(7)
        .fillStyle(0x6e6888, 1).fillEllipse(0, 22, 190, 56).fillStyle(0x9a94b8, 1).fillEllipse(0, 8, 176, 26)
        .lineStyle(4, 0x2a2440, 1).strokeEllipse(0, 22, 190, 56);
    }
    // Wisp floats in front; ground friends stand just behind the hero.
    this.friend = makeFriend(scene, friendId, meet.x, meet.y).setDepth(friendId === 'wisp' ? 20 : 8);
    // Ground friends are drawn a bit big in the party scene; scale them down here. They all face left, towards the hero.
    if (friendId !== 'wisp') this.friend.setScale(0.8);

    level.items.forEach((p, i) => {
      const glow = scene.add.circle(p.x, p.y, 60, 0xffd166, 0).setDepth(4);
      // Lanterns start unlit; the other lost things look like themselves (only the corner slots are pale).
      const view = drawItem(scene, this.style.item, p.x, p.y, this.style.item !== 'lantern', 1.3, i).setDepth(15);
      if (this.style.item !== 'egg') {
        scene.tweens.add({ targets: view, angle: { from: -6, to: 6 }, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      }
      // Clover's babies hide in bushes: only their wee ears and faces peek out (card 025).
      if (this.style.item === 'bunny') {
        const bush = scene.add.graphics({ x: p.x, y: p.y + 6 }).setDepth(16);
        bush.fillStyle(0x2c7a3a, 1).fillCircle(-26, 8, 22).fillCircle(26, 8, 22).fillCircle(0, 0, 26);
        bush.fillStyle(0x4cbf62, 1).fillCircle(-18, 2, 14).fillCircle(14, -4, 14);
        bush.fillStyle(0xff8fab, 1).fillCircle(-30, 0, 4).fillCircle(22, 10, 4);
        view.setData('bush', bush);
      }
      const item: Item = { view, glow, pos: { ...p } };
      if (this.style.item === 'egg') item.rollTo = this.rollStop(p);
      this.items.push(item);
    });

    // Corner slots: one picture per lost thing, bright when found (G5), on a light pill so they read on the night sky.
    const slotsW = level.items.length * 42 + 12;
    scene.add.graphics().setScrollFactor(0).setDepth(99)
      .fillStyle(0xf3edff, 0.9).fillRoundedRect(14, 96, slotsW, 44, 22)
      .lineStyle(3, 0x0a0828, 0.4).strokeRoundedRect(14, 96, slotsW, 44, 22);
    level.items.forEach((_, i) => {
      this.slots.push(drawItem(scene, this.style.item, 40 + i * 42, 118, false, 0.8, i).setScrollFactor(0).setDepth(100));
    });

    if (this.style.dim > 0) {
      this.dim = scene.add.rectangle(0, 0, 4000, 4000, 0x3b2a6b, this.style.dim).setScrollFactor(0).setDepth(45);
    }

    // The friend's home at the finish: holes for the lost things, shut until they're all found.
    const f = level.finish;
    drawHome(scene, friendId, f.x, f.y);
    const [wall, roof, light] = this.style.home;
    this.doorPanel = scene.add.rectangle(0, -100, 120, 200, wall).setStrokeStyle(6, roof);
    const inside = scene.add.rectangle(0, -100, 120, 200, light);
    const top = scene.add.ellipse(0, -200, 150, 90, roof);
    const door = scene.add.container(f.x, f.y, [top, inside, this.doorPanel]).setDepth(5);
    // Zog's door is a wee hatch in the middle of his saucer.
    if (friendId === 'zog') door.setPosition(f.x, f.y - 92).setScale(0.5);
    // Clover's is a round wee burrow door, a bit smaller than a house door.
    if (friendId === 'clover') door.setScale(0.7);
    const n = level.items.length;
    level.items.forEach((_, i) => {
      const hole = scene.add.circle(-((n - 1) * 20) / 2 + i * 20, -170, 7, 0x2b2350);
      this.holes.push(hole);
      door.add(hole);
    });
  }

  /** x of the place the big arrow should point to: the nearest missing thing, else home. */
  targetX(heroX: number): number {
    const i = this.quest.nearestMissing(heroX);
    return i >= 0 ? this.items[i].pos.x : this.level.finish.x;
  }

  /** Hero touched the home. True when it's open (go to the party); otherwise the friend reminds them. */
  tryDoor(): boolean {
    if (this.quest.done) return true;
    if (this.scene.time.now - this.lastNag > 3000) {
      this.lastNag = this.scene.time.now;
      this.sfx.woo();
      this.showBubble();
    }
    return false;
  }

  update(dt: number, facing: 1 | -1): void {
    this.updateItems(dt);
    this.updateSneezes(dt);
    if (!this.metFriend) {
      if (Math.abs(this.hero.x - this.friend.x) < WISP.meetDistance) this.meet();
      return;
    }
    if (!this.following) return;
    // Float after the hero, slightly behind and above. 1 - e^(-rate·dt) makes it frame-rate safe.
    const k = 1 - Math.exp(-WISP.followRate * dt);
    const tx = this.hero.x - facing * WISP.followBehind;
    const ty = this.hero.y - WISP.followAbove;
    this.friend.x += (tx - this.friend.x) * k;
    this.friend.y += (ty - this.friend.y) * k;
    this.friend.scaleX = this.hero.x >= this.friend.x ? 1 : -1;
    this.bubble?.setPosition(this.friend.x, this.friend.y - 110);
  }

  /** First hello: show what's lost. Wisp starts following; the others hurry home to wait. */
  private meet(): void {
    this.metFriend = true;
    this.sfx.woo();
    this.friend.cheer();
    this.showBubble();
    if (this.style.follows) {
      this.following = true;
      return;
    }
    const f = this.level.finish;
    this.scene.time.delayedCall(WISP.bubbleTime * 1000, () => {
      this.bubble?.destroy();
      this.bubble = undefined;
      // A big happy hop off the screen, then they're waiting by their home.
      this.scene.tweens.add({
        targets: this.friend,
        y: this.friend.y - 500,
        x: this.friend.x + 300,
        alpha: 0,
        duration: 700,
        ease: 'Quad.In',
        onComplete: () => {
          this.friend.setPosition(f.x - 130, f.y).setAlpha(1).setScale(this.friendId === 'dougie' ? -0.8 : 0.8, 0.8);
        },
      });
    });
  }

  private updateItems(dt: number): void {
    const hx = this.hero.x;
    const hy = this.hero.y;
    this.items.forEach((it, i) => {
      if (this.quest.isFound(i)) return;
      // Dougie's eggs roll away when you come near, then stop and wait (wobbling) further on.
      if (it.rollTo !== undefined) {
        if (!it.rolling && it.pos.x < it.rollTo && hx < it.pos.x && it.pos.x - hx < EGGS.startDistance) it.rolling = true;
        if (it.rolling) {
          it.pos.x = Math.min(it.rollTo, it.pos.x + this.stage.eggSpeed * dt);
          it.view.x = it.pos.x;
          it.view.angle += (this.stage.eggSpeed * dt * 180) / (Math.PI * 18);
          if (it.pos.x >= it.rollTo) {
            it.rolling = false;
            it.view.angle = 0;
            this.scene.tweens.add({ targets: it.view, angle: { from: -10, to: 10 }, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
          }
        }
      }
      if (Math.abs(hx - it.pos.x) < 46 && Math.abs(hy - it.pos.y) < 58) this.find(i);
    });
  }

  /** Where an egg stops rolling: before the next block, wall or pad on its row, at most eggRollMax away (STAGES). */
  private rollStop(p: Point): number {
    const t = this.level.tile;
    let stop = p.x + this.stage.eggRollMax;
    const lv = this.level;
    const inRow = (top: number, bottom: number) => top < p.y + 20 && bottom > p.y - 20;
    for (const s of lv.solids) if (s.x > p.x && inRow(s.y, s.y + s.h)) stop = Math.min(stop, s.x - t / 2);
    for (const c of [...lv.crystals, ...lv.bouncePads]) if (c.x > p.x && inRow(c.y - 220, c.y)) stop = Math.min(stop, c.x - t);
    stop = Math.min(stop, lv.finish.x - 3 * t);
    return Math.max(p.x, stop);
  }

  private find(i: number): void {
    if (!this.quest.collect(i)) return;
    const { view, glow } = this.items[i];
    this.sfx.lantern();
    const bush = view.getData('bush') as Phaser.GameObjects.Graphics | undefined;
    if (bush) this.scene.tweens.add({ targets: bush, scaleX: 1.12, scaleY: 0.92, duration: 110, yoyo: true, repeat: 1 });
    this.friend.cheer();
    this.scene.tweens.killTweensOf(view);
    view.setAngle(0);
    setItemFound(view, true);
    // Picked up: it pops, floats up and vanishes (it lives in the corner slot now). A soft glow
    // flashes where it was. (FetchQuest.isShown says it's no longer in the level.)
    this.scene.tweens.add({
      targets: view,
      scale: 1.9,
      y: view.y - 50,
      alpha: 0,
      duration: 400,
      ease: 'Cubic.Out',
      onComplete: () => view.setVisible(this.quest.isShown(i)),
    });
    glow.setPosition(view.x, view.y);
    this.scene.tweens.add({ targets: glow, fillAlpha: 0.4, scale: 1.3, duration: 250, yoyo: true });

    const slot = this.slots[i];
    setItemFound(slot, true);
    slot.setScale(1.3);
    this.scene.tweens.add({ targets: slot, scale: 0.8, duration: 300, ease: 'Back.Out' });
    this.holes[i].setFillStyle(0xffd166);

    if (this.dim) {
      const dimLeft = this.style.dim * (1 - this.quest.count / this.quest.total);
      this.scene.tweens.add({ targets: this.dim, fillAlpha: dimLeft, duration: 800 });
    }
    if (this.quest.done) this.openDoor();
  }

  private openDoor(): void {
    if (this.doorOpen) return;
    this.doorOpen = true;
    // Ember drinks up and is all better: no more sneezes.
    if (this.friendId === 'ember') {
      this.friend.getWell?.();
      for (const p of this.puffs) this.popPuff(p);
    }
    this.scene.time.delayedCall(500, () => {
      this.sfx.jingle();
      this.doorPanel.setOrigin(0, 0.5).setX(-60);
      this.scene.tweens.add({ targets: this.doorPanel, scaleX: 0.12, duration: 700, ease: 'Cubic.Out' });
      this.showBubble();
    });
  }

  /* ---------- Ember's sneezes ---------- */

  private updateSneezes(dt: number): void {
    if (this.friendId !== 'ember') return;
    this.movePuffs(dt); // bubbles already out keep floating, wherever the hero is
    if (!this.metFriend || this.quest.done || !this.friend.alpha) return;
    const ember = this.friend;
    if (Math.abs(ember.x - this.level.finish.x) > 200) return; // not home yet
    if (this.hero.x > ember.x || ember.x - this.hero.x > EMBER.wakeDistance) return;
    this.sneezeIn -= dt;
    if (this.sneezeIn <= 0) {
      this.sneezeIn = this.stage.sneezeEvery;
      this.sneeze();
    }
  }

  private movePuffs(dt: number): void {
    for (const p of [...this.puffs]) {
      if (!p.active) continue;
      p.x -= this.stage.puffSpeed * dt;
      p.y = (p.getData('baseY') as number) + Math.sin((p.x + this.scene.time.now * 0.15) / 40) * 10; // gentle float
      const travelled = (p.getData('fromX') as number) - p.x;
      p.setAlpha(Math.min(1, (EMBER.puffRange - travelled) / 150));
      if (travelled >= EMBER.puffRange) {
        this.removePuff(p);
        continue;
      }
      const hit = Math.abs(p.x - this.hero.x) < EMBER.puffSize / 2 + 20 && Math.abs(p.y - this.hero.y) < EMBER.puffSize / 2 + 30;
      if (!hit) continue;
      if (this.fireProof()) {
        // Fizzle: the bubble just melts away on the fire bubble, no boing at all.
        this.sfx.pop();
        this.popPuff(p);
        continue;
      }
      // Pop! A happy little boing upwards, nothing lost (G1).
      this.sfx.pop();
      this.hero.body.setVelocityY(Math.min(this.hero.body.velocity.y, -380));
      this.popPuff(p);
    }
  }

  /** A-a-achoo! Out float a few soapy sneeze bubbles that drift towards you (no fire, G3). */
  private sneeze(): void {
    const ember = this.friend;
    this.sfx.achoo();
    this.scene.tweens.add({ targets: ember, scaleY: 0.68, duration: 120, yoyo: true });
    const s = EMBER.puffSize;
    // A low bubble (jump over or pop it), and the others a bit higher each.
    Array.from({ length: this.stage.sneezeBubbles }, (_, k) => k).forEach((k) => {
      const y = this.level.finish.y - s / 2 - 10 - k * 60;
      const tint = k % 2 === 0 ? 0x9bf6ff : 0xffc6ff;
      const puff = this.scene.add.container(ember.x - 70 - k * 30, y, [
        this.scene.add.circle(0, 0, s / 2, tint, 0.35).setStrokeStyle(3, 0xffffff, 0.9),
        this.scene.add.circle(-s / 6, -s / 6, s / 8, 0xffffff, 0.9),
      ]).setDepth(12);
      puff.setData('fromX', puff.x).setData('baseY', y);
      this.scene.tweens.add({ targets: puff, scale: { from: 0.92, to: 1.08 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.puffs.push(puff);
    });
  }

  private popPuff(p: Phaser.GameObjects.Container): void {
    if (!p.active) return;
    this.scene.tweens.killTweensOf(p);
    this.scene.tweens.add({ targets: p, scale: 1.8, alpha: 0, duration: 250, onComplete: () => this.removePuff(p) });
    p.active = false;
  }

  private removePuff(p: Phaser.GameObjects.Container): void {
    const i = this.puffs.indexOf(p);
    if (i >= 0) this.puffs.splice(i, 1);
    p.destroy();
  }

  /**
   * Picture bubble above the friend: the lost things (bright if found, pale if missing), an arrow and
   * the friend's home. It means "find these, then come home" without any words (G5).
   */
  private showBubble(): void {
    this.bubble?.destroy();
    const s = this.scene;
    const n = this.quest.total;
    const width = 60 + n * 40 + 90;
    const bg = s.add.graphics();
    bg.fillStyle(0xffffff, 1).fillRoundedRect(-width / 2, -40, width, 80, 24);
    bg.lineStyle(4, 0x1d3557, 1).strokeRoundedRect(-width / 2, -40, width, 80, 24);
    bg.fillStyle(0xffffff, 1).fillTriangle(-12, 38, 12, 38, 0, 60);
    const parts: Phaser.GameObjects.GameObject[] = [bg];
    for (let i = 0; i < n; i++) parts.push(drawItem(s, this.style.item, -width / 2 + 40 + i * 40, 0, this.quest.isFound(i), 0.75, i));
    const arrowX = -width / 2 + 40 + n * 40;
    const arrow = s.add.graphics();
    arrow.fillStyle(0xffd166, 1).fillTriangle(arrowX - 6, -10, arrowX - 6, 10, arrowX + 10, 0);
    const hx = arrowX + 42;
    const house = s.add.graphics();
    house.fillStyle(this.quest.done ? 0xffd166 : this.style.home[0], 1);
    house.fillTriangle(hx - 22, -2, hx + 22, -2, hx, -24);
    house.fillRect(hx - 15, -2, 30, 24);
    house.fillStyle(this.style.home[1], 1).fillRect(hx - 5, 8, 10, 14);
    parts.push(arrow, house);
    // Ground friends are taller than Wisp, so the bubble sits higher above them.
    const above = this.friendId === 'wisp' ? 110 : this.friendId === 'morag' ? 190 : 170;
    this.bubble = s.add.container(this.friend.x, this.friend.y - above, parts).setDepth(70).setScale(0.5);
    s.tweens.add({ targets: this.bubble, scale: 1, duration: 300, ease: 'Back.Out' });
    const bubble = this.bubble;
    s.time.delayedCall(WISP.bubbleTime * 1000, () => {
      if (this.bubble !== bubble) return;
      s.tweens.add({ targets: bubble, alpha: 0, duration: 400, onComplete: () => bubble.destroy() });
      this.bubble = undefined;
    });
  }
}
