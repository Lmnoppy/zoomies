import Phaser from 'phaser';
import { HEROES, MENUS, VIEW, type HeroId } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { buildBackdrop } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { Sfx } from '../systems/Sfx';
import { currentPlayer, updatePlayers } from '../systems/Players';
import { ABILITIES } from '../config/abilities';
import { FONT } from '../systems/Backdrop';

const ORDER: HeroId[] = ['logan', 'islay'];

/**
 * Storyboard panel 2: the player's name at the top, a card per hero with their name and what they can
 * do (icons for kids, words and keys for grown-ups). ←/→ (or A/D) move the glowing frame, Space/Enter
 * picks, 1/2 pick directly. The choice is saved to the player.
 */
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
    const fav = currentPlayer()?.hero ?? (this.registry.get('lastHero') as HeroId);
    this.index = Math.max(0, ORDER.indexOf(fav));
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
      const y = VIEW.height / 2 + 50;
      const card = this.add.container(x, y, [
        this.add.rectangle(0, 18, 400, 580, 0x1d3557, 0.25),
        this.add.rectangle(0, 10, 400, 580, 0xffffff, 0.92).setStrokeStyle(6, HEROES[id].trim),
        this.add.rectangle(0, 50, 360, 64, HEROES[id].trail, 0.6),
      ]);
      card.add(this.add.text(0, 50, HEROES[id].name, { fontFamily: FONT, fontSize: '42px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 8 }).setOrigin(0.5));
      const pic = new HeroPicture(this, 0, 10, id).setHat(currentPlayer()?.hat).setScale(2.4);
      pic.face(i === 0 ? 1 : -1);
      card.add(pic);
      // What this hero can do: a big icon each, then the name and key for grown-ups.
      ABILITIES[id].forEach((ab, j) => {
        const ay = 106 + j * 47;
        card.add(this.add.text(-165, ay, ab.icon, { fontFamily: FONT, fontSize: '32px' }).setOrigin(0, 0.5));
        card.add(this.add.text(-115, ay - 9, ab.name, { fontFamily: FONT, fontSize: '17px', color: '#1d3557', wordWrap: { width: 290 } }).setOrigin(0, 0.5));
        card.add(this.add.text(-115, ay + 12, ab.keys, { fontFamily: FONT, fontSize: '15px', color: '#6d597a' }).setOrigin(0, 0.5));
      });
      this.cards.push(card);
    });
    const who = currentPlayer();
    if (who) this.add.text(VIEW.width / 2, 48, who.name, { fontFamily: FONT, fontSize: '52px', color: '#ffd34d', stroke: '#0a0828', strokeThickness: 10 }).setOrigin(0.5);
    this.frame = this.add.rectangle(0, 0, 430, 610).setStrokeStyle(12, 0xffd166).setDepth(5);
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
    this.frame.setPosition(card.x, card.y + 10);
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
    const who = currentPlayer();
    if (who) updatePlayers(() => (who.hero = hero));
    this.registry.set('swordTier', 0);
    this.registry.set('score', 0); // a new game starts the score at 0
    this.cameras.main.fadeOut(350, 205, 239, 253);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('map', { hero }));
  }

  private goBack(): void {
    if (this.picked) return;
    this.picked = true;
    Sfx.for(this).bye();
    this.scene.start('players');
  }
}
