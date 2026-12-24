import Phaser from 'phaser';
import { HEROES, MENUS, VIEW, type HeroId } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { storyImage, type StoryArtKey } from '../entities/storyArt';
import { trailTint } from '../entities/trailTint';
import { LEVELS, STAGE_SIZE, type LevelDef, type Theme } from '../levels';
import { buildBackdrop, FONT, SKY_FOR } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { Sfx } from '../systems/Sfx';
import { currentPlayer, levelPercent } from '../systems/Players';
import { fadeIn, fadeOut } from '../systems/fade';
import { frameSeconds } from '../systems/frame';

/** The hero stands below the stop (and its progress pill). */
const WALK_Y = 260;

/** Who lives in each world, shown on its stop. */
const WHO: Record<Theme, StoryArtKey> = { meadow: 'wolf', caves: 'wisp', workshop: 'morag', hills: 'dougie', volcano: 'dragon-well', space: 'zog', forest: 'clover', snow: 'yeti' };

/**
 * Level select (a little planet map): every level is open, so kids can go straight to a favourite.
 * ←/→ (or A/D) walk the hero along the path, Space/Enter plays, number keys jump straight to a level.
 * Each stage is a page of eight (card 028): walk off the right end of stage 1 and the map turns to stage 2.
 * ↑ steps up to the dress-up button (hats and trails, card 031) and Space opens it; ↓ steps back down.
 * Hold Esc to go back to choosing a hero (G8).
 */
export class MapScene extends Phaser.Scene {
  private hero: HeroId = 'logan';
  private index = 0;
  /** The first level on this page of the map, and the levels on it. */
  private first = 0;
  private page: LevelDef[] = [];
  private stops: Phaser.GameObjects.Container[] = [];
  private walker!: HeroPicture;
  private ring!: Phaser.GameObjects.Arc;
  /** The dress-up button, top left, and the gold frame shown while it's chosen. */
  private dressUp?: { box: Phaser.GameObjects.Container; frame: Phaser.GameObjects.Graphics };
  private onDressUp = false;
  private escHold!: EscHold;
  private ready = false;
  private going = false;

  constructor() {
    super('map');
  }

  init(data: { hero?: HeroId }): void {
    this.hero = data.hero ?? currentPlayer()?.hero ?? (this.registry.get('lastHero') as HeroId) ?? 'logan';
    this.index = Phaser.Math.Clamp((this.registry.get('lastLevel') as number) ?? 0, 0, LEVELS.length - 1);
    this.first = Math.floor(this.index / STAGE_SIZE) * STAGE_SIZE;
    this.page = LEVELS.slice(this.first, this.first + STAGE_SIZE);
    this.stops = [];
    this.dressUp = undefined;
    this.onDressUp = false;
    this.ready = false;
    this.going = false;
  }

  create(): void {
    Music.for(this).play('title');
    buildBackdrop(this, 0);
    fadeIn(this, 300);

    const xs = this.page.map((_, i) => 120 + i * ((VIEW.width - 240) / (STAGE_SIZE - 1)));
    const ys = this.page.map((_, i) => (i % 2 ? 360 : 290));
    // A dotted path joining the stops.
    const path = this.add.graphics();
    for (let i = 0; i + 1 < this.page.length; i++) {
      for (let t = 0.15; t < 0.9; t += 0.1) path.fillStyle(0xffffff, 0.7).fillCircle(Phaser.Math.Linear(xs[i], xs[i + 1], t), Phaser.Math.Linear(ys[i], ys[i + 1], t), 5);
    }
    this.drawStage();
    this.page.forEach((lv, i) => {
      const look = SKY_FOR[lv.theme];
      const disc = this.add.circle(0, 0, 78, look.near).setStrokeStyle(8, look.edge);
      const who = storyImage(this, WHO[lv.theme], 0, 46, 120).setFlipX(false);
      const num = this.add.text(0, -98, String(i + 1), { fontFamily: FONT, fontSize: '44px', color: '#ffd34d', stroke: '#0a0828', strokeThickness: 8 }).setOrigin(0.5);
      const parts: Phaser.GameObjects.GameObject[] = [disc, who, num];
      // Finished once: its secret tunnel is open. A little badge (a diamond over a down arrow) says so.
      const progress = currentPlayer()?.levels[lv.id];
      if (progress?.done) parts.push(...this.progressBadges(progress.bestGems, lv.data.diamonds.length));
      if (progress?.done && lv.data.lids.length > 0) {
        const badge = this.add.graphics();
        badge.fillStyle(0x0a0828, 0.85).fillCircle(58, 54, 26).lineStyle(3, 0xffd34d, 1).strokeCircle(58, 54, 26);
        badge.fillStyle(0xffd34d, 1).fillTriangle(48, 60, 68, 60, 58, 72);
        parts.push(badge, this.add.image(58, 46, 'diamond').setScale(0.9));
      }
      this.stops.push(this.add.container(xs[i], ys[i], parts));
    });
    const at = this.index - this.first;
    this.ring = this.add.circle(xs[at], ys[at], 84).setStrokeStyle(10, 0xffd34d).setFillStyle();
    this.tweens.add({ targets: this.ring, scale: 1.08, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.walker = new HeroPicture(this, xs[at], ys[at] + WALK_Y, this.hero).setHat(currentPlayer()?.hat).setScale(1.2);
    this.add.existing(this.walker);
    this.highlight(this.index, false);
    if (currentPlayer()) this.drawDressUp();

    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
    this.escHold = new EscHold(this, () => this.back());
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  /**
   * Which stage this is, in stars (one star, two stars: no reading, G5), and a signpost at the edge where the
   * path carries on to the other stage.
   */
  private drawStage(): void {
    const stage = this.first / STAGE_SIZE + 1;
    const stages = Math.ceil(LEVELS.length / STAGE_SIZE);
    const star = (x: number, y: number, r: number) => this.add.star(x, y, 5, r * 0.45, r, 0xffd34d).setStrokeStyle(3, 0xffffff);
    const cx = VIEW.width / 2;
    this.add.graphics().fillStyle(0x0a0828, 0.72).fillRoundedRect(cx - 35 - stage * 30, 24, 70 + stage * 60, 76, 38)
      .lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(cx - 35 - stage * 30, 24, 70 + stage * 60, 76, 38);
    for (let i = 0; i < stage; i++) star(cx + (i - (stage - 1) / 2) * 60, 64, 26);
    const signpost = (to: number, dir: 1 | -1) => {
      const x = dir > 0 ? VIEW.width - 70 : 70;
      const g = this.add.graphics({ x, y: 160 });
      const pts = [[-44, -30], [20, -30], [50, 0], [20, 30], [-44, 30]].map(([px, py]) => new Phaser.Math.Vector2(px * dir, py));
      g.fillStyle(0x0a0828, 0.8).fillPoints(pts, true).lineStyle(4, 0xffd34d, 1).strokePoints(pts, true);
      for (let i = 0; i < to; i++) star(x + (i - (to - 1) / 2) * 30, 160, 13);
      this.tweens.add({ targets: g, x: x + dir * 6, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    };
    if (stage < stages) signpost(stage + 1, 1);
    if (stage > 1) signpost(stage - 1, -1);
  }

  /** The dress-up button: the hero's face in their hat, a star in their trail colour, and the ↑ key. */
  private drawDressUp(): void {
    const p = currentPlayer();
    const pill = this.add.graphics();
    pill.fillStyle(0x0a0828, 0.72).fillRoundedRect(-108, -42, 216, 84, 42).lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(-108, -42, 216, 84, 42);
    const frame = this.add.graphics().setVisible(false);
    frame.lineStyle(8, 0xffd34d, 1).strokeRoundedRect(-114, -48, 228, 96, 48);
    const pic = new HeroPicture(this, -62, 36, this.hero).setHat(p?.hat).setScale(0.8);
    const star = this.add.star(6, 0, 5, 11, 25, trailTint(p?.trail === 'rainbow' ? 'gold' : p?.trail, HEROES[this.hero].trail, 0)).setStrokeStyle(3, 0xffffff);
    const key = this.add.graphics();
    key.fillStyle(0xffffff, 1).fillRoundedRect(44, -22, 44, 44, 10).fillStyle(0x1d3557, 1).fillTriangle(66, -12, 54, 8, 78, 8);
    this.dressUp = { box: this.add.container(130, 62, [pill, frame, pic, star, key]), frame };
  }

  /** Step up to the dress-up button, or back down to the path. */
  private chooseDressUp(on: boolean): void {
    if (!this.dressUp || on === this.onDressUp) return;
    this.onDressUp = on;
    this.dressUp.frame.setVisible(on);
    this.ring.setVisible(!on);
    this.tweens.killTweensOf(this.dressUp.box);
    this.tweens.add({ targets: this.dressUp.box, scale: on ? 1.08 : 1, duration: 200, ease: 'Back.Out' });
    Sfx.for(this).select(on);
  }

  private openDressUp(): void {
    this.going = true;
    Sfx.for(this).jingle();
    this.registry.set('lastLevel', this.index); // come back to the same stop
    fadeOut(this, 300, () => this.scene.start('dressup', { hero: this.hero }));
  }

  /**
   * Under a finished level: a green tick (completed), the most diamonds found out of all of them, and
   * how much is done (finishing is 50%, the rest fills up with diamonds; every diamond = 100%).
   */
  private progressBadges(gems: number, total: number): Phaser.GameObjects.GameObject[] {
    const pct = levelPercent({ done: true, bestGems: gems, bestScore: 0 }, total);
    const full = pct >= 100;
    const tick = this.add.graphics();
    tick.fillStyle(0x2c7a3a, 1).fillCircle(-58, 54, 24).lineStyle(3, 0xffffff, 1).strokeCircle(-58, 54, 24);
    tick.lineStyle(6, 0xffffff, 1).beginPath().moveTo(-70, 54).lineTo(-61, 63).lineTo(-45, 44).strokePath();
    const pill = this.add.graphics();
    pill.fillStyle(0x0a0828, 0.8).fillRoundedRect(-104, 92, 208, 70, 20).lineStyle(3, full ? 0xffd34d : 0xffffff, full ? 1 : 0.35).strokeRoundedRect(-104, 92, 208, 70, 20);
    // A bar that fills with the %.
    pill.fillStyle(0xffffff, 0.15).fillRoundedRect(-88, 140, 176, 12, 6);
    pill.fillStyle(full ? 0xffd34d : 0x8fe388, 1).fillRoundedRect(-88, 140, Math.max(12, (176 * pct) / 100), 12, 6);
    const gem = this.add.image(-80, 113, 'diamond').setScale(0.8);
    const style = { fontFamily: FONT, fontSize: '19px', color: '#ffffff' };
    const count = this.add.text(-66, 113, `${gems}/${total}`, style).setOrigin(0, 0.5);
    const per = this.add.text(94, 113, `${pct}%`, { ...style, color: full ? '#ffd34d' : '#8fe388' }).setOrigin(1, 0.5);
    return [tick, pill, gem, count, per];
  }

  update(_t: number, deltaMs: number): void {
    this.escHold.update(frameSeconds(deltaMs));
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready || this.going) return;
    const n = Number(e.key);
    if (Number.isInteger(n) && n >= 1 && n <= this.page.length) {
      this.highlight(this.first + n - 1, true);
      return this.play();
    }
    if (e.code === 'ArrowUp' || e.code === 'KeyW') return this.chooseDressUp(true);
    if (this.onDressUp) {
      if (e.code === 'Space' || e.code === 'Enter') this.openDressUp();
      else if (['ArrowDown', 'KeyS', 'ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(e.code)) this.chooseDressUp(false);
      return;
    }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.step(-1);
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') this.step(1);
    else if (e.code === 'Space' || e.code === 'Enter') this.play();
  }

  /** One stop along the path; past the end of the page, turn the map to the other stage. */
  private step(dir: 1 | -1): void {
    const next = Phaser.Math.Clamp(this.index + dir, 0, LEVELS.length - 1);
    if (next >= this.first && next < this.first + this.page.length) return this.highlight(next, true);
    this.going = true;
    Sfx.for(this).jingle();
    this.registry.set('lastLevel', next);
    fadeOut(this, 200, () => this.scene.restart({ hero: this.hero }));
  }

  private highlight(i: number, withSound: boolean): void {
    const moved = i !== this.index;
    this.index = i;
    const on = i - this.first;
    const stop = this.stops[on];
    this.ring.setPosition(stop.x, stop.y);
    this.stops.forEach((s, j) => {
      this.tweens.killTweensOf(s);
      this.tweens.add({ targets: s, scale: j === on ? 1 : 0.82, duration: 200, ease: 'Back.Out' });
    });
    this.tweens.killTweensOf(this.walker);
    if (moved) this.walker.face(stop.x >= this.walker.x ? 1 : -1);
    this.tweens.add({ targets: this.walker, x: stop.x, y: stop.y + WALK_Y, duration: 350, ease: 'Sine.InOut' });
    if (withSound && moved) Sfx.for(this).select(i % 2 === 1);
  }

  private play(): void {
    this.going = true;
    Sfx.for(this).jingle();
    this.registry.set('lastLevel', this.index);
    fadeOut(this, 350, () => this.scene.start('level', { hero: this.hero, level: this.index }));
  }

  private back(): void {
    if (this.going) return;
    this.going = true;
    Sfx.for(this).bye();
    this.scene.start('pick');
  }
}
