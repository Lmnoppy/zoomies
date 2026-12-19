import Phaser from 'phaser';
import { HEROES, MENUS, VIEW } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { Music } from '../systems/Music';
import { Sfx } from '../systems/Sfx';

/** Storyboard panel 1. Any key (except Esc) starts, so a toddler can't get it wrong (G2, G8). */
export class TitleScene extends Phaser.Scene {
  private leaving = false;

  constructor() {
    super('title');
  }

  init(): void {
    this.leaving = false;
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

    this.time.delayedCall(MENUS.inputGuard * 1000, () => {
      this.input.keyboard!.on('keydown', this.onKey, this);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
  }

  private onKey(e: KeyboardEvent): void {
    if (this.leaving || e.code === 'Escape') return;
    this.leaving = true;
    Sfx.for(this).jingle();
    this.cameras.main.fadeOut(300, 205, 239, 253);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('pick'));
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
