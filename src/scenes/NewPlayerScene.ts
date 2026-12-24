import Phaser from 'phaser';
import { MENUS, VIEW } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { addPlayer, updatePlayers } from '../systems/Players';
import { NAME_MAX, cleanName } from '../systems/Settings';
import { Sfx } from '../systems/Sfx';
import { fadeIn } from '../systems/fade';
import { frameSeconds } from '../systems/frame';

/**
 * A new player: type the kid's name (a grown-up can help), Enter to carry on to picking a hero.
 * Letters, spaces, - and ' only, up to 10. Backspace rubs out. Hold Esc to go back (G8).
 */
export class NewPlayerScene extends Phaser.Scene {
  private name = '';
  private text!: Phaser.GameObjects.Text;
  private go!: Phaser.GameObjects.Text;
  private caretOn = true;
  private escHold!: EscHold;
  private ready = false;
  private done = false;

  constructor() {
    super('newplayer');
  }

  init(): void {
    this.name = '';
    this.ready = false;
    this.done = false;
  }

  create(): void {
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    fadeIn(this, 300);
    const cx = VIEW.width / 2;
    // Both heroes wave hello either side of a big name box with a blinking line: "type here".
    const a = new HeroPicture(this, cx - 420, 470, 'logan').setScale(2.2);
    const b = new HeroPicture(this, cx + 420, 470, 'islay').setScale(2.2);
    b.face(-1);
    this.add.existing(a);
    this.add.existing(b);
    this.tweens.add({ targets: [a, b], y: 455, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.add.rectangle(cx, 340, 600, 120, 0x0a0828, 0.75).setStrokeStyle(6, 0xffd34d);
    this.text = this.add.text(cx, 340, '', { fontFamily: FONT, fontSize: '64px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 8 }).setOrigin(0.5);
    this.go = this.add.text(cx, 470, '⏎', { fontFamily: FONT, fontSize: '64px', color: '#8fe388', stroke: '#0a0828', strokeThickness: 8 }).setOrigin(0.5).setVisible(false);
    this.tweens.add({ targets: this.go, scale: 1.12, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.time.addEvent({ delay: 500, loop: true, callback: () => { this.caretOn = !this.caretOn; this.refresh(); } });
    this.refresh();

    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
    this.escHold = new EscHold(this, () => this.leave('players'));
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  update(_t: number, deltaMs: number): void {
    this.escHold.update(frameSeconds(deltaMs));
  }

  private refresh(): void {
    this.text.setText(this.name + (this.caretOn ? '|' : ' '));
    this.go.setVisible(this.name.trim().length > 0);
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready || this.done) return;
    if (e.code === 'Enter') {
      if (!this.name.trim()) return;
      let ok = false;
      updatePlayers((d) => (ok = !!addPlayer(d, this.name)));
      if (ok) this.leave('pick');
      return;
    }
    if (e.code === 'Backspace') this.name = [...this.name].slice(0, -1).join('');
    else if (e.key.length === 1 && [...this.name].length < NAME_MAX) {
      const next = cleanName(this.name + e.key, this.name);
      if (next !== this.name) Sfx.for(this).select([...next].length % 2 === 0);
      this.name = next;
    }
    this.refresh();
  }

  private leave(scene: string): void {
    if (this.done) return;
    this.done = true;
    if (scene === 'pick') Sfx.for(this).jingle();
    else Sfx.for(this).bye();
    this.scene.start(scene);
  }
}
