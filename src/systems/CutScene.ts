import Phaser from 'phaser';
import type { Gag, Talk } from '../config/talks';
import { TALK, VIEW } from '../config/tuning';
import { drawPot } from '../entities/Baddie';
import type { Hero } from '../entities/Hero';
import { FONT } from './Backdrop';
import type { Sfx } from './Sfx';
import { drawThrow } from './Throws';
import { Voice } from './Voice';

/** The baddie on stage: where their feet are, how tall they are, and the picture the gags may move about. */
export interface Actor {
  x: number;
  feet: number;
  height: number;
  art: Phaser.GameObjects.Container | Phaser.GameObjects.Image;
}

/**
 * A wee cutscene inside the level (card 035): black bars slide in, everything else waits, a big baddie says
 * something daft while something daft happens to them, the hero answers, and play goes on from the same spot.
 * Space skips to the next bit. It always ends by itself (G4), and nothing can bump the hero meanwhile.
 * The level scene calls update() instead of its own while one is on.
 * Java analogy: a small state machine that borrows the game loop, then hands it back.
 */
export class CutScene {
  private part: 'lead' | 'talk' | 'answer' | 'over' = 'lead';
  private time = 0;
  private partLength: number = TALK.lead;
  private speakFor = 0;
  private gagged = false;
  private readonly bars: Phaser.GameObjects.Rectangle[];
  private readonly props: Phaser.GameObjects.GameObject[] = [];
  private readonly moves: Phaser.Tweens.Tween[] = [];
  private readonly calls: Phaser.Time.TimerEvent[] = [];
  /** The clock, diamond count and so on, tucked away while the bars are up. */
  private readonly hud: (Phaser.GameObjects.GameObject & { visible: boolean })[];
  private bubble?: Phaser.GameObjects.Container;
  /** How the baddie's picture was before we moved it. */
  private base = { x: 0, y: 0, scaleX: 1, scaleY: 1, angle: 0 };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Hero,
    private readonly actor: Actor,
    private readonly talk: Talk,
    private readonly clip: string,
    private readonly sfx: Sfx,
    private readonly done: () => void,
  ) {
    this.hud = (scene.children.list as (Phaser.GameObjects.Container)[]).filter((o) => o.scrollFactorX === 0 && o.depth >= 90 && o.visible);
    for (const o of this.hud) o.visible = false;
    const h = TALK.bar;
    this.bars = [-h / 2, VIEW.height + h / 2].map((y) =>
      scene.add.rectangle(VIEW.width / 2, y, VIEW.width, h, 0x0a0828).setScrollFactor(0).setDepth(110));
    scene.tweens.add({ targets: this.bars[0], y: h / 2, duration: 350, ease: 'Sine.Out' });
    scene.tweens.add({ targets: this.bars[1], y: VIEW.height - h / 2, duration: 350, ease: 'Sine.Out' });
  }

  /** `skip`: Space was pressed this frame. */
  update(dt: number, skip: boolean): void {
    if (this.part === 'over') return;
    this.time += dt;
    if (this.part === 'talk') {
      if (!this.gagged && this.time >= this.speakFor * this.talk.gagAt) this.startGag();
      // A wee bob while speaking, until the gag takes over.
      if (!this.gagged) this.actor.art.scaleY = this.base.scaleY * (1 + 0.035 * Math.sin(this.time * 15));
    }
    // The first moment ignores keys, so a toddler mid-mash still gets to see it (G8).
    const skipped = skip && this.part !== 'lead' && this.time > TALK.mashGuard;
    if (this.time < this.partLength && !skipped) return;
    this.time = 0;
    if (this.part === 'lead') this.speak();
    else if (this.part === 'talk') this.reply();
    else this.end();
  }

  private speak(): void {
    const { art, x, feet, height } = this.actor;
    this.part = 'talk';
    this.base = { x: art.x, y: art.y, scaleX: art.scaleX, scaleY: art.scaleY, angle: art.angle };
    this.speakFor = (Voice.on ? Voice.seconds(this.scene, this.clip, this.talk.who) : undefined) ?? TALK.readBase + this.talk.text.length * TALK.readPerLetter;
    this.partLength = Math.max(this.speakFor, this.speakFor * this.talk.gagAt + GAG_TIME[this.talk.gag]) + TALK.pause;
    this.bubble = this.say(this.talk.text, x, feet - height - 14, 430);
    if (Voice.on) Voice.say(this.scene, this.clip, this.talk.who);
  }

  private reply(): void {
    this.tidy();
    this.part = 'answer';
    this.partLength = TALK.answer;
    this.bubble = this.say(this.talk.answer, this.hero.x, this.hero.body.bottom - 105, 300);
    this.sfx.jingle();
  }

  private end(): void {
    this.part = 'over';
    for (const o of this.hud) o.visible = true;
    this.tidy();
    this.scene.tweens.add({ targets: this.bars[0], y: -TALK.bar / 2, duration: 250 });
    this.scene.tweens.add({ targets: this.bars[1], y: VIEW.height + TALK.bar / 2, duration: 250, onComplete: () => this.bars.forEach((b) => b.destroy()) });
    this.done();
  }

  /** Put the baddie back just as they were, and clear the stage (also when the gag is skipped halfway). */
  private tidy(): void {
    Voice.stop();
    for (const t of this.moves.splice(0)) t.remove();
    for (const c of this.calls.splice(0)) c.remove();
    for (const p of this.props.splice(0)) {
      this.scene.tweens.killTweensOf(p);
      p.destroy();
    }
    this.bubble?.destroy();
    this.bubble = undefined;
    const { art } = this.actor;
    art.setPosition(this.base.x, this.base.y).setScale(this.base.scaleX, this.base.scaleY).setAngle(this.base.angle);
  }

  /** A white speech bubble with its tail at (x, y), kept on the screen. */
  private say(text: string, x: number, y: number, width: number): Phaser.GameObjects.Container {
    const s = this.scene;
    const words = s.add.text(0, 0, text, { fontFamily: FONT, fontSize: '28px', color: '#0a0828', align: 'center', wordWrap: { width } }).setOrigin(0.5);
    const w = words.width + 48;
    const h = words.height + 32;
    const view = s.cameras.main.worldView;
    const cx = Phaser.Math.Clamp(x, view.x + w / 2 + 16, view.right - w / 2 - 16);
    const cy = Math.max(y - 26 - h / 2, view.y + TALK.bar + h / 2 + 10);
    const tail = Phaser.Math.Clamp(x - cx, -w / 2 + 30, w / 2 - 30);
    const g = s.add.graphics();
    g.fillStyle(0xffffff, 1).lineStyle(5, 0x0a0828, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 24).strokeRoundedRect(-w / 2, -h / 2, w, h, 24);
    g.fillTriangle(tail - 16, h / 2 - 4, tail + 16, h / 2 - 4, tail, h / 2 + 24);
    g.lineBetween(tail - 16, h / 2, tail, h / 2 + 24).lineBetween(tail + 16, h / 2, tail, h / 2 + 24);
    const b = s.add.container(cx, cy, [g, words]).setDepth(105).setScale(0.6);
    s.tweens.add({ targets: b, scale: 1, duration: 220, ease: 'Back.Out' });
    return b;
  }

  // ---- The gags -----------------------------------------------------------------------------------

  private move(config: Phaser.Types.Tweens.TweenBuilderConfig): void {
    this.moves.push(this.scene.tweens.add(config));
  }

  private after(seconds: number, what: () => void): void {
    this.calls.push(this.scene.time.delayedCall(seconds * 1000, what));
  }

  private prop<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.props.push(o);
    return o;
  }

  private startGag(): void {
    this.gagged = true;
    const { art, x, feet, height } = this.actor;
    const b = this.base;
    const s = this.scene;
    art.scaleY = b.scaleY;
    const away = x >= this.hero.x ? 1 : -1;
    switch (this.talk.gag) {
      case 'slip': {
        // One step too far: his own banana skin. Up he goes, right round, and down with a bump.
        const skin = this.prop(drawThrow(s, 'banana').setPosition(x, feet - 12).setDepth(8));
        this.sfx.slip();
        this.move({ targets: skin, x: x - away * 150, angle: 300, duration: 700, ease: 'Quad.Out' });
        this.move({ targets: art, y: b.y - 80, angle: b.angle - 360 * away, duration: 520, ease: 'Quad.Out' });
        this.move({ targets: art, y: b.y, delay: 520, duration: 260, ease: 'Bounce.Out' });
        this.after(0.62, () => this.sfx.boing());
        break;
      }
      case 'rumble':
        this.sfx.tummy();
        this.move({ targets: art, scaleX: b.scaleX * 1.08, scaleY: b.scaleY * 0.94, duration: 130, yoyo: true, repeat: 3, ease: 'Sine.InOut' });
        break;
      case 'dark': {
        // The light dims slowly and comes back slowly (no flashing, G7), and he trembles.
        const night = this.prop(s.add.rectangle(0, 0, VIEW.width, VIEW.height, 0x0a0828).setOrigin(0).setScrollFactor(0).setDepth(100).setAlpha(0));
        this.move({ targets: night, alpha: 0.6, duration: 700, hold: 1600, yoyo: true, ease: 'Sine.InOut' });
        this.move({ targets: art, x: b.x + 4, duration: 90, delay: 700, yoyo: true, repeat: 9 });
        break;
      }
      case 'pot': {
        // STOMP! … and a cooking pot comes down on his head.
        this.move({ targets: art, y: b.y - 26, duration: 180, yoyo: true, ease: 'Quad.Out' });
        this.after(0.36, () => this.sfx.stomp());
        const pot = this.prop(s.add.graphics({ x, y: feet - height - 330 }).setDepth(10));
        drawPot(pot);
        this.move({ targets: pot, y: feet - height * 0.8, delay: 500, duration: 420, ease: 'Quad.In' });
        this.after(0.92, () => {
          this.sfx.clang();
          this.move({ targets: art, scaleY: b.scaleY * 0.86, duration: 110, yoyo: true });
          this.move({ targets: art, angle: { from: b.angle - 5, to: b.angle + 5 }, duration: 220, yoyo: true, repeat: 1 });
          this.move({ targets: pot, x: x + away * 100, y: feet - 8, angle: 400 * away, delay: 700, duration: 600, ease: 'Bounce.Out' });
        });
        break;
      }
      case 'helmet':
        // Two proud hops, pot and all.
        this.move({ targets: art, y: b.y - 24, duration: 170, yoyo: true, repeat: 1, ease: 'Quad.Out' });
        this.after(0.34, () => this.sfx.clang());
        break;
      case 'sit':
        this.move({ targets: art, scaleY: b.scaleY * 0.7, duration: 400, hold: 1100, yoyo: true, ease: 'Bounce.Out' });
        this.after(0.15, () => this.sfx.stomp());
        break;
      case 'toes':
        // From one freezing foot to the other.
        this.sfx.grumble();
        this.move({ targets: art, angle: { from: b.angle - 6, to: b.angle + 6 }, duration: 200, yoyo: true, repeat: 3, ease: 'Sine.InOut' });
        this.move({ targets: art, y: b.y - 12, duration: 100, yoyo: true, repeat: 7 });
        break;
      case 'snowball': {
        // His own giant snowball rolls right over him: flat as a pancake, then up he pops.
        const r = height * 0.45;
        const ball = this.prop(s.add.container(x + away * 560, feet - r, [
          s.add.circle(0, 0, r, 0xffffff).setStrokeStyle(5, 0x5a5f8a), s.add.circle(r * 0.35, r * 0.3, r * 0.24, 0xc4cbe0), s.add.circle(-r * 0.4, -r * 0.2, r * 0.16, 0xc4cbe0),
        ]).setDepth(11));
        this.sfx.roll();
        this.move({ targets: ball, x: x - away * 190, angle: -away * 420, duration: 1500, ease: 'Linear' });
        this.move({ targets: art, scaleY: b.scaleY * 0.16, delay: 900, duration: 160 });
        this.after(1.5, () => {
          this.sfx.splat();
          this.move({ targets: ball, scale: 0.2, alpha: 0, duration: 260 });
          this.move({ targets: art, scaleY: b.scaleY, duration: 420, ease: 'Back.Out' });
          this.after(0.1, () => this.sfx.bop());
        });
        break;
      }
      case 'sniff':
        this.move({ targets: art, angle: b.angle + 7, duration: 500, yoyo: true, repeat: 1, ease: 'Sine.InOut' });
        this.move({ targets: art, scaleY: b.scaleY * 0.93, duration: 500, yoyo: true, repeat: 1, ease: 'Sine.InOut' });
        this.sfx.sniff();
        break;
      case 'cuddle':
        // He leans over, and up go the hearts.
        this.move({ targets: art, x: b.x - away * 70, angle: b.angle - away * 8, duration: 500, ease: 'Sine.InOut' });
        for (let i = 0; i < 4; i++) {
          this.after(0.3 + i * 0.35, () => {
            const g = this.prop(s.add.graphics({ x: (x + this.hero.x) / 2 + (i % 2 ? 28 : -28), y: feet - height * 0.7 }).setDepth(20));
            g.fillStyle(0xff70a6, 1).fillCircle(-11, -5, 13).fillCircle(11, -5, 13).fillTriangle(-23, 1, 23, 1, 0, 26);
            this.move({ targets: g, y: g.y - 90, alpha: 0, duration: 1300, ease: 'Sine.In' });
            this.sfx.ding(i);
          });
        }
        break;
    }
  }
}

/** How long each gag takes, in seconds, so nobody is cut off halfway. */
const GAG_TIME: Record<Gag, number> = {
  slip: 1, rumble: 1.1, dark: 3, pot: 2.3, helmet: 0.8, sit: 1.9, toes: 1.7, snowball: 2.1, sniff: 2, cuddle: 2.4,
};
