import Phaser from 'phaser';
import { WISP } from '../config/tuning';
import { drawLantern, setLanternLit } from '../entities/Lantern';
import { Wisp } from '../entities/Wisp';
import type { LevelData } from '../levels/parseLevel';
import { LanternQuest } from './LanternQuest';
import { Sfx } from './Sfx';

/**
 * Everything on screen for Wisp's lantern quest (feature card 004): Wisp, the lanterns, the corner
 * slots, the cave getting brighter, the picture bubble and Wisp's door. The rules live in
 * LanternQuest (tested); this class only draws and reacts. LevelScene owns one when the level has
 * a lantern quest, and calls `update()` every frame.
 */
export class LanternQuestRunner {
  readonly quest: LanternQuest;
  private readonly wisp: Wisp;
  private following = false;
  private readonly lanterns: Phaser.GameObjects.Container[] = [];
  private readonly slots: Phaser.GameObjects.Container[] = [];
  private readonly holes: Phaser.GameObjects.Arc[] = [];
  private readonly dim: Phaser.GameObjects.Rectangle;
  private readonly door: Phaser.GameObjects.Container;
  private readonly doorPanel: Phaser.GameObjects.Rectangle;
  private bubble?: Phaser.GameObjects.Container;
  private lastNag = -Infinity;
  private doorOpen = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly level: LevelData,
    private readonly hero: Phaser.GameObjects.Container & { body: Phaser.Physics.Arcade.Body },
    private readonly sfx: Sfx,
  ) {
    this.quest = new LanternQuest(level.lanterns);
    const w = level.wisp ?? level.start;
    this.wisp = new Wisp(scene, w.x, w.y - 70).setDepth(20);

    // Lanterns: each has an overlap zone; finding one lights it where it hangs ("lighting the way").
    level.lanterns.forEach((p, i) => {
      const glow = scene.add.circle(p.x, p.y, 70, 0xffd166, 0).setDepth(4);
      const lantern = drawLantern(scene, p.x, p.y, false, 1.3).setDepth(15);
      scene.tweens.add({ targets: lantern, angle: { from: -6, to: 6 }, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      const zone = scene.add.zone(p.x, p.y, 60, 70);
      scene.physics.add.existing(zone, true);
      scene.physics.add.overlap(hero, zone, () => this.find(i, lantern, glow));
      this.lanterns.push(lantern);
    });

    // Corner slots: five lantern shapes that light up as they're found (icons, G5).
    level.lanterns.forEach((_, i) => {
      this.slots.push(drawLantern(scene, 40 + i * 40, 118, false, 0.8).setScrollFactor(0).setDepth(100));
    });

    // The cave starts a little dim and brightens with each lantern (never dark, G3).
    this.dim = scene.add.rectangle(0, 0, 4000, 4000, 0x3b2a6b, WISP.startDim).setScrollFactor(0).setDepth(45);

    // Wisp's door at the finish: five lantern holes, shut until every lantern is found.
    const f = level.finish;
    this.doorPanel = scene.add.rectangle(0, -100, 120, 200, 0x6d597a).setStrokeStyle(6, 0x4a3d80);
    const light = scene.add.rectangle(0, -100, 120, 200, 0xfff1a8);
    const arch = scene.add.ellipse(0, -200, 150, 90, 0x4a3d80);
    this.door = scene.add.container(f.x, f.y, [arch, light, this.doorPanel]).setDepth(5);
    level.lanterns.forEach((_, i) => {
      const hole = scene.add.circle(-40 + i * 20, -170, 7, 0x2b2350);
      this.holes.push(hole);
      this.door.add(hole);
    });
  }

  /** x of the place the big arrow should point to: the nearest missing lantern, else the door. */
  targetX(heroX: number): number {
    const i = this.quest.nearestMissing(heroX);
    return i >= 0 ? this.level.lanterns[i].x : this.level.finish.x;
  }

  /** Hero touched the door. True when it's open (go to the party); otherwise Wisp reminds them. */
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
    if (!this.following) {
      if (Math.abs(this.hero.x - this.wisp.x) < WISP.meetDistance) {
        this.following = true;
        this.sfx.woo();
        this.showBubble();
      }
      return;
    }
    // Float after the hero, slightly behind and above. 1 - e^(-rate·dt) makes it frame-rate safe.
    const k = 1 - Math.exp(-WISP.followRate * dt);
    const tx = this.hero.x - facing * WISP.followBehind;
    const ty = this.hero.y - WISP.followAbove;
    this.wisp.x += (tx - this.wisp.x) * k;
    this.wisp.y += (ty - this.wisp.y) * k;
    this.wisp.scaleX = this.hero.x >= this.wisp.x ? 1 : -1;
    this.bubble?.setPosition(this.wisp.x, this.wisp.y - 110);
  }

  private find(i: number, lantern: Phaser.GameObjects.Container, glow: Phaser.GameObjects.Arc): void {
    if (!this.quest.collect(i)) return;
    this.sfx.lantern();
    this.wisp.cheer();
    setLanternLit(lantern, true);
    lantern.setScale(1.8);
    this.scene.tweens.add({ targets: lantern, scale: 1.3, duration: 350, ease: 'Back.Out' });
    this.scene.tweens.add({ targets: glow, fillAlpha: 0.35, duration: 500 });
    this.scene.tweens.add({ targets: glow, scale: 1.15, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    const slot = this.slots[i];
    setLanternLit(slot, true);
    slot.setScale(1.3);
    this.scene.tweens.add({ targets: slot, scale: 0.8, duration: 300, ease: 'Back.Out' });
    this.holes[i].setFillStyle(0xffd166);

    const dimLeft = WISP.startDim * (1 - this.quest.count / this.quest.total);
    this.scene.tweens.add({ targets: this.dim, fillAlpha: dimLeft, duration: 800 });

    if (this.quest.done) this.openDoor();
  }

  private openDoor(): void {
    if (this.doorOpen) return;
    this.doorOpen = true;
    this.scene.time.delayedCall(500, () => {
      this.sfx.jingle();
      // The panel swings open (squashes towards its hinge) to show warm light inside.
      this.doorPanel.setOrigin(0, 0.5).setX(-60);
      this.scene.tweens.add({ targets: this.doorPanel, scaleX: 0.12, duration: 700, ease: 'Cubic.Out' });
      this.showBubble();
    });
  }

  /**
   * Picture bubble above Wisp: the five lanterns (lit if found, pale if still missing), an arrow and a
   * little house. It means "find these, then go home" without any words (G5).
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
    const items: Phaser.GameObjects.GameObject[] = [bg];
    for (let i = 0; i < n; i++) items.push(drawLantern(s, -width / 2 + 40 + i * 40, 0, this.quest.isFound(i), 0.75));
    const arrowX = -width / 2 + 40 + n * 40;
    const arrow = s.add.graphics();
    arrow.fillStyle(0xffd166, 1).fillTriangle(arrowX - 6, -10, arrowX - 6, 10, arrowX + 10, 0);
    const hx = arrowX + 42;
    const house = s.add.graphics();
    house.fillStyle(this.quest.done ? 0xffd166 : 0x9d8fd6, 1);
    house.fillTriangle(hx - 22, -2, hx + 22, -2, hx, -24);
    house.fillRect(hx - 15, -2, 30, 24);
    house.fillStyle(0x4a3d80, 1).fillRect(hx - 5, 8, 10, 14);
    items.push(arrow, house);
    this.bubble = s.add.container(this.wisp.x, this.wisp.y - 110, items).setDepth(70).setScale(0.5);
    s.tweens.add({ targets: this.bubble, scale: 1, duration: 300, ease: 'Back.Out' });
    const bubble = this.bubble;
    s.time.delayedCall(WISP.bubbleTime * 1000, () => {
      if (this.bubble !== bubble) return;
      s.tweens.add({ targets: bubble, alpha: 0, duration: 400, onComplete: () => bubble.destroy() });
      this.bubble = undefined;
    });
  }
}
