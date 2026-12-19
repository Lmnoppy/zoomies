import Phaser from 'phaser';
import { HEROES, MENUS, VIEW } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { Music } from '../systems/Music';
import { Sfx } from '../systems/Sfx';
import { HoldTimer } from '../systems/HoldTimer';

/** Storyboard panel 1. Any key (except Esc) starts, so a toddler can't get it wrong (G2, G8). */
export class TitleScene extends Phaser.Scene {
  private leaving = false;
  /** Hold S for a moment to open Settings (a tap or mashing never does, G8). */
  private settingsHold = new HoldTimer(1.2);
  private sKey!: Phaser.Input.Keyboard.Key;
  private gearRing!: Phaser.GameObjects.Graphics;
  private sWasDown = false;
  private ready = false;

  constructor() {
    super('title');
  }

  init(): void {
    this.leaving = false;
    this.settingsHold = new HoldTimer(1.2);
    this.sWasDown = false;
    this.ready = false;
  }

  create(): void {
    Music.for(this).play('title'); // starts once the first key unlocks sound
    buildBackdrop(this, 0);
    this.cameras.main.fadeIn(400, 205, 239, 253);

    const logo = this.add
      .text(VIEW.width / 2, 170, 'ZOOMIES', {
        fontFamily: FONT,
        fontSize: '140px',
        color: '#ffd166',
        stroke: '#1d3557',
        strokeThickness: 14,
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: logo, y: 180, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // The heroes zip in from both sides with their trail colours, then bob gently.
    this.zipIn('logan', -200, VIEW.width / 2 - 140, 1);
    this.zipIn('islay', VIEW.width + 200, VIEW.width / 2 + 140, -1);

    // "Press a key" shown as a big key icon, no words needed (G5).
    const key = this.add.container(VIEW.width / 2, 600, [
      this.add.rectangle(0, 6, 150, 74, 0x1d3557, 0.35),
      this.add.rectangle(0, 0, 150, 74, 0xffffff).setStrokeStyle(5, 0x1d3557),
      this.add.rectangle(0, 0, 100, 10, 0x1d3557, 0.25),
    ]);
    this.tweens.add({ targets: key, scale: 1.08, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // A small gear in the corner: hold S to open Settings (music, sound, names).
    const gx = VIEW.width - 70;
    const gy = VIEW.height - 64;
    this.add.circle(gx, gy, 38, 0x0a0828, 0.72).setStrokeStyle(3, 0xffffff, 0.35);
    this.add.text(gx, gy - 2, '⚙', { fontFamily: FONT, fontSize: '40px', color: '#ffd34d' }).setOrigin(0.5);
    this.add.text(gx - 54, gy, 'hold S', { fontFamily: FONT, fontSize: '20px', color: '#ffffff' }).setOrigin(1, 0.5).setAlpha(0.7);
    this.gearRing = this.add.graphics();
    this.sKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S, false);

    this.time.delayedCall(MENUS.inputGuard * 1000, () => {
      this.ready = true;
      this.input.keyboard!.on('keydown', this.onKey, this);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
  }

  update(_t: number, deltaMs: number): void {
    if (this.leaving) return;
    // A quick tap of S still starts the game like any other key (G2); only a steady hold opens Settings.
    if (this.sWasDown && !this.sKey.isDown && this.ready) return this.start();
    this.sWasDown = this.sKey.isDown;
    const done = this.settingsHold.update(this.sKey.isDown, Math.min(deltaMs / 1000, 1 / 20));
    this.gearRing.clear();
    if (this.settingsHold.progress > 0) {
      this.gearRing.lineStyle(6, 0xffd34d, 1).beginPath()
        .arc(VIEW.width - 70, VIEW.height - 64, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.settingsHold.progress).strokePath();
    }
    if (done) {
      this.leaving = true;
      Sfx.for(this).jingle();
      this.scene.start('settings');
    }
  }

  private onKey(e: KeyboardEvent): void {
    if (e.code === 'Escape' || e.code === 'KeyS') return; // S waits: a tap starts (below), a hold opens Settings
    this.start();
  }

  private start(): void {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.for(this).jingle();
    this.cameras.main.fadeOut(300, 205, 239, 253);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('players'));
  }

  private zipIn(id: keyof typeof HEROES, fromX: number, toX: number, dir: 1 | -1): void {
    const y = 470;
    const pic = new HeroPicture(this, fromX, y, id).setScale(1.6);
    pic.face(dir);
    this.add.existing(pic);
    const streak = this.add.rectangle(fromX, y - 58, 10, 60, HEROES[id].trail, 0.5).setOrigin(dir > 0 ? 1 : 0, 0.5);
    this.tweens.add({
      targets: pic,
      x: toX,
      duration: 900,
      delay: 300,
      ease: 'Cubic.Out',
      onUpdate: () => {
        streak.width = Math.abs(pic.x - fromX);
        streak.x = pic.x - dir * 30;
        streak.setOrigin(dir > 0 ? 1 : 0, 0.5);
      },
      onComplete: () => {
        this.tweens.add({ targets: streak, alpha: 0, duration: 400 });
        this.tweens.add({ targets: pic, y: y - 12, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      },
    });
  }
}
