import Phaser from 'phaser';
import { HEROES, MENUS, VIEW, type HeroId } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { Music } from '../systems/Music';
import { DEFAULT_SETTINGS, NAME_MAX, cleanName, settings, updateSettings } from '../systems/Settings';
import { Sfx } from '../systems/Sfx';

type Row = 'music' | 'sound' | 'logan' | 'islay' | 'back';
const ROWS: Row[] = ['music', 'sound', 'logan', 'islay', 'back'];

/**
 * Settings (hold S on the title screen): music on/off, sound on/off and the heroes' names.
 * Keyboard only: ↑/↓ choose a row, ←/→/Space/Enter switch on or off, and on a name row just type
 * (Backspace rubs out). Everything is saved on this Mac straight away.
 */
export class SettingsScene extends Phaser.Scene {
  private index = 0;
  private rows: Phaser.GameObjects.Container[] = [];
  private values: Phaser.GameObjects.Text[] = [];
  private frame!: Phaser.GameObjects.Rectangle;
  private ready = false;
  private caretOn = true;

  constructor() {
    super('settings');
  }

  init(): void {
    this.index = 0;
    this.rows = [];
    this.values = [];
    this.ready = false;
  }

  create(): void {
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    this.cameras.main.fadeIn(300, 205, 239, 253);
    this.add.rectangle(VIEW.width / 2, VIEW.height / 2, 900, 620, 0x0a0828, 0.72).setStrokeStyle(3, 0xffffff, 0.35);
    this.add.text(VIEW.width / 2, 92, '⚙', { fontFamily: FONT, fontSize: '56px', color: '#ffd34d' }).setOrigin(0.5);

    ROWS.forEach((row, i) => {
      const y = 180 + i * 100;
      const c = this.add.container(VIEW.width / 2, y);
      const icon = this.iconFor(row);
      const value = this.add.text(140, 0, '', { fontFamily: FONT, fontSize: '42px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 6 }).setOrigin(0, 0.5);
      c.add([icon, value]);
      this.rows.push(c);
      this.values.push(value);
    });
    this.frame = this.add.rectangle(VIEW.width / 2, 180, 820, 86).setStrokeStyle(8, 0xffd34d);
    this.tweens.add({ targets: this.frame, alpha: 0.6, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.time.addEvent({ delay: 500, loop: true, callback: () => { this.caretOn = !this.caretOn; this.refresh(); } });
    this.refresh();

    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  private iconFor(row: Row): Phaser.GameObjects.GameObject {
    if (row === 'logan' || row === 'islay') {
      const pic = new HeroPicture(this, -300, 30, row).setScale(0.9);
      this.add.existing(pic);
      return pic;
    }
    const label = { music: '♪  Music', sound: '🔊  Sound', back: '⌂  Back' }[row];
    return this.add.text(-340, 0, label, { fontFamily: FONT, fontSize: '40px', color: '#ffd34d' }).setOrigin(0, 0.5);
  }

  private refresh(): void {
    const s = settings();
    ROWS.forEach((row, i) => {
      const v = this.values[i];
      if (row === 'music' || row === 'sound') {
        const on = s[row];
        v.setText(on ? 'ON' : 'OFF').setColor(on ? '#8fe388' : '#ff8ac0');
      } else if (row === 'back') {
        v.setText('');
      } else {
        const editing = this.index === i;
        v.setText(s.names[row] + (editing && this.caretOn ? '|' : '')).setColor('#' + HEROES[row].trail.toString(16).padStart(6, '0'));
        v.setX(-200);
      }
    });
    this.frame.setY(this.rows[this.index].y);
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready) return;
    const row = ROWS[this.index];
    if (e.code === 'Escape') return this.leave();
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      this.index = Phaser.Math.Wrap(this.index + (e.code === 'ArrowUp' ? -1 : 1), 0, ROWS.length);
      Sfx.for(this).select(this.index % 2 === 0);
      return this.refresh();
    }
    if (row === 'music' || row === 'sound') {
      if (['ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) {
        updateSettings((s) => (s[row] = !s[row]));
        Music.for(this).refresh();
        Sfx.for(this).refresh();
        Sfx.for(this).select(settings()[row]);
      }
      return this.refresh();
    }
    if (row === 'back') {
      if (e.code === 'Enter' || e.code === 'Space') this.leave();
      return;
    }
    // A name row: type to change it.
    const hero: HeroId = row;
    if (e.code === 'Enter' || e.code === 'Tab') {
      this.index++;
      return this.refresh();
    }
    updateSettings((s) => {
      const name = s.names[hero];
      if (e.code === 'Backspace') s.names[hero] = [...name].slice(0, -1).join('') || '';
      else if (e.key.length === 1 && [...name].length < NAME_MAX) s.names[hero] = cleanName(name + e.key, name);
    });
    this.refresh();
  }

  private leave(): void {
    // An empty name goes back to the hero's own name.
    updateSettings((s) => {
      for (const h of ['logan', 'islay'] as const) {
        const n = cleanName(s.names[h], DEFAULT_SETTINGS.names[h]).trim();
        s.names[h] = n.charAt(0).toLocaleUpperCase() + n.slice(1); // finn → Finn
      }
    });
    Sfx.for(this).bye();
    this.scene.start('title');
  }
}
