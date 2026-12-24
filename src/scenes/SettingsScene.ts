import Phaser from 'phaser';
import { HEROES, MENUS, VIEW } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { Music } from '../systems/Music';
import { players, removePlayer, updatePlayers } from '../systems/Players';
import { settings, updateSettings } from '../systems/Settings';
import { Sfx } from '../systems/Sfx';
import { Voice } from '../systems/Voice';
import { fadeIn } from '../systems/fade';

type Row = 'music' | 'sound' | 'voices' | 'lessons' | 'players' | 'back';
const ROWS: Row[] = ['music', 'sound', 'voices', 'lessons', 'players', 'back'];
const TOGGLES = new Set<Row>(['music', 'sound', 'voices', 'lessons']);
const PLAYERS_ROW = ROWS.indexOf('players');

/**
 * Settings (hold S on the title screen, a grown-up place): music on/off, sound on/off, story voices,
 * the key lessons in level 1 (first go only, or every go), and deleting players. Keyboard only: ↑/↓ choose a row, ←/→/Space/Enter switch on or off. On the Players row ←/→
 * choose a player and Delete (or Backspace) asks "delete?": only Y deletes, any other key keeps them,
 * so a toddler can't delete anyone by accident. Everything is saved on this Mac straight away.
 */
export class SettingsScene extends Phaser.Scene {
  private index = 0;
  private who = 0;
  private confirming = false;
  private rows: Phaser.GameObjects.Container[] = [];
  private values: Phaser.GameObjects.Text[] = [];
  private pic?: HeroPicture;
  private frame!: Phaser.GameObjects.Rectangle;
  private ready = false;

  constructor() {
    super('settings');
  }

  init(): void {
    this.index = 0;
    this.who = 0;
    this.confirming = false;
    this.rows = [];
    this.values = [];
    this.pic = undefined;
    this.ready = false;
  }

  create(): void {
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    fadeIn(this, 300);
    this.add.rectangle(VIEW.width / 2, VIEW.height / 2, 960, 560, 0x0a0828, 0.75).setStrokeStyle(3, 0xffffff, 0.35);
    this.add.text(VIEW.width / 2, 108, '⚙', { fontFamily: FONT, fontSize: '56px', color: '#ffd34d' }).setOrigin(0.5);

    const labels: Record<Row, string> = { music: '♪  Music', sound: '🔊  Sound', voices: '💬  Story voices', lessons: '⌨️  Key lessons', players: '👤  Players', back: '⌂  Back' };
    ROWS.forEach((row, i) => {
      const y = 186 + i * 84;
      const c = this.add.container(VIEW.width / 2, y);
      const label = this.add.text(-420, 0, labels[row], { fontFamily: FONT, fontSize: '40px', color: '#ffd34d' }).setOrigin(0, 0.5);
      const value = this.add.text(-60, 0, '', { fontFamily: FONT, fontSize: '38px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 6 }).setOrigin(0, 0.5);
      c.add([label, value]);
      this.rows.push(c);
      this.values.push(value);
    });
    this.frame = this.add.rectangle(VIEW.width / 2, 186, 900, 80).setStrokeStyle(8, 0xffd34d);
    this.tweens.add({ targets: this.frame, alpha: 0.6, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.refresh();

    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  private refresh(): void {
    const s = settings();
    const list = players().players;
    this.who = Phaser.Math.Clamp(this.who, 0, Math.max(0, list.length - 1));
    ROWS.forEach((row, i) => {
      const v = this.values[i];
      if (row === 'lessons') {
        v.setText(s.lessons ? 'EVERY GO' : 'FIRST GO').setColor('#8fe388');
      } else if (row === 'music' || row === 'sound' || row === 'voices') {
        v.setText(s[row] ? 'ON' : 'OFF').setColor(s[row] ? '#8fe388' : '#ff8ac0');
      } else if (row === 'players') {
        const p = list[this.who];
        if (!p) v.setText('—').setColor('#ffffff');
        else if (this.confirming) v.setText(`Delete ${p.name}?   Y / N`).setColor('#ff8ac0');
        else v.setText(`◀  ${p.name}  ▶     Delete ⌫`).setColor('#ffffff');
      }
    });
    this.pic?.destroy();
    this.pic = undefined;
    const p = list[this.who];
    if (p && !this.confirming) {
      this.pic = new HeroPicture(this, VIEW.width / 2 - 100, this.rows[PLAYERS_ROW].y + 30, p.hero).setHat(p.hat).setScale(0.8);
      this.add.existing(this.pic);
      this.values[PLAYERS_ROW].setX(-20).setColor('#' + HEROES[p.hero].trail.toString(16).padStart(6, '0'));
    } else this.values[PLAYERS_ROW].setX(-60);
    this.frame.setY(this.rows[this.index].y);
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready) return;
    const row = ROWS[this.index];
    if (this.confirming) {
      const p = players().players[this.who];
      if (e.code === 'KeyY' && p) {
        updatePlayers((d) => removePlayer(d, p.id));
        Sfx.for(this).bye();
      } else Sfx.for(this).select(true);
      this.confirming = false;
      return this.refresh();
    }
    if (e.code === 'Escape') return this.leave();
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      this.index = Phaser.Math.Wrap(this.index + (e.code === 'ArrowUp' ? -1 : 1), 0, ROWS.length);
      Sfx.for(this).select(this.index % 2 === 0);
      return this.refresh();
    }
    if (TOGGLES.has(row)) {
      if (['ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) {
        updateSettings((s) => (s[row as 'music'] = !s[row as 'music']));
        Music.for(this).refresh();
        Sfx.for(this).refresh();
        Sfx.for(this).select(settings()[row as 'music']);
        if (row === 'voices') Voice.stop();
      }
      return this.refresh();
    }
    if (row === 'players') {
      const n = players().players.length;
      if (n === 0) return;
      if (e.code === 'ArrowLeft') this.who = (this.who - 1 + n) % n;
      else if (e.code === 'ArrowRight') this.who = (this.who + 1) % n;
      else if (e.code === 'Delete' || e.code === 'Backspace') this.confirming = true;
      return this.refresh();
    }
    if (row === 'back' && (e.code === 'Enter' || e.code === 'Space')) this.leave();
  }

  private leave(): void {
    Sfx.for(this).bye();
    this.scene.start('title');
  }
}
