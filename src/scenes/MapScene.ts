import Phaser from 'phaser';
import { HEROES, MAP, MENUS, VIEW, type HeroId } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { drawMapLand, drawPlace } from '../entities/mapArt';
import { trailTint } from '../entities/trailTint';
import { LEVELS, STAGE_SIZE, type LevelDef } from '../levels';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { Sfx } from '../systems/Sfx';
import { currentPlayer, levelPercent, type LevelProgress } from '../systems/Players';
import { fadeIn, fadeOut } from '../systems/fade';
import { TALE_BEFORE_STAGE, taleDue, type TalePart } from '../config/tale';
import { heardTales } from './TaleScene';
import { frameSeconds } from '../systems/frame';
import { alongRoad, arriveFrom, runTime } from '../systems/mapPath';

/** The road, from off the left of the screen to off the right, so stop `n` is at `n + 1` along it. */
const ROAD = [MAP.roadIn, ...MAP.stops, MAP.roadOut];
/** Stops at the back have their place behind them; stops at the front have it in front. */
const atBack = (stop: number) => stop % 2 === 1;

/**
 * Level select: a picture map of the planet (card 032), a winding road through a wee place for each level.
 * Every level is open, so kids can go straight to a favourite.
 * ←/→ (or A/D) run the hero along the road, Space/Enter plays, number keys jump straight to a level.
 * Each stage is a page of eight (card 028): walk off the right end of stage 1 and the map turns to stage 2.
 * ↑ steps up to the dress-up button (hats and trails, card 031) and Space opens it; ↓ steps back down.
 * The narrator's part of the big story plays before a stage's map the first time (card 034); B tells it again.
 * Hold Esc to go back to choosing a hero (G8).
 */
export class MapScene extends Phaser.Scene {
  private hero: HeroId = 'logan';
  private index = 0;
  /** The first level on this page of the map, and the levels on it. */
  private first = 0;
  private page: LevelDef[] = [];
  /** Each level's place on the map (the chosen one grows a little). */
  private places: Phaser.GameObjects.Container[] = [];
  /** Where the hero is along the road, in stops (0 = this page's first level). */
  private readonly walk = { at: 0 };
  private walker!: HeroPicture;
  private ring!: Phaser.GameObjects.Ellipse;
  /** The dress-up button, top left, and the gold frame shown while it's chosen. */
  private dressUp?: { box: Phaser.GameObjects.Container; frame: Phaser.GameObjects.Graphics };
  private onDressUp = false;
  private escHold!: EscHold;
  private ready = false;
  private going = false;
  /** Off to the narrator's story instead of showing the map. */
  private telling = false;

  constructor() {
    super('map');
  }

  init(data: { hero?: HeroId }): void {
    this.hero = data.hero ?? currentPlayer()?.hero ?? (this.registry.get('lastHero') as HeroId) ?? 'logan';
    this.index = Phaser.Math.Clamp((this.registry.get('lastLevel') as number) ?? 0, 0, LEVELS.length - 1);
    this.first = Math.floor(this.index / STAGE_SIZE) * STAGE_SIZE;
    this.page = LEVELS.slice(this.first, this.first + STAGE_SIZE);
    this.walk.at = arriveFrom(this.registry.get('mapFrom') as number | undefined, this.index, this.first, this.page.length);
    this.registry.remove('mapFrom');
    this.places = [];
    this.dressUp = undefined;
    this.onDressUp = false;
    this.ready = false;
    this.going = false;
    this.telling = false;
  }

  create(): void {
    const stage = this.first / STAGE_SIZE + 1;
    const due = currentPlayer() && taleDue(stage, heardTales());
    if (due) return this.tell(due);
    Music.for(this).play('title');
    const stages = Math.ceil(LEVELS.length / STAGE_SIZE);
    // Stage 2 has the storyboard's rosier evening sky, and stage 3 the volcano's red one, so the maps look different at a glance.
    buildBackdrop(this, 0, (['meadow', 'workshop', 'volcano'] as const)[(stage - 1) % 3], stage < 3);
    fadeIn(this, 300);

    // The road only carries on off the screen where there's another stage to go to.
    drawMapLand(this, this.page.map((lv) => lv.theme), {
      points: ROAD, from: stage > 1 ? 0 : 1, to: stage < stages ? ROAD.length - 1 : this.page.length,
    });
    this.drawStage(stage, stages);
    this.page.forEach((lv, i) => {
      const { x, y } = MAP.stops[i];
      const progress = currentPlayer()?.levels[lv.id];
      const total = lv.data.diamonds.length;
      const full = levelPercent(progress, total) >= 100;
      this.add.ellipse(x, y, 66, 32, full ? 0xffd34d : 0xfff3d6).setStrokeStyle(4, 0x1d3557);
      this.places.push(drawPlace(this, lv.theme, x, atBack(i) ? y - 34 : y + 158, stage));
      this.drawLabel(x, atBack(i) ? y + 46 : y + 178, i + 1, progress, total);
      // Finished once: its secret tunnel is open. A little badge (a diamond over a down arrow) says so.
      if (progress?.done && lv.data.lids.length > 0) {
        const badge = this.add.graphics({ x: x - 72, y: atBack(i) ? y - 58 : y + 128 });
        badge.fillStyle(0x0a0828, 0.85).fillCircle(0, 0, 18).lineStyle(2, 0xffd34d, 1).strokeCircle(0, 0, 18);
        badge.fillStyle(0xffd34d, 1).fillTriangle(-7, 4, 7, 4, 0, 12);
        this.add.image(badge.x, badge.y - 5, 'diamond').setScale(0.6);
      }
    });
    const at = MAP.stops[this.index - this.first];
    this.ring = this.add.ellipse(at.x, at.y, 84, 44).setStrokeStyle(7, 0xffd34d).setFillStyle();
    this.tweens.add({ targets: this.ring, scale: 1.12, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.walker = new HeroPicture(this, 0, 0, this.hero).setHat(currentPlayer()?.hat).setScale(1.15);
    this.add.existing(this.walker);
    this.placeWalker();
    this.highlight(this.index, false, MAP.runInDelay);
    if (currentPlayer()) this.drawDressUp();
    this.drawBook();

    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
    this.escHold = new EscHold(this, () => this.back());
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
  }

  /**
   * Which stage this is, in stars (one star, two stars: no reading, G5), and a signpost at the edge where the
   * path carries on to the other stage.
   */
  private drawStage(stage: number, stages: number): void {
    const star = (x: number, y: number, r: number) => this.add.star(x, y, 5, r * 0.45, r, 0xffd34d).setStrokeStyle(3, 0xffffff);
    const cx = VIEW.width / 2;
    this.add.graphics().fillStyle(0x0a0828, 0.72).fillRoundedRect(cx - 35 - stage * 30, 24, 70 + stage * 60, 76, 38)
      .lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(cx - 35 - stage * 30, 24, 70 + stage * 60, 76, 38);
    for (let i = 0; i < stage; i++) star(cx + (i - (stage - 1) / 2) * 60, 64, 26);
    const signpost = (to: number, x: number, y: number, dir: 1 | -1) => {
      this.add.rectangle(x, y + 62, 10, 74, 0x7f5539).setStrokeStyle(3, 0x1d3557);
      const g = this.add.graphics();
      const pts = [[-42, -28], [18, -28], [46, 0], [18, 28], [-42, 28]].map(([px, py]) => new Phaser.Math.Vector2(px * dir, py));
      g.fillStyle(0x0a0828, 0.9).fillPoints(pts, true).lineStyle(4, 0xffd34d, 1).strokePoints(pts, true);
      const board = this.add.container(x, y, [g]);
      for (let i = 0; i < to; i++) board.add(star((i - (to - 1) / 2) * 28, 0, 12));
      this.tweens.add({ targets: board, x: x + dir * 5, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    };
    if (stage < stages) signpost(stage + 1, VIEW.width - 58, 508, 1);
    if (stage > 1) signpost(stage - 1, 56, 340, -1);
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

  /** A wee storybook, top right: B tells this stage's part of the big story again. */
  private drawBook(): void {
    const g = this.add.graphics({ x: VIEW.width - 170, y: 62 });
    g.fillStyle(0x0a0828, 0.72).fillRoundedRect(-74, -42, 148, 84, 42).lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(-74, -42, 148, 84, 42);
    g.fillStyle(0xe0559b, 1).fillRoundedRect(-54, -22, 56, 44, 6);
    g.fillStyle(0xfff3d6, 1).fillRect(-50, -18, 23, 35).fillRect(-25, -18, 23, 35);
    g.fillStyle(0xffffff, 1).fillRoundedRect(16, -22, 44, 44, 10);
    this.add.star(g.x - 38, g.y, 5, 4, 9, 0xffd34d);
    this.add.text(g.x + 38, g.y, 'B', { fontFamily: FONT, fontSize: '28px', color: '#1d3557' }).setOrigin(0.5);
  }

  /** Hand over to the narrator; the story comes back to this map when it's done. */
  private tell(part: TalePart): void {
    this.telling = true;
    this.registry.set('lastLevel', this.index);
    this.scene.start('tale', { part, hero: this.hero });
  }

  private tellAgain(): void {
    const part = TALE_BEFORE_STAGE[this.first / STAGE_SIZE];
    if (!part) return;
    this.going = true;
    Sfx.for(this).jingle();
    fadeOut(this, 300, () => this.tell(part));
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
   * A level's number, and once it's finished: a green tick, the most diamonds found out of all of them, and
   * how much is done (finishing is 50%, the rest fills up with diamonds; every diamond = 100% and gold).
   */
  private drawLabel(x: number, y: number, n: number, progress: LevelProgress | undefined, total: number): void {
    const g = this.add.graphics({ x, y });
    const coin = progress?.done ? -68 : 0;
    if (progress?.done) {
      const pct = levelPercent(progress, total);
      const full = pct >= 100;
      const colour = full ? 0xffd34d : 0x8fe388;
      g.fillStyle(0x0a0828, 0.85).fillRoundedRect(-68, -19, 152, 38, 12).lineStyle(2, full ? 0xffd34d : 0xffffff, full ? 1 : 0.35).strokeRoundedRect(-68, -19, 152, 38, 12);
      g.fillStyle(0xffffff, 0.2).fillRoundedRect(-40, 7, 114, 7, 3);
      g.fillStyle(colour, 1).fillRoundedRect(-40, 7, (114 * pct) / 100, 7, 3);
      this.add.image(x - 35, y - 6, 'diamond').setScale(0.55);
      const style = { fontFamily: FONT, fontSize: '13px', color: '#ffffff' };
      this.add.text(x - 25, y - 6, `${progress.bestGems}/${total}`, style).setOrigin(0, 0.5);
      this.add.text(x + 72, y - 6, `${pct}%`, { ...style, color: full ? '#ffd34d' : '#8fe388' }).setOrigin(1, 0.5);
      g.fillStyle(0x2c7a3a, 1).fillCircle(86, -14, 14).lineStyle(2, 0xffffff, 1).strokeCircle(86, -14, 14);
      g.lineStyle(4, 0xffffff, 1).beginPath().moveTo(79, -14).lineTo(84, -9).lineTo(93, -20).strokePath();
    }
    g.fillStyle(0x0a0828, 1).fillCircle(coin, 0, 23).lineStyle(3, 0xffd34d, 1).strokeCircle(coin, 0, 23);
    this.add.text(x + coin, y, String(n), { fontFamily: FONT, fontSize: '30px', color: '#ffd34d' }).setOrigin(0.5);
  }

  update(_t: number, deltaMs: number): void {
    if (this.telling) return;
    this.escHold.update(frameSeconds(deltaMs));
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready || this.going) return;
    const n = Number(e.key);
    if (Number.isInteger(n) && n >= 1 && n <= this.page.length) {
      this.highlight(this.first + n - 1, true);
      return this.play();
    }
    if (e.code === 'KeyB') return this.tellAgain();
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

  /** One stop along the road; past the end of the page, turn the map to the other stage. */
  private step(dir: 1 | -1): void {
    const next = Phaser.Math.Clamp(this.index + dir, 0, LEVELS.length - 1);
    if (next >= this.first && next < this.first + this.page.length) return this.highlight(next, true);
    this.going = true;
    Sfx.for(this).jingle();
    this.registry.set('mapFrom', this.index); // run in from the edge of the other page
    this.registry.set('lastLevel', next);
    fadeOut(this, 200, () => this.scene.restart({ hero: this.hero }));
  }

  /** Choose a level: its place grows, the ring marks its stop, and the hero runs there along the road. */
  private highlight(i: number, withSound: boolean, delay = 0): void {
    const moved = i !== this.index;
    this.index = i;
    const on = i - this.first;
    this.ring.setPosition(MAP.stops[on].x, MAP.stops[on].y);
    this.places.forEach((p, j) => {
      this.tweens.killTweensOf(p);
      this.tweens.add({ targets: p, scale: j === on ? MAP.chosenScale : 1, duration: 200, ease: 'Back.Out' });
    });
    this.tweens.killTweensOf(this.walk);
    if (on !== this.walk.at) {
      this.walker.face(on > this.walk.at ? 1 : -1);
      this.walker.setPose('run');
      this.tweens.add({
        targets: this.walk, at: on, delay: delay * 1000, ease: 'Sine.InOut',
        duration: runTime(this.walk.at, on, MAP.runPerStop, MAP.runLongest) * 1000,
        onUpdate: () => this.placeWalker(),
        onComplete: () => this.walker.setPose('idle'),
      });
    } else this.walker.setPose('idle');
    if (withSound && moved) Sfx.for(this).select(i % 2 === 1);
  }

  private placeWalker(): void {
    const p = alongRoad(ROAD, this.walk.at + 1);
    this.walker.setPosition(p.x, p.y + 4);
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
