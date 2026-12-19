import Phaser from 'phaser';
import { MENUS, VIEW, type HeroId } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { storyImage, type StoryArtKey } from '../entities/storyArt';
import { LEVELS } from '../levels';
import { buildBackdrop, FONT, SKY_FOR } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { Sfx } from '../systems/Sfx';
import { settings } from '../systems/Settings';

/** Who lives in each world, shown on its stop. */
const WHO: Record<string, StoryArtKey> = { L01: 'wolf', L02: 'wisp', L03: 'morag', L04: 'dougie', L05: 'dragon-well' };

/**
 * Level select (a little planet map): every level is open, so kids can go straight to a favourite.
 * ←/→ (or A/D) walk the hero along the path, Space/Enter plays, 1–5 jump straight to a level.
 * Hold Esc to go back to choosing a hero (G8).
 */
export class MapScene extends Phaser.Scene {
  private hero: HeroId = 'logan';
  private index = 0;
  private stops: Phaser.GameObjects.Container[] = [];
  private walker!: HeroPicture;
  private ring!: Phaser.GameObjects.Arc;
  private escHold!: EscHold;
  private ready = false;
  private going = false;

  constructor() {
    super('map');
  }

  init(data: { hero?: HeroId }): void {
    this.hero = data.hero ?? (this.registry.get('lastHero') as HeroId) ?? 'logan';
    this.index = Phaser.Math.Clamp((this.registry.get('lastLevel') as number) ?? 0, 0, LEVELS.length - 1);
    this.stops = [];
    this.ready = false;
    this.going = false;
  }

  create(): void {
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    this.cameras.main.fadeIn(300, 205, 239, 253);

    const xs = LEVELS.map((_, i) => 170 + i * ((VIEW.width - 340) / (LEVELS.length - 1)));
    const ys = LEVELS.map((_, i) => (i % 2 ? 470 : 390));
    // A dotted path joining the stops.
    const path = this.add.graphics();
    for (let i = 0; i + 1 < LEVELS.length; i++) {
      for (let t = 0.15; t < 0.9; t += 0.1) path.fillStyle(0xffffff, 0.7).fillCircle(Phaser.Math.Linear(xs[i], xs[i + 1], t), Phaser.Math.Linear(ys[i], ys[i + 1], t), 5);
    }
    LEVELS.forEach((lv, i) => {
      const look = SKY_FOR[lv.theme];
      const disc = this.add.circle(0, 0, 78, look.near).setStrokeStyle(8, look.edge);
      const who = storyImage(this, WHO[lv.id], 0, 46, 120).setFlipX(false);
      const num = this.add.text(0, -98, String(i + 1), { fontFamily: FONT, fontSize: '44px', color: '#ffd34d', stroke: '#0a0828', strokeThickness: 8 }).setOrigin(0.5);
      const parts: Phaser.GameObjects.GameObject[] = [disc, who, num];
      // Finished once: its secret tunnel is open. A little badge (a diamond over a down arrow) says so.
      if (settings().cleared.includes(lv.id) && lv.data.lids.length > 0) {
        const badge = this.add.graphics();
        badge.fillStyle(0x0a0828, 0.85).fillCircle(58, 54, 26).lineStyle(3, 0xffd34d, 1).strokeCircle(58, 54, 26);
        badge.fillStyle(0xffd34d, 1).fillTriangle(48, 60, 68, 60, 58, 72);
        parts.push(badge, this.add.image(58, 46, 'diamond').setScale(0.9));
      }
      this.stops.push(this.add.container(xs[i], ys[i], parts));
    });
    this.ring = this.add.circle(xs[this.index], ys[this.index], 92).setStrokeStyle(10, 0xffd34d).setFillStyle();
    this.tweens.add({ targets: this.ring, scale: 1.08, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.walker = new HeroPicture(this, xs[this.index], ys[this.index] + 150, this.hero).setScale(1.2);
    this.add.existing(this.walker);
    this.highlight(this.index, false);

    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
    this.escHold = new EscHold(this, () => this.back());
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  update(_t: number, deltaMs: number): void {
    this.escHold.update(Math.min(deltaMs / 1000, 1 / 20));
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready || this.going) return;
    const n = Number(e.key);
    if (Number.isInteger(n) && n >= 1 && n <= LEVELS.length) {
      this.highlight(n - 1, true);
      return this.play();
    }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.highlight(Math.max(0, this.index - 1), true);
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') this.highlight(Math.min(LEVELS.length - 1, this.index + 1), true);
    else if (e.code === 'Space' || e.code === 'Enter') this.play();
  }

  private highlight(i: number, withSound: boolean): void {
    const moved = i !== this.index;
    this.index = i;
    const stop = this.stops[i];
    this.ring.setPosition(stop.x, stop.y);
    this.stops.forEach((s, j) => {
      this.tweens.killTweensOf(s);
      this.tweens.add({ targets: s, scale: j === i ? 1.1 : 0.9, duration: 200, ease: 'Back.Out' });
    });
    this.tweens.killTweensOf(this.walker);
    if (moved) this.walker.face(stop.x >= this.walker.x ? 1 : -1);
    this.tweens.add({ targets: this.walker, x: stop.x, y: stop.y + 150, duration: 350, ease: 'Sine.InOut' });
    if (withSound && moved) Sfx.for(this).select(i % 2 === 1);
  }

  private play(): void {
    this.going = true;
    Sfx.for(this).jingle();
    this.registry.set('lastLevel', this.index);
    this.cameras.main.fadeOut(350, 205, 239, 253);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('level', { hero: this.hero, level: this.index }));
  }

  private back(): void {
    if (this.going) return;
    this.going = true;
    Sfx.for(this).bye();
    this.scene.start('pick');
  }
}
