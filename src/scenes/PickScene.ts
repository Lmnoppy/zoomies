import Phaser from 'phaser';
import { HEROES, MENUS, VIEW, type HeroId } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { buildBackdrop } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { Sfx } from '../systems/Sfx';
import { settings } from '../systems/Settings';
import { FONT } from '../systems/Backdrop';

const ORDER: HeroId[] = ['logan', 'islay'];

/** Storyboard panel 2: ←/→ (or A/D) moves the glowing frame, Space/Enter picks, 1/2 pick directly. */
export class PickScene extends Phaser.Scene {
  private index = 0;
  private frame!: Phaser.GameObjects.Rectangle;
  private cards: Phaser.GameObjects.Container[] = [];
  private escHold!: EscHold;
  private ready = false;
  private picked = false;
  private keys!: Record<'left' | 'a' | 'right' | 'd' | 'one' | 'two' | 'space' | 'enter', Phaser.Input.Keyboard.Key>;

  constructor() {
    super('pick');
  }

  init(): void {
    // Start on the hero played last time, so coming back round from the title keeps your choice.
    this.index = Math.max(0, ORDER.indexOf(this.registry.get('lastHero') as HeroId));
    this.cards = [];
    this.ready = false;
    this.picked = false;
  }

  create(): void {
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    this.cameras.main.fadeIn(300, 205, 239, 253);

    ORDER.forEach((id, i) => {
      const x = VIEW.width / 2 + (i === 0 ? -230 : 230);
      const y = VIEW.height / 2 + 20;
      const card = this.add.container(x, y, [
        this.add.rectangle(0, 8, 340, 440, 0x1d3557, 0.25),
        this.add.rectangle(0, 0, 340, 440, 0xffffff, 0.92).setStrokeStyle(6, HEROES[id].trim),
        this.add.rectangle(0, 150, 300, 70, HEROES[id].trail, 0.6),
      ]);
      // The hero's name (kids can change it in Settings).
      card.add(this.add.text(0, 150, settings().names[id].trim(), { fontFamily: FONT, fontSize: '44px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 8 }).setOrigin(0.5));
      const pic = new HeroPicture(this, 0, 120, id).setScale(3);
      pic.face(i === 0 ? 1 : -1);
      card.add(pic);
      this.cards.push(card);
    });
    this.frame = this.add.rectangle(0, 0, 370, 470).setStrokeStyle(12, 0xffd166).setDepth(5);
    this.tweens.add({ targets: this.frame, alpha: 0.6, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.highlight(this.index, false);

    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = this.input.keyboard!.addKeys({
      left: K.LEFT, a: K.A, right: K.RIGHT, d: K.D, one: K.ONE, two: K.TWO, space: K.SPACE, enter: K.ENTER,
    }) as typeof this.keys;
    this.escHold = new EscHold(this, () => this.goBack());
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  update(_t: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 1 / 20);
    this.escHold.update(dt);
    // JustDown is true once per press, so read every key each frame before combining them.
    const jd = Object.fromEntries(
      Object.entries(this.keys).map(([name, key]) => [name, Phaser.Input.Keyboard.JustDown(key)]),
    ) as Record<keyof typeof this.keys, boolean>;
    const left = jd.left || jd.a;
    const right = jd.right || jd.d;
    const { one, two } = jd;
    const go = jd.space || jd.enter;
    // Keys are read (and so cleared) even during the guard, so a press from before can't fire late.
    if (!this.ready || this.picked) return;

    if (one) return this.pick(0);
    if (two) return this.pick(1);
    if (left && this.index !== 0) this.highlight(0, true);
    if (right && this.index !== 1) this.highlight(1, true);
    if (go) this.pick(this.index);
  }

  private highlight(i: number, withSound: boolean): void {
    this.index = i;
    const card = this.cards[i];
    this.frame.setPosition(card.x, card.y);
    this.cards.forEach((c, j) => {
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scale: j === i ? 1.05 : 0.92, duration: 200, ease: 'Back.Out' });
    });
    if (withSound) Sfx.for(this).select(i === 1);
  }

  private pick(i: number): void {
    if (this.picked) return;
    this.picked = true;
    this.highlight(i, false);
    Sfx.for(this).jingle();
    const hero = ORDER[i];
    this.registry.set('swordTier', 0);
    this.registry.set('score', 0); // a new game starts the score at 0 // a new game starts with no sword
    this.cameras.main.fadeOut(350, 205, 239, 253);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('map', { hero }));
  }

  private goBack(): void {
    if (this.picked) return;
    this.picked = true;
    Sfx.for(this).bye();
    this.scene.start('title');
  }
}
