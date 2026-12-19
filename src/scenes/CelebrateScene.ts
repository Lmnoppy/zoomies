import Phaser from 'phaser';
import { MENUS, VIEW, type HeroId } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { makeFriend, type FriendId } from '../entities/Friends';
import { LEVELS } from '../levels';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { Sfx } from '../systems/Sfx';

interface CelebrateData {
  hero: HeroId;
  diamonds: number;
  total: number;
  /** Index of the level just finished. */
  level: number;
  /** The friend whose quest it was joins the party. */
  friend?: FriendId;
}

/**
 * Storyboard panel 8: every level ends in a party (G6). Confetti, the hero dancing, the diamond
 * tally and 3 stars, ALWAYS 3 (no grading toddlers). Any key goes straight on to the next level
 * (after the last level, back to the title).
 */
export class CelebrateScene extends Phaser.Scene {
  private result!: CelebrateData;
  private leaving = false;
  private escHold!: EscHold;

  constructor() {
    super('celebrate');
  }

  init(data: CelebrateData): void {
    this.result = {
      hero: data.hero ?? 'logan',
      diamonds: data.diamonds ?? 0,
      total: data.total ?? 0,
      level: data.level ?? 0,
      friend: data.friend,
    };
    this.leaving = false;
  }

  create(): void {
    buildBackdrop(this, 0);
    this.cameras.main.fadeIn(400, 205, 239, 253);
    const sfx = Sfx.for(this);
    // The bagpipe sting is still ringing from the level; the calm air comes back in after it.
    this.time.delayedCall(1800, () => Music.for(this).play('title'));
    const cx = VIEW.width / 2;

    // Confetti in the heroes' and tartan colours, falling gently.
    this.add.particles(0, -20, 'confetti', {
      x: { min: 0, max: VIEW.width },
      lifespan: 4500,
      speedY: { min: 80, max: 180 },
      speedX: { min: -40, max: 40 },
      rotate: { start: 0, end: 360 },
      tint: [0xffd166, 0xe0559b, 0x2f6fde, 0x2a9d8f, 0x8e44ad, 0x6ec6ff],
      frequency: 60,
      quantity: 2,
    });

    // The hero dances: a slow hop with squash and stretch.
    const pic = new HeroPicture(this, cx, 470, this.result.hero).setScale(2.4);
    this.add.existing(pic);
    this.tweens.add({ targets: pic, y: 430, scaleY: 2.7, scaleX: 2.2, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.tweens.add({ targets: pic, angle: { from: -6, to: 6 }, duration: 760, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    if (this.result.friend) {
      const id = this.result.friend;
      const friend = makeFriend(this, id, cx + 230, 540).setScale(id === 'wisp' ? 1.6 : 1.3);
      if (id === 'wisp') friend.setY(380);
      if (id === 'ember') (friend as unknown as { getWell(): void }).getWell(); // all better at the party
      this.tweens.add({ targets: friend, angle: { from: -8, to: 8 }, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      sfx.woo();
    }

    // Diamond tally: gem icon and the number (the number is for the grown-up, G5).
    // Shown as "94 / 144"; turns gold if every diamond was found.
    const allFound = this.result.total > 0 && this.result.diamonds >= this.result.total;
    const tally = this.add
      .text(cx + 30, 560, `${this.result.diamonds} / ${this.result.total}`, {
        fontFamily: FONT,
        fontSize: '64px',
        color: allFound ? '#ffd166' : '#ffffff',
        stroke: '#1d3557',
        strokeThickness: 10,
      })
      .setOrigin(0.5, 0.5);
    this.add.image(tally.x - tally.width / 2 - 45, 560, 'diamond').setScale(2.4);

    // Three stars pop in one by one with a chime each. Always three.
    [-1, 0, 1].forEach((i, n) => {
      const star = this.add.star(cx + i * 130, 150 - (i === 0 ? 20 : 0), 5, 26, 58, 0xffd166).setStrokeStyle(6, 0xffffff).setScale(0);
      this.time.delayedCall(500 + n * 450, () => {
        sfx.select(n > 0);
        this.tweens.add({ targets: star, scale: 1, angle: 360, duration: 450, ease: 'Back.Out' });
      });
    });

    this.escHold = new EscHold(this, () => this.go('title'));
    // Let the party play a moment before a key can end it, then any key plays again.
    this.time.delayedCall(MENUS.inputGuard * 1000 + 2000, () => this.input.keyboard!.on('keydown', this.onKey, this));
    this.time.delayedCall(15000, () => this.goNext());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
  }

  update(_t: number, deltaMs: number): void {
    this.escHold.update(Math.min(deltaMs / 1000, 1 / 20));
  }

  private onKey(e: KeyboardEvent): void {
    if (e.code !== 'Escape') this.goNext();
  }

  /**
   * Straight on to the next level, or back to the title after the last one (the Pick screen then
   * remembers your hero). With the grown-up `?level=` shortcut, replay the same level instead, so
   * testing one level stays on that level.
   */
  private goNext(): void {
    const devLevel = this.registry.get('devLevel') as number | undefined;
    if (devLevel !== undefined) this.go('level', devLevel);
    else if (this.result.level + 1 < LEVELS.length) this.go('level', this.result.level + 1);
    else this.go('title');
  }

  private go(scene: 'level' | 'title', level = 0): void {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.for(this).jingle();
    this.cameras.main.fadeOut(350, 205, 239, 253);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
      this.scene.start(scene, { hero: this.result.hero, level }),
    );
  }
}
