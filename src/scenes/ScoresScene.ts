import Phaser from 'phaser';
import { MENUS, VIEW } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { LEVELS } from '../levels';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { highScores, players } from '../systems/Players';
import { Sfx } from '../systems/Sfx';
import { fadeIn } from '../systems/fade';
import { frameSeconds } from '../systems/frame';

/**
 * Everyone's high scores on this Mac, best first: a medal for the top three, the player's hero and name,
 * their best whole-game score ★ (levels in a row since picking a hero), every point they've ever scored 💰, the most diamonds they've found, and levels finished.
 * Space/Enter or hold Esc goes back to the player picker.
 */
export class ScoresScene extends Phaser.Scene {
  private escHold!: EscHold;
  private ready = false;
  private leaving = false;

  constructor() {
    super('scores');
  }

  init(): void {
    this.ready = false;
    this.leaving = false;
  }

  create(): void {
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    fadeIn(this, 300);
    const cx = VIEW.width / 2;
    const rows = highScores(players());
    const rowH = 66;
    const h = 120 + rows.length * rowH;
    const top = Math.max(20, (VIEW.height - h) / 2);
    this.add.graphics().fillStyle(0x0a0828, 0.78).fillRoundedRect(cx - 480, top, 960, h, 30).lineStyle(3, 0xffd34d, 0.8).strokeRoundedRect(cx - 480, top, 960, h, 30);
    this.add.text(cx, top + 50, '🏆', { fontFamily: FONT, fontSize: '56px' }).setOrigin(0.5);
    const style = { fontFamily: FONT, fontSize: '32px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 6 };
    const medals = ['🥇', '🥈', '🥉'];
    rows.forEach((r, i) => {
      const y = top + 120 + i * rowH;
      this.add.text(cx - 430, y, medals[i] ?? String(i + 1), { ...style, fontSize: medals[i] ? '48px' : '32px' }).setOrigin(0.5);
      const pic = new HeroPicture(this, cx - 360, y + 26, r.hero).setHat(r.hat).setScale(0.7);
      this.add.existing(pic);
      this.add.text(cx - 320, y, r.name, { ...style, color: i === 0 ? '#ffd34d' : '#ffffff' }).setOrigin(0, 0.5);
      this.add.text(cx - 90, y, `★ ${r.best}`, { ...style, color: '#ffd34d' }).setOrigin(0, 0.5);
      this.add.text(cx + 90, y, `💰 ${r.total}`, { ...style, fontSize: '26px' }).setOrigin(0, 0.5);
      this.add.image(cx + 290, y, 'diamond').setScale(1.1);
      this.add.text(cx + 312, y, String(r.gems), style).setOrigin(0, 0.5);
      this.add.text(cx + 450, y, `✓ ${r.finished}/${LEVELS.length}`, { ...style, fontSize: '26px', color: '#8fe388' }).setOrigin(1, 0.5);
    });
    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
    this.escHold = new EscHold(this, () => this.back());
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  update(_t: number, deltaMs: number): void {
    this.escHold.update(frameSeconds(deltaMs));
  }

  private onKey(e: KeyboardEvent): void {
    if (this.ready && (e.code === 'Space' || e.code === 'Enter')) this.back();
  }

  private back(): void {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.for(this).bye();
    this.scene.start('players');
  }
}
