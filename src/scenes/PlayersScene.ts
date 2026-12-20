import Phaser from 'phaser';
import { HEROES, MENUS, VIEW } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { MAX_PLAYERS, players, updatePlayers } from '../systems/Players';
import { Sfx } from '../systems/Sfx';

type Card = { kind: 'player'; id: string } | { kind: 'new' } | { kind: 'scores' };

/**
 * "Who's playing?" (not a real login, just a picker): one card per player on this Mac, a + card to add
 * a new player, and a trophy card for everyone's high scores. ←/→ (A/D) choose, Space/Enter go.
 * Hold Esc to go back to the title (G8). Deleting players is in Settings (hold S on the title).
 */
export class PlayersScene extends Phaser.Scene {
  private cards: { card: Card; box: Phaser.GameObjects.Container }[] = [];
  private index = 0;
  private frame!: Phaser.GameObjects.Rectangle;
  private escHold!: EscHold;
  private ready = false;
  private going = false;

  constructor() {
    super('players');
  }

  init(): void {
    this.cards = [];
    this.ready = false;
    this.going = false;
  }

  create(): void {
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    this.cameras.main.fadeIn(300, 205, 239, 253);

    const list: Card[] = players().players.map((p) => ({ kind: 'player', id: p.id }) as Card);
    if (list.length < MAX_PLAYERS) list.push({ kind: 'new' });
    if (players().players.length > 0) list.push({ kind: 'scores' });

    // Up to 5 cards fit across; more wrap onto a second row.
    const perRow = Math.min(5, list.length);
    const w = 210;
    const gap = 26;
    list.forEach((card, i) => {
      const row = Math.floor(i / 5);
      const col = i % 5;
      const inRow = Math.min(perRow, list.length - row * 5);
      const x = VIEW.width / 2 + (col - (inRow - 1) / 2) * (w + gap);
      const y = list.length > 5 ? 230 + row * 290 : 380;
      this.cards.push({ card, box: this.makeCard(card, x, y, w) });
    });

    const cur = players().current;
    const start = this.cards.findIndex((c) => c.card.kind === 'player' && c.card.id === cur);
    this.index = start >= 0 ? start : this.cards.findIndex((c) => c.card.kind === 'new');
    if (this.index < 0) this.index = 0;
    this.frame = this.add.rectangle(0, 0, w + 24, 274).setStrokeStyle(10, 0xffd34d).setDepth(5);
    this.tweens.add({ targets: this.frame, alpha: 0.6, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.highlight(this.index, false);

    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
    this.escHold = new EscHold(this, () => this.go('title'));
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  update(_t: number, deltaMs: number): void {
    this.escHold.update(Math.min(deltaMs / 1000, 1 / 20));
  }

  private makeCard(card: Card, x: number, y: number, w: number): Phaser.GameObjects.Container {
    const h = 250;
    const c = this.add.container(x, y);
    const style = { fontFamily: FONT, fontSize: '32px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 6 };
    if (card.kind === 'player') {
      const p = players().players.find((q) => q.id === card.id)!;
      c.add(this.add.rectangle(0, 0, w, h, 0xffffff, 0.92).setStrokeStyle(6, HEROES[p.hero].trim));
      const pic = new HeroPicture(this, 0, 40, p.hero).setHat(p.hat).setScale(1.6);
      this.add.existing(pic);
      c.add([pic, this.add.rectangle(0, 85, w - 20, 56, HEROES[p.hero].trail, 0.7), this.add.text(0, 85, p.name, style).setOrigin(0.5)]);
    } else if (card.kind === 'new') {
      c.add(this.add.rectangle(0, 0, w, h, 0x0a0828, 0.6).setStrokeStyle(6, 0xffffff, 0.6));
      c.add(this.add.text(0, -10, '+', { ...style, fontSize: '120px', color: '#8fe388' }).setOrigin(0.5));
    } else {
      c.add(this.add.rectangle(0, 0, w, h, 0x0a0828, 0.6).setStrokeStyle(6, 0xffd34d, 0.8));
      c.add(this.add.text(0, -10, '🏆', { fontFamily: FONT, fontSize: '96px' }).setOrigin(0.5));
    }
    return c;
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready || this.going) return;
    const n = this.cards.length;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.highlight((this.index - 1 + n) % n, true);
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') this.highlight((this.index + 1) % n, true);
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') this.highlight(Math.max(0, this.index - 5), true);
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') this.highlight(Math.min(n - 1, this.index + 5), true);
    else if (e.code === 'Space' || e.code === 'Enter') this.choose();
  }

  private highlight(i: number, withSound: boolean): void {
    this.index = i;
    const box = this.cards[i].box;
    this.frame.setPosition(box.x, box.y);
    this.cards.forEach(({ box: b }, j) => {
      this.tweens.killTweensOf(b);
      this.tweens.add({ targets: b, scale: j === i ? 1.06 : 0.94, duration: 200, ease: 'Back.Out' });
    });
    if (withSound) Sfx.for(this).select(i % 2 === 1);
  }

  private choose(): void {
    const card = this.cards[this.index].card;
    if (card.kind === 'player') {
      updatePlayers((d) => (d.current = card.id));
      this.go('pick');
    } else if (card.kind === 'new') this.go('newplayer');
    else this.go('scores');
  }

  private go(scene: string): void {
    if (this.going) return;
    this.going = true;
    if (scene === 'title') Sfx.for(this).bye();
    else Sfx.for(this).jingle();
    this.cameras.main.fadeOut(300, 205, 239, 253);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start(scene));
  }
}
