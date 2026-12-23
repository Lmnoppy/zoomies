import { Rocket } from '../entities/Rocket';
import { Unicorn } from '../entities/Unicorn';
import Phaser from 'phaser';
import { MENUS, VIEW } from '../config/tuning';
import { clipKey, pagesFor, STORIES, storyText, type StoryPage, type StoryPicture } from '../config/stories';
import type { HeroId } from '../config/tuning';
import { ART_BOX, drawPot, HEAD } from '../entities/Baddie';
import { drawItem } from '../entities/Friends';
import { HeroPicture } from '../entities/HeroPicture';
import { storyImage, type StoryArtKey } from '../entities/storyArt';
import { FONT } from '../systems/Backdrop';
import { drawCaptainHat } from '../systems/BossRunner';
import { currentPlayer, updatePlayers } from '../systems/Players';
import { drawPowerUp } from '../systems/PowerUpRunner';
import { YETI_FRIENDS } from '../systems/YetiRunner';
import { Sfx } from '../systems/Sfx';
import { Voice } from '../systems/Voice';

const SEEN = 'storiesSeen';

/**
 * The story before a level (card 021), shown over the paused level: the friend, big, tells what
 * happened in a few short pages and asks for help; each page is read aloud in the friend's own
 * recorded voice (card 023).
 * Pages turn by themselves when the voice finishes; Space (or →) turns now, ← goes back. The last
 * page waits for Space and then the level starts. Esc skips the story. The first time each player
 * plays a level they hear it all; after that, just the ask.
 * Java analogy: a modal dialog over a paused game loop; the level resumes when it closes.
 */
export class StoryScene extends Phaser.Scene {
  private pages: StoryPage[] = [];
  private page = 0;
  private levelId = '';
  private name = '';
  private ready = false;
  private shownAt = 0;
  private turnTimer?: Phaser.Time.TimerEvent;
  private layer!: Phaser.GameObjects.Container;
  private words!: Phaser.GameObjects.Text;
  private dots: Phaser.GameObjects.Arc[] = [];
  private go!: Phaser.GameObjects.Container;
  private teller!: Phaser.GameObjects.Container;
  private hero: HeroId = 'logan';

  constructor() {
    super('story');
  }

  /** Should this level open with a story? (Every level has one.) */
  static has(levelId: string): boolean {
    return !!STORIES[levelId];
  }

  init(data: { levelId: string; hero: HeroId }): void {
    this.levelId = data.levelId;
    this.hero = data.hero;
    const p = currentPlayer();
    const seen = (p?.extras[SEEN] as string[] | undefined) ?? [];
    this.pages = pagesFor(STORIES[data.levelId], seen.includes(data.levelId));
    this.name = p?.name ?? (data.hero === 'islay' ? 'Islay' : 'Logan');
    this.page = 0;
    this.ready = false;
    this.dots = [];
  }

  /** The friend's recorded voice for the pages we'll show (a missing clip just stays quiet). */
  preload(): void {
    if (!Voice.on) return;
    const all = STORIES[this.levelId].pages;
    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, () => undefined);
    Voice.load(this, this.pages.map((p) => clipKey(this.levelId, all.indexOf(p), this.hero)));
  }

  create(): void {
    const story = STORIES[this.levelId];
    const W = VIEW.width;
    const H = VIEW.height;
    this.add.rectangle(0, 0, W, H, 0x0a0828, 0.55).setOrigin(0);
    this.add.graphics().fillStyle(0x0a0828, 0.85).fillRoundedRect(60, 60, W - 120, H - 120, 36).lineStyle(4, 0xffd34d, 0.8).strokeRoundedRect(60, 60, W - 120, H - 120, 36);

    // The storyteller, big on the left, gently bobbing.
    this.teller = this.add.container(270, 470);
    if (story.speaker === 'narrator') {
      const a = new HeroPicture(this, -90, 0, 'logan').setScale(2.6);
      const b = new HeroPicture(this, 100, 0, 'islay').setScale(2.6);
      b.face(-1);
      this.add.existing(a);
      this.add.existing(b);
      this.teller.add([a, b]);
    } else {
      const key: StoryArtKey = story.speaker === 'ember' ? 'dragon' : story.speaker;
      this.teller.add(storyImage(this, key, 0, 0, 300));
    }
    this.tweens.add({ targets: this.teller, y: 460, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    this.layer = this.add.container(0, 0);
    this.words = this.add
      .text(W / 2 + 120, 520, '', { fontFamily: FONT, fontSize: '36px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 6, align: 'center', wordWrap: { width: 720 } })
      .setOrigin(0.5, 0.5);

    // Page dots, and the "Space to go!" bar that shows on the last page.
    if (this.pages.length > 1) {
      this.pages.forEach((_, i) => this.dots.push(this.add.circle(W / 2 + 120 - (this.pages.length - 1) * 16 + i * 32, 620, 9, 0xffffff, 0.35)));
    }
    const bar = this.add.graphics().fillStyle(0xffd34d, 1).fillRoundedRect(-150, -32, 300, 64, 18).lineStyle(4, 0xffffff, 1).strokeRoundedRect(-150, -32, 300, 64, 18);
    this.go = this.add.container(W - 250, 640, [bar, this.add.text(0, 0, 'Space  ▶', { fontFamily: FONT, fontSize: '34px', color: '#0a0828' }).setOrigin(0.5)]).setVisible(false);
    this.tweens.add({ targets: this.go, scale: 1.06, duration: MENUS.pulseTime * 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    this.input.keyboard!.on('keydown', this.onKey, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.off('keydown', this.onKey, this);
      Voice.stop();
    });
    this.time.delayedCall(MENUS.inputGuard * 1000, () => (this.ready = true));
    this.show(0);
  }

  private show(i: number): void {
    this.page = Phaser.Math.Clamp(i, 0, this.pages.length - 1);
    const p = this.pages[this.page];
    const last = this.page === this.pages.length - 1;
    this.shownAt = this.time.now;
    this.turnTimer?.remove();
    this.words.setText(storyText(p, this.name)).setAlpha(0);
    this.tweens.add({ targets: this.words, alpha: 1, duration: 300 });
    this.dots.forEach((d, k) => d.setFillStyle(k === this.page ? 0xffd34d : 0xffffff, k === this.page ? 1 : 0.35));
    this.go.setVisible(last);
    this.layer.removeAll(true);
    this.drawPicture(p.picture);
    // Turn the page by itself once the friend has finished speaking (or after a reading pause).
    const next = () => {
      if (last) return;
      this.turnTimer = this.time.delayedCall(1100, () => this.show(this.page + 1));
    };
    const key = clipKey(this.levelId, STORIES[this.levelId].pages.indexOf(p), this.hero);
    if (Voice.on && this.cache.audio.exists(`voice-${key}`)) Voice.say(this, key, STORIES[this.levelId].speaker, next);
    else this.turnTimer = last ? undefined : this.time.delayedCall(2200 + p.text.length * 55, () => this.show(this.page + 1));
  }

  /** The little picture for a page, top right: what was lost, the Grabbers, the Captain, a bubble. */
  private drawPicture(pic: StoryPicture): void {
    const cx = VIEW.width / 2 + 120;
    const cy = 290;
    const add = (o: Phaser.GameObjects.GameObject) => this.layer.add(o);
    if (pic.kind === 'items') {
      const gap = 110;
      for (let i = 0; i < pic.count; i++) {
        const item = drawItem(this, pic.item, cx - ((pic.count - 1) * gap) / 2 + i * gap, cy, true, 2, i);
        add(item);
        this.tweens.add({ targets: item, y: cy - 10, duration: 900, delay: i * 150, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      }
    } else if (pic.kind === 'diamonds') {
      for (let i = 0; i < 5; i++) {
        const d = this.add.image(cx - 220 + i * 110, cy + (i % 2) * 24, 'diamond').setScale(2.4);
        add(d);
        this.tweens.add({ targets: d, y: d.y - 12, duration: 1000, delay: i * 120, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      }
    } else if (pic.kind === 'grabber') {
      add(storyImage(this, 'grabber', cx - 40, cy + 110, 220));
      [-1, 0, 1].forEach((k) => add(this.add.image(cx + 120 + k * 50, cy - 40 - Math.abs(k) * -14, 'diamond').setScale(1.6)));
    } else if (pic.kind === 'boss') {
      add(storyImage(this, 'grabber', cx, cy + 130, 260));
      const hat = this.add.graphics();
      drawCaptainHat(hat);
      hat.setPosition(cx + 8, cy + 130 - 260 * 0.76).setScale(1.5);
      add(hat);
    } else if (pic.kind === 'pots') {
      // A wolf, a skeleton and a zombie, each with a cooking pot on its head (card 028).
      (['skeleton', 'wolf', 'zombie'] as const).forEach((id, i) => {
        const x = cx - 190 + i * 190;
        const s = 190 / ART_BOX[id];
        const art = storyImage(this, id, 0, 0, ART_BOX[id]);
        const pot = this.add.graphics({ x: HEAD[id].x, y: HEAD[id].y }).setScale(HEAD[id].scale).setAngle(-6);
        drawPot(pot);
        const one = this.add.container(x, cy + 100, [art, pot]).setScale(s);
        add(one);
        this.tweens.add({ targets: one, angle: { from: -4, to: 4 }, duration: 700, delay: i * 150, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      });
    } else if (pic.kind === 'power') {
      const icon = drawPowerUp(this, cx, cy, pic.power).setScale(3);
      add(icon);
      this.tweens.add({ targets: icon, y: cy - 14, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    } else if (pic.kind === 'rocket') {
      // The hero in their rocket, gliding gently up and down (card 024).
      const pic2 = new HeroPicture(this, 0, 0, this.hero);
      const ride = new Rocket(this, pic2, this.hero).setPosition(cx, cy).setScale(2.4);
      this.add.existing(ride);
      add(ride);
      this.tweens.add({ targets: ride, y: cy - 18, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    } else if (pic.kind === 'unicorn') {
      // The hero on Thistle, galloping on the spot (card 025).
      const rider = new HeroPicture(this, 0, 0, this.hero);
      const thistle = new Unicorn(this, rider).setPosition(cx, cy + 80).setScale(2.4);
      thistle.setPose('run');
      this.add.existing(thistle);
      add(thistle);
      const gallop = (_t: number, ms: number) => thistle.active && thistle.update(ms / 1000);
      this.events.on(Phaser.Scenes.Events.UPDATE, gallop);
      thistle.once(Phaser.GameObjects.Events.DESTROY, () => this.events.off(Phaser.Scenes.Events.UPDATE, gallop));
    } else if (pic.kind === 'friends') {
      // Everyone from the earlier levels in a row (card 027).
      YETI_FRIENDS.forEach((id, i) => {
        const f = storyImage(this, id === 'ember' ? 'dragon-well' : id, cx - 220 + i * 118, cy + 30, 130);
        add(f);
        this.tweens.add({ targets: f, y: cy + 18, duration: 800, delay: i * 130, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      });
    } else if (pic.kind === 'yeti') {
      const y = storyImage(this, 'yeti', cx + 60, cy + 150, 320).setFlipX(false);
      add(y);
      this.tweens.add({ targets: y, angle: -6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    } else if (pic.kind === 'kick') {
      // The hero mid ninja kick, headband on.
      const kicker = new HeroPicture(this, cx - 70, cy + 110, this.hero).setHat('ninja').setScale(2.6);
      kicker.setKick(true);
      this.add.existing(kicker);
      add(kicker);
      add(this.add.star(cx + 90, cy + 40, 8, 22, 46, 0xffd34d).setStrokeStyle(4, 0xffffff));
      this.tweens.add({ targets: kicker, y: cy + 92, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    } else if (pic.kind === 'heroes') {
      for (let i = 0; i < 3; i++) {
        const s = this.add.star(cx - 160 + i * 160, cy, 5, 16, 36, 0xffd34d).setStrokeStyle(3, 0xffffff);
        add(s);
        this.tweens.add({ targets: s, angle: 20, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: i * 200 });
      }
    }
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.ready) return;
    if (e.code === 'Escape') return this.finish();
    // A short pause per page so mashing Space can't flick through the whole story.
    if (this.time.now - this.shownAt < 600) return;
    const last = this.page === this.pages.length - 1;
    if (['Space', 'Enter', 'ArrowRight', 'KeyD'].includes(e.code)) {
      Sfx.for(this).select(true);
      if (last) this.finish();
      else this.show(this.page + 1);
    } else if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && this.page > 0) {
      Sfx.for(this).select(false);
      this.show(this.page - 1);
    }
  }

  /** Remember the story was heard, close it and let the level play. */
  private finish(): void {
    if (!this.ready) return;
    this.ready = false;
    Voice.stop();
    const p = currentPlayer();
    if (p) {
      updatePlayers(() => {
        const seen = new Set((p.extras[SEEN] as string[] | undefined) ?? []);
        seen.add(this.levelId);
        p.extras[SEEN] = [...seen];
      });
    }
    this.scene.resume('level');
    this.scene.stop();
  }
}
