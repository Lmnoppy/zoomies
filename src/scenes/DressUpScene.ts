import Phaser from 'phaser';
import { DIAMONDS, HERO, HEROES, MENUS, TREATS, type HeroId } from '../config/tuning';
import { drawHat, HeroPicture } from '../entities/HeroPicture';
import { TRAIL_COLOURS, trailTint } from '../entities/trailTint';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { currentPlayer, toNextTreat, treatsFor, updatePlayers, wardrobe, wear, type Player, type TreatKind, type WardrobeItem } from '../systems/Players';
import { Sfx } from '../systems/Sfx';
import { fadeIn, fadeOut } from '../systems/fade';
import { frameSeconds } from '../systems/frame';

interface Tile {
  item: WardrobeItem;
  box: Phaser.GameObjects.Container;
  tick: Phaser.GameObjects.Graphics;
}

interface Shelf {
  kind: TreatKind;
  tiles: Tile[];
  w: number;
}

/** The middle of the shelves on the right. */
const SHELF_X = 835;
const TILE_H = 140;
const HERO_X = 270;
const FLOOR_Y = 560;
const HERO_SCALE = 3;

/**
 * Dress-up (card 031): a shelf of hats and a shelf of trails, with the hero trying them on. Every treat
 * is on show: bright ones are unlocked, dim ones have a padlock and the diamonds still to find.
 * ←/→ (A/D) look along a shelf, ↑/↓ (W/S) change shelf, Space/Enter puts it on (saved straight away).
 * The green tick at the bottom, or holding Esc, goes back to the map.
 */
export class DressUpScene extends Phaser.Scene {
  private hero: HeroId = 'logan';
  private player!: Player;
  private shelves: Shelf[] = [];
  /** 0 = hats, 1 = trails, 2 = the green "done" button. */
  private row = 0;
  /** The chosen tile on each shelf, so moving between shelves comes back to the same place. */
  private cols = [0, 0];
  private pic!: HeroPicture;
  private streaks: Phaser.GameObjects.Rectangle[] = [];
  private trailShown: string | undefined;
  private done!: Phaser.GameObjects.Container;
  private frame!: Phaser.GameObjects.Graphics;
  private escHold!: EscHold;
  private ready = false;
  private leaving = false;

  constructor() {
    super('dressup');
  }

  init(data: { hero?: HeroId }): void {
    this.hero = data.hero ?? currentPlayer()?.hero ?? 'logan';
    this.shelves = [];
    this.streaks = [];
    this.row = 0;
    this.ready = false;
    this.leaving = false;
  }

  create(): void {
    const player = currentPlayer();
    if (!player) {
      this.scene.start('players'); // nobody is playing, so there's nobody to dress up
      return;
    }
    this.player = player;
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    fadeIn(this, 300);

    this.drawHero();
    this.drawProgress();
    // One calm panel behind the shelves, so the black hole doesn't show through them.
    this.add.graphics().fillStyle(0x0a0828, 0.8).fillRoundedRect(SHELF_X - 415, 120, 830, 426, 30).lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(SHELF_X - 415, 120, 830, 426, 30);
    this.shelves = [this.makeShelf('hat', 'Hats', 243, 130, 152), this.makeShelf('trail', 'Trails', 450, 102, 112)];
    this.cols = this.shelves.map((s) => Math.max(0, s.tiles.findIndex((t) => t.item.worn)));
    this.drawDone();
    this.frame = this.add.graphics().setDepth(5);
    this.tweens.add({ targets: this.frame, alpha: 0.6, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.highlight();

    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
    this.escHold = new EscHold(this, () => this.leave());
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  /** The hero, big, zooming on the spot with the trail streaming out behind. */
  private drawHero(): void {
    this.add.text(HERO_X, 62, this.player.name, { fontFamily: FONT, fontSize: '48px', color: '#ffd34d', stroke: '#0a0828', strokeThickness: 10 }).setOrigin(0.5);
    this.add.ellipse(HERO_X, FLOOR_Y, 200, 26, 0x0a0828, 0.35);
    // Side by side, each one shorter and fainter, so the colour stays clear.
    const mid = FLOOR_Y - (HERO.height * HERO_SCALE) / 2;
    for (let i = 0; i < 4; i++) {
      this.streaks.push(this.add.rectangle(HERO_X - 10 - i * 56, mid, 56, 170 - i * 24, 0xffffff).setOrigin(1, 0.5).setAlpha(0.8 - i * 0.18));
    }
    this.pic = new HeroPicture(this, HERO_X, FLOOR_Y, this.hero).setScale(HERO_SCALE);
    this.pic.setPose('run');
    this.add.existing(this.pic);
  }

  /** Every diamond ever found, and a bar filling towards the next treat (the same bar as at the party). */
  private drawProgress(): void {
    const { gemsEver } = this.player;
    const left = toNextTreat(gemsEver);
    const x = SHELF_X - 300;
    const y = 62;
    const g = this.add.graphics();
    g.fillStyle(0x0a0828, 0.72).fillRoundedRect(x, y - 34, 600, 68, 34).lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(x, y - 34, 600, 68, 34);
    const style = { fontFamily: FONT, fontSize: '30px', color: '#ffffff' };
    this.add.image(x + 40, y, 'diamond').setScale(1.4);
    this.add.text(x + 66, y, String(gemsEver), style).setOrigin(0, 0.5);
    const full = left === 0 ? 1 : 1 - left / DIAMONDS.treatAt;
    g.fillStyle(0xffffff, 0.15).fillRoundedRect(x + 190, y - 10, 240, 20, 10);
    g.fillStyle(0xffd34d, 1).fillRoundedRect(x + 190, y - 10, Math.max(20, 240 * full), 20, 10);
    this.add.text(x + 575, y, `🎁 ${treatsFor(gemsEver).length}/${TREATS.order.length}`, style).setOrigin(1, 0.5);
  }

  private makeShelf(kind: TreatKind, label: string, y: number, w: number, pitch: number): Shelf {
    const items = wardrobe(this.player, kind);
    const left = SHELF_X - ((items.length - 1) / 2) * pitch;
    // Words and counts are for the grown-up (G5). "No hat" and the hero's own trail don't count.
    const got = items.filter((i) => i.id && i.unlocked).length;
    this.add.text(SHELF_X, y - TILE_H / 2 - 24, `${label} ${got}/${items.length - 1}`, { fontFamily: FONT, fontSize: '26px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 6 }).setOrigin(0.5);
    return { kind, w, tiles: items.map((item, i) => this.makeTile(kind, item, left + i * pitch, y, w)) };
  }

  private makeTile(kind: TreatKind, item: WardrobeItem, x: number, y: number, w: number): Tile {
    const bg = this.add.graphics();
    if (item.unlocked) bg.fillStyle(0xffffff, 1).fillRoundedRect(-w / 2, -TILE_H / 2, w, TILE_H, 20);
    else bg.fillStyle(0xffffff, 0.1).fillRoundedRect(-w / 2, -TILE_H / 2, w, TILE_H, 20).lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(-w / 2, -TILE_H / 2, w, TILE_H, 20);
    const art = kind === 'hat' ? this.hatArt(item.id) : this.trailArt(item.id);
    const tick = this.add.graphics({ x: w / 2 - 16, y: -TILE_H / 2 + 16 });
    tick.fillStyle(0x2c7a3a, 1).fillCircle(0, 0, 19).lineStyle(3, 0xffffff, 1).strokeCircle(0, 0, 19);
    tick.lineStyle(5, 0xffffff, 1).beginPath().moveTo(-9, 0).lineTo(-2, 7).lineTo(10, -7).strokePath();
    const box = this.add.container(x, y, [bg, art, tick.setVisible(item.worn)]);
    if (!item.unlocked) {
      // Still to earn: you can see what it is, with a padlock and the diamonds still to find.
      art.setAlpha(0.6).setY(art.y - 14);
      const count = this.add.text(12, 46, String(item.toGo), { fontFamily: FONT, fontSize: '26px', color: '#ffffff' }).setOrigin(0.5);
      box.add([
        this.add.text(w / 2 - 18, -TILE_H / 2 + 18, '🔒', { fontFamily: FONT, fontSize: '28px' }).setOrigin(0.5),
        this.add.image(12 - count.width / 2 - 16, 46, 'diamond').setScale(0.9),
        count,
      ]);
    }
    return { item, box, tick };
  }

  /** A hat on its own, or the hero's bare head for "no hat". */
  private hatArt(id: string | undefined): Phaser.GameObjects.Container {
    if (!id) return this.add.container(0, 0, [new HeroPicture(this, 0, 58, this.hero).setScale(1.3)]);
    const hat = this.add.graphics({ x: -3, y: 158 }).setScale(1.9);
    drawHat(hat, id);
    return this.add.container(0, 0, [hat]);
  }

  /** A shooting star in the trail's colour (every colour for the rainbow). */
  private trailArt(id: string | undefined): Phaser.GameObjects.Container {
    const colour = trailTint(id === 'rainbow' ? 'gold' : id, HEROES[this.hero].trail, 0);
    const tail = this.add.graphics();
    const bands = id === 'rainbow' ? TRAIL_COLOURS : [colour, colour, colour];
    const h = 36 / bands.length;
    bands.forEach((c, i) => tail.fillStyle(c, id === 'rainbow' ? 1 : 0.7).fillRect(-38, -18 + i * h, 46, h - (id === 'rainbow' ? 0 : 4)));
    return this.add.container(0, 0, [tail, this.add.star(14, 0, 5, 13, 29, colour).setStrokeStyle(3, 0x1d3557)]);
  }

  private drawDone(): void {
    const g = this.add.graphics();
    g.fillStyle(0x2c7a3a, 1).fillRoundedRect(-90, -38, 180, 76, 38).lineStyle(4, 0xffffff, 1).strokeRoundedRect(-90, -38, 180, 76, 38);
    g.lineStyle(10, 0xffffff, 1).beginPath().moveTo(-24, 0).lineTo(-6, 18).lineTo(26, -18).strokePath();
    this.done = this.add.container(SHELF_X, 630, [g]);
  }

  update(_t: number, deltaMs: number): void {
    if (!this.escHold) return;
    this.escHold.update(frameSeconds(deltaMs));
    const colour = trailTint(this.trailShown, HEROES[this.hero].trail, this.time.now / 1000);
    for (const s of this.streaks) s.setFillStyle(colour);
  }

  private get tile(): Tile | undefined {
    return this.shelves[this.row]?.tiles[this.cols[this.row]];
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready || this.leaving) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.move(0, -1);
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') this.move(0, 1);
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') this.move(-1, 0);
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') this.move(1, 0);
    else if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) this.choose();
  }

  private move(rows: number, cols: number): void {
    const row = Phaser.Math.Clamp(this.row + rows, 0, this.shelves.length);
    const shelf = this.shelves[row];
    const was = this.cols[row];
    if (shelf) this.cols[row] = Phaser.Math.Clamp(was + cols, 0, shelf.tiles.length - 1);
    if (row === this.row && this.cols[row] === was) return; // at the edge
    this.row = row;
    this.highlight();
    Sfx.for(this).select((this.cols[row] ?? 0) % 2 === 1);
  }

  /** Frame the chosen thing, and let the hero try it on (padlocked ones can only be looked at). */
  private highlight(): void {
    const chosen = this.tile;
    const at = chosen?.box ?? this.done;
    const w = chosen ? this.shelves[this.row].w : 180;
    const h = chosen ? TILE_H : 76;
    this.frame.clear().setPosition(at.x, at.y);
    this.frame.lineStyle(9, 0xffd34d, 1).strokeRoundedRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, chosen ? 26 : 44);
    const trying = (kind: TreatKind) =>
      chosen?.item.unlocked && this.shelves[this.row].kind === kind ? chosen.item.id : this.player[kind];
    this.pic.setHat(trying('hat'));
    this.trailShown = trying('trail');
  }

  private choose(): void {
    const chosen = this.tile;
    if (!chosen) return this.leave();
    const { kind, tiles } = this.shelves[this.row];
    if (!chosen.item.unlocked) {
      // Not yet: a soft pop and a wee wiggle, nothing goes wrong (G1).
      Sfx.for(this).pop();
      this.tweens.killTweensOf(chosen.box);
      chosen.box.setAngle(0);
      this.tweens.add({ targets: chosen.box, angle: { from: -5, to: 5 }, duration: 110, yoyo: true, repeat: 1, ease: 'Sine.InOut', onComplete: () => chosen.box.setAngle(0) });
      return;
    }
    updatePlayers(() => wear(this.player, kind, chosen.item.id));
    for (const t of tiles) t.tick.setVisible(t === chosen);
    Sfx.for(this).powerUp();
    this.pic.spin(1, 0.6);
    this.highlight();
  }

  private leave(): void {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.for(this).jingle();
    fadeOut(this, 300, () => this.scene.start('map', { hero: this.hero }));
  }
}
