import Phaser from 'phaser';
import { DIAMONDS, MENUS, TREATS, VIEW, type HeroId } from '../config/tuning';
import { HeroPicture } from '../entities/HeroPicture';
import { drawItem, FRIEND_ART, makeFriend, type FriendId } from '../entities/Friends';
import { LEVELS } from '../levels';
import { buildBackdrop, FONT } from '../systems/Backdrop';
import { EscHold } from '../systems/EscHold';
import { Music } from '../systems/Music';
import { Sfx } from '../systems/Sfx';
import { clock, tally } from '../systems/Score';
import { addGems, currentPlayer, levelBest, players, recordLevel, toNextTreat, updatePlayers } from '../systems/Players';
import { storyImage } from '../entities/storyArt';
import { fadeIn, fadeOut } from '../systems/fade';
import { TALE_END_LEVEL } from '../config/tale';
import { drawCaptainHat } from '../systems/BossRunner';
import { frameSeconds } from '../systems/frame';

interface CelebrateData {
  hero: HeroId;
  diamonds: number;
  total: number;
  /** Index of the level just finished. */
  level: number;
  /** The friend whose quest it was joins the party. */
  friend?: FriendId;
  /** The last level: everybody comes to the party (card 027). */
  friends?: readonly FriendId[];
  /** How long the level took, and its par time (for the time bonus). */
  seconds: number;
  par: number;
}

/**
 * Storyboard panel 8: every level ends in a party (G6). Confetti, the hero dancing, the diamond
 * tally and 3 stars, ALWAYS 3 (no grading toddlers). Any key goes back to the planet map with the
 * next level ready.
 */
export class CelebrateScene extends Phaser.Scene {
  private result!: CelebrateData;
  /** The hero dancing in the middle (puts on a new hat the moment it's won). */
  private dancer?: HeroPicture;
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
      friends: data.friends,
      seconds: data.seconds ?? 0,
      par: data.par ?? 60,
    };
    this.leaving = false;
  }

  create(): void {
    buildBackdrop(this, 0);
    fadeIn(this, 400);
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
    const pic = new HeroPicture(this, cx, 470, this.result.hero).setHat(currentPlayer()?.hat).setScale(2.4);
    this.dancer = pic;
    this.add.existing(pic);
    this.tweens.add({ targets: pic, y: 430, scaleY: 2.7, scaleX: 2.2, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.tweens.add({ targets: pic, angle: { from: -6, to: 6 }, duration: 760, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    if (this.result.friend) {
      const id = this.result.friend;
      const friend = makeFriend(this, id, cx + 230, 540).setScale(id === 'wisp' ? 1.6 : 1.3);
      if (id === 'wisp') friend.setY(380);
      if (id === 'ember') friend.getWell?.(); // all better at the party
      // Clover's babies are home too, hopping about her (card 025).
      if (id === 'clover') {
        for (let i = 0; i < 4; i++) {
          const baby = drawItem(this, 'bunny', cx + 370 + i * 58, 565, true, 1.3, i);
          this.tweens.add({ targets: baby, y: 535, duration: 320, delay: i * 140, yoyo: true, repeat: -1, ease: 'Sine.Out' });
        }
      }
      this.tweens.add({ targets: friend, angle: { from: -8, to: 8 }, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      sfx.woo();
    }

    // The very last party: the big baddies are friends now, and dance at the back (card 035).
    if (LEVELS[this.result.level].id === TALE_END_LEVEL) {
      const hat = this.add.graphics({ x: 6, y: -120 }).setScale(0.88);
      drawCaptainHat(hat);
      const guests = [
        this.add.container(0, 0, [storyImage(this, 'grabber', 0, 0, 150), hat]),
        this.add.container(0, 0, [storyImage(this, 'orc', 0, 0, 165)]),
        this.add.container(0, 0, [storyImage(this, 'yeti', 0, 0, 200)]),
      ];
      guests.forEach((g, i) => {
        g.setPosition(cx + 205 + i * 155, 385);
        this.tweens.add({ targets: g, y: 362, angle: { from: -6, to: 6 }, duration: 520, delay: i * 130, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      });
    }

    // Everyone the yeti was snowballing dances too, in two rows on the right (card 027).
    this.result.friends?.forEach((id, i) => {
      const back = i < 3;
      const x = cx + (back ? 200 : 255) + (i % 3) * 150;
      const friend = makeFriend(this, id, x, back ? 520 : 675).setScale(back ? 0.85 : 1);
      if (id === 'ember') friend.getWell?.();
      this.tweens.add({ targets: friend, angle: { from: -7, to: 7 }, duration: 600, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
    if (this.result.friends) sfx.woo();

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

    this.showTally(sfx);

    this.escHold = new EscHold(this, () => this.go('title'));
    // Let the party play a moment before a key can end it, then any key plays again.
    this.time.delayedCall(MENUS.inputGuard * 1000 + 2000, () => this.input.keyboard!.on('keydown', this.onKey, this));
    this.time.delayedCall(15000, () => this.goNext());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey, this));
  }

  /** Add this level to the game's score and the player's bests. Returns what the tally needs to show. */
  private saveResult(points: number) {
    const r = this.result;
    const before = (this.registry.get('score') as number | undefined) ?? 0;
    const score = before + points;
    this.registry.set('score', score);
    // Save this player's bests (and open the level's secret tunnel the first time it's finished).
    const levelId = LEVELS[r.level].id;
    const player = currentPlayer();
    const topBefore = levelBest(players(), levelId)?.score ?? 0;
    const ownBefore = player?.levels[levelId]?.bestScore ?? 0;
    let fresh: string[] = [];
    if (player) {
      updatePlayers(() => {
        recordLevel(player, levelId, { gems: r.diamonds, score: points, seconds: r.seconds });
        player.best = Math.max(player.best, score);
        fresh = addGems(player, r.diamonds);
      });
    }
    const newTop = !!player && points > topBefore;
    const newOwn = !!player && !newTop && ownBefore > 0 && points > ownBefore;
    return { before, score, player, topAfter: levelBest(players(), levelId), newTop, newOwn, fresh };
  }

  /**
   * Sonic-style score tally on a pill to the left: each bonus counts up with little ticks, then the
   * running score for this game. Icons first, numbers for the grown-ups (G5). Points only go up.
   */
  private showTally(sfx: Sfx): void {
    const r = this.result;
    const t = tally({ diamonds: r.diamonds, total: r.total, seconds: r.seconds, par: r.par, friend: !!r.friend || !!r.friends });
    const { before, score, player, topAfter, newTop, newOwn, fresh } = this.saveResult(t.total);

    const x = 70;
    const rows: { icon: () => Phaser.GameObjects.GameObject; label: string; points: number }[] = [
      { icon: () => this.add.image(0, 0, 'diamond').setScale(1.3), label: `× ${r.diamonds}`, points: t.diamonds },
      { icon: () => this.clockIcon(), label: clock(r.seconds), points: t.time },
    ];
    if (t.friend) {
      const key = FRIEND_ART[r.friend ?? 'clover'];
      rows.push({ icon: () => storyImage(this, key, 0, 0, 64).setFlipX(false).setOrigin(0.5, 0.6), label: '', points: t.friend });
    }
    if (t.perfect) rows.push({ icon: () => this.add.star(0, 0, 5, 10, 22, 0xffd166), label: 'all!', points: t.perfect });

    // Layout: bonus rows, a line, this level's score (+ "best!"), the level's high score, the game total.
    const top = 150;
    const step = 54;
    const h = 40 + rows.length * step + 20 + 3 * step + 10;
    this.add.graphics().fillStyle(0x0a0828, 0.72).fillRoundedRect(x - 30, top, 420, h, 30).lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(x - 30, top, 420, h, 30);
    const style = { fontFamily: FONT, fontSize: '30px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 6 };
    if (player) this.add.text(x + 175, top, player.name, { ...style, fontSize: '36px', color: '#ffd34d' }).setOrigin(0.5, 1.1);
    rows.forEach((row, i) => {
      const y = top + 40 + i * step;
      const icon = row.icon() as Phaser.GameObjects.Components.Transform & Phaser.GameObjects.GameObject;
      icon.setPosition(x + 10, y);
      this.add.text(x + 50, y, row.label, style).setOrigin(0, 0.5);
      const pts = this.add.text(x + 360, y, '0', style).setOrigin(1, 0.5);
      this.countUp(pts, row.points, 1200 + i * 500, sfx);
    });
    const done = 1200 + rows.length * 500;
    let y = top + 40 + rows.length * step;
    this.add.rectangle(x + 175, y - step / 2 + 4, 360, 3, 0xffffff, 0.35);
    y += 6;
    // This level, this go.
    this.add.text(x - 6, y, '▶', { ...style, fontSize: '26px', color: '#8fe388' }).setOrigin(0, 0.5);
    const lvl = this.add.text(x + 360, y, '0', { ...style, color: '#8fe388' }).setOrigin(1, 0.5);
    this.time.delayedCall(done, () => this.countUp(lvl, t.total, 0, sfx));
    if (newTop || newOwn) {
      const badge = this.add.text(x + 30, y, newTop ? 'Top score!' : 'Your best!', { ...style, fontSize: '24px', color: '#ffd34d' }).setOrigin(0, 0.5).setScale(0);
      this.time.delayedCall(done + 900, () => {
        sfx.woo();
        this.tweens.add({ targets: badge, scale: 1, duration: 400, ease: 'Back.Out' });
      });
    }
    // The level's high score (everyone on this Mac).
    y += step;
    this.add.text(x - 6, y, '🏆', { fontFamily: FONT, fontSize: '26px' }).setOrigin(0, 0.5);
    if (topAfter) {
      this.add.text(x + 30, y, topAfter.name, { ...style, fontSize: '26px' }).setOrigin(0, 0.5);
      this.add.text(x + 360, y, String(topAfter.score), { ...style, fontSize: '26px' }).setOrigin(1, 0.5);
    }
    // The whole game so far (levels in a row since picking a hero).
    y += step;
    this.add.text(x - 6, y, '★', { ...style, fontSize: '40px', color: '#ffd34d' }).setOrigin(0, 0.5);
    const total = this.add.text(x + 360, y, String(before), { ...style, fontSize: '40px', color: '#ffd34d' }).setOrigin(1, 0.5);
    this.time.delayedCall(done + 1000, () => this.countUp(total, score, 0, sfx, before));
    if (player) this.showTreat(fresh, player.gemsEver, done + 2000);
  }

  /**
   * Under the score: a little bar filling towards the next treat (a new trail colour every 100 diamonds).
   * If one was just earned, a big star in the new colour pops up with a "woo" and a swirl of its trail.
   */
  private showTreat(fresh: string[], gemsEver: number, delay: number): void {
    const x = 70;
    const y = 640;
    const left = toNextTreat(gemsEver);
    const g = this.add.graphics();
    g.fillStyle(0x0a0828, 0.72).fillRoundedRect(x - 30, y - 30, 420, 60, 30).lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(x - 30, y - 30, 420, 60, 30);
    this.add.image(x + 10, y, 'diamond').setScale(1.1);
    g.fillStyle(0xffffff, 0.15).fillRoundedRect(x + 40, y - 8, 230, 16, 8);
    const done = left === 0 ? 1 : 1 - left / DIAMONDS.treatAt;
    g.fillStyle(0xffd34d, 1).fillRoundedRect(x + 40, y - 8, Math.max(16, 230 * done), 16, 8);
    this.add.text(x + 360, y, left === 0 ? '★' : `${left}`, { fontFamily: FONT, fontSize: '26px', color: '#ffffff' }).setOrigin(1, 0.5);
    const star = this.add.star(x + 296, y - 2, 5, 9, 20, 0xffd34d).setStrokeStyle(2, 0xffffff);
    if (left === 0) star.setVisible(false);
    if (!fresh.length) return;

    // Show the newest treat earned: a hat on a big picture of the hero, or a star in the new trail colour.
    const id = fresh[fresh.length - 1];
    const isHat = TREATS.hats.includes(id);
    const trailColours = TREATS.trails.filter((t) => t.id !== 'rainbow').map((t) => t.colour);
    const colour = isHat ? 0xffd34d : (TREATS.trails.find((t) => t.id === id)?.colour ?? 0xffd34d);
    const cx = VIEW.width - 170;
    this.time.delayedCall(delay, () => {
      Sfx.for(this).woo();
      if (isHat) {
        const pic = new HeroPicture(this, cx, 300, this.result.hero).setHat(id).setDepth(20).setScale(0);
        this.add.existing(pic);
        this.tweens.add({ targets: pic, scale: 2.2, duration: 700, ease: 'Back.Out' });
      } else {
        const st = this.add.star(cx, 230, 5, 40, 90, id === 'rainbow' ? 0xffd34d : colour).setStrokeStyle(6, 0xffffff).setScale(0).setDepth(20);
        this.tweens.add({ targets: st, scale: 1, angle: 360, duration: 700, ease: 'Back.Out' });
        this.tweens.add({ targets: st, angle: 380, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: 700 });
      }
      // A ring of puffs swirling round it (in the new colour; all the colours for rainbow or a hat).
      const colours = id === 'rainbow' || isHat ? trailColours : [colour];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const puff = this.add.image(cx + Math.cos(a) * 120, 230 + Math.sin(a) * 120, 'puff').setTint(colours[i % colours.length]).setScale(0).setDepth(19);
        this.tweens.add({ targets: puff, scale: 1.6, duration: 400, delay: i * 60, ease: 'Back.Out' });
      }
      if (isHat) this.dancer?.setHat(id);
      this.add.text(cx, 380, isHat ? 'New hat!' : 'New trail!', { fontFamily: FONT, fontSize: '36px', color: '#ffffff', stroke: '#0a0828', strokeThickness: 8 }).setOrigin(0.5).setDepth(20);
    });
  }

  private clockIcon(): Phaser.GameObjects.Graphics {
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 18);
    g.lineStyle(3, 0x0a0828, 1).lineBetween(0, 0, 0, -12).lineBetween(0, 0, 9, 4);
    return g;
  }

  /** Count a number up over ~0.8 s with soft ticks (no flashing, G7). */
  private countUp(text: Phaser.GameObjects.Text, to: number, delay: number, sfx: Sfx, from = 0): void {
    const o = { v: from };
    let ticks = 0;
    this.tweens.add({
      targets: o, v: to, delay, duration: 800, ease: 'Quad.Out',
      onUpdate: () => {
        text.setText(String(Math.round(o.v)));
        if (++ticks % 6 === 0) sfx.ding(Math.min(7, Math.floor(ticks / 6)));
      },
      onComplete: () => text.setText(String(to)),
    });
  }

  update(_t: number, deltaMs: number): void {
    this.escHold.update(frameSeconds(deltaMs));
  }

  private onKey(e: KeyboardEvent): void {
    if (e.code !== 'Escape') this.goNext();
  }

  /**
   * Back to the planet map, with the next level ready to pick (after the last level, the first again).
   * With the grown-up `?level=` shortcut, replay the same level instead, so testing one level stays on it.
   */
  private goNext(): void {
    const devLevel = this.registry.get('devLevel') as number | undefined;
    if (devLevel !== undefined) return this.go('level', devLevel);
    this.registry.set('mapFrom', this.result.level); // the hero runs on from here along the map
    this.registry.set('lastLevel', (this.result.level + 1) % LEVELS.length);
    // After the very last level, the narrator tells how the big story ends (card 034), then the map.
    this.go(LEVELS[this.result.level].id === TALE_END_LEVEL ? 'tale' : 'map');
  }

  private go(scene: 'level' | 'title' | 'map' | 'tale', level = 0): void {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.for(this).jingle();
    fadeOut(this, 350, () =>
      this.scene.start(scene, { hero: this.result.hero, level, part: 'end' }),
    );
  }
}
