import Phaser from 'phaser';
import { BADDIES, HITBACK, POTS, type BaddieKind } from '../config/tuning';
import type { BaddieSpawn } from '../levels/parseLevel';
import { Patrol, PotStack } from '../systems/encounter';
import { HitBack, type HitBackEvent } from '../systems/hitBack';
import { storyImage } from './storyArt';

/** Where the top of each baddie's head is in its picture (px from the feet, facing right), for the pots. */
export const HEAD: Record<BaddieKind, { x: number; y: number; scale: number }> = {
  wolf: { x: 23, y: -53, scale: 0.8 },
  skeleton: { x: 0, y: -66, scale: 0.8 },
  zombie: { x: 0, y: -66, scale: 0.8 },
  orc: { x: 0, y: -100, scale: 1.05 },
};

/** How big each picture is drawn (px, the storyboard's 200 px square scaled down). */
export const ART_BOX = { wolf: 90, skeleton: 84, zombie: 84, orc: 124, puppy: 72, flower: 70 } as const;


/**
 * A goofy baddie (M3), pictured as in the storyboard (storyArt.ts). It walks back and forth (Patrol) and has a touch box.
 * Once beaten it turns into something friendly and never bumps anyone again (G3: silly, never scary).
 * Origin is at its feet, like the heroes.
 */
export class Baddie extends Phaser.GameObjects.Container {
  readonly kind: BaddieKind;
  readonly halfW: number;
  readonly halfH: number;
  /** Still grumpy (can bump the hero). False once beaten. */
  grumpy = true;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly patrol: Patrol;
  private readonly art: Phaser.GameObjects.Container;
  private readonly pic: Phaser.GameObjects.Image;
  private phase = Math.random() * 6;
  /** How far through its pounce the wolf is (0..1). */
  private pounced = 0;
  /** Stage 2: cooking pots on its head, one more bop each (card 028). */
  readonly stack: PotStack;
  private readonly pots: Phaser.GameObjects.Graphics[] = [];
  private readonly stars: Phaser.GameObjects.Container;
  /** Stage 3: what it does to hit back (card 033), and the "!" that always comes first. */
  private readonly plan?: HitBack;
  private readonly alert?: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, spawn: BaddieSpawn, pots = 0, pace = 1, hitsBack = false) {
    super(scene, spawn.x, spawn.y);
    this.kind = spawn.kind;
    const size = BADDIES[spawn.kind];
    this.halfW = size.width / 2;
    this.halfH = size.height / 2;
    this.patrol = new Patrol(spawn.x, spawn.minX, spawn.maxX, size.speed * pace);
    // The storyboard's picture of this baddie (rule A4).
    this.pic = storyImage(scene, spawn.kind, 0, 0, ART_BOX[spawn.kind]);
    this.art = scene.add.container(0, 0, [this.pic]);
    this.shadow = scene.add.ellipse(0, -2, size.width, 10, 0x000000, 0.15);
    this.stack = new PotStack(pots, POTS.guardTime, POTS.dizzyTime);
    const head = HEAD[spawn.kind];
    for (let i = 0; i < pots; i++) {
      const pot = scene.add.graphics({ x: head.x, y: head.y - i * 20 * head.scale }).setScale(head.scale).setAngle(i % 2 ? 6 : -6);
      drawPot(pot);
      this.pots.push(pot);
      this.art.add(pot);
    }
    // Dizzy stars, going round in a flat ring like a halo.
    this.stars = scene.add.container(head.x, head.y - 14).setVisible(false);
    for (let i = 0; i < 3; i++) this.stars.add(scene.add.star(0, 0, 5, 4, 10, 0xffd34d).setStrokeStyle(2, 0xffffff));
    this.add([this.shadow, this.art, this.stars]);
    if (hitsBack) {
      this.plan = new HitBack(HITBACK.times[spawn.kind], HITBACK.firstWait);
      this.alert = drawAlert(scene, 0, -ART_BOX[spawn.kind] - 34 - pots * 14);
      this.add(this.alert);
    }
    scene.add.existing(this);
    this.setDepth(9);
  }

  /** Centre of the touch box (the container sits at the feet). */
  get centreY(): number {
    return this.y - this.halfH;
  }

  get top(): number {
    return this.y - this.halfH * 2;
  }

  /** How tall it is drawn, pots and all. */
  get tall(): number {
    return ART_BOX[this.kind] + this.pots.length * 21;
  }

  /** Stand still, turned to the hero, and hand over the picture for a cutscene (card 035). */
  pose(heroX: number): Phaser.GameObjects.Container {
    this.patrol.dir = heroX >= this.x ? 1 : -1;
    return this.art.setScale(this.patrol.dir, 1).setAngle(0).setY(0);
  }

  /** `heroX` and `near`: where the hero is, and whether it's close enough to go for (stage 3 only). */
  update(dt: number, heroX = 0, near = false): HitBackEvent {
    if (!this.grumpy) return undefined;
    const event = this.plan?.step(dt, near, this.stack.dizzy);
    this.alert?.setVisible(this.plan?.phase === 'windup');
    this.stars.setVisible(this.stack.dizzy);
    if (this.stack.dizzy) {
      this.phase += dt * 5;
      this.art.y = 0;
      this.art.angle = Math.sin(this.phase) * 7;
      this.stars.x = HEAD[this.kind].x * this.art.scaleX;
      this.stars.each((s: Phaser.GameObjects.Star) => {
        const a = this.phase * 0.8 + this.stars.getIndex(s) * ((Math.PI * 2) / 3);
        s.setPosition(Math.cos(a) * 30, Math.sin(a) * 8);
      });
      return undefined;
    }
    this.art.angle = 0;
    if (this.plan && this.plan.phase !== 'rest') {
      this.act(dt, heroX);
      return event;
    }
    this.x = this.patrol.step(dt);
    this.art.scaleX = this.patrol.dir; // drawn facing right
    this.phase += dt * (this.kind === 'zombie' ? 3 : 9);
    // Each kind has its own silly walk: wolves trot, skeletons wobble, zombies sway sleepily.
    if (this.kind === 'wolf') this.art.y = -Math.abs(Math.sin(this.phase)) * 4;
    else if (this.kind === 'skeleton') this.art.angle = Math.sin(this.phase) * 6;
    else if (this.kind === 'orc') this.art.y = -Math.max(0, Math.sin(this.phase * 0.5)) * 6; // big slow stomps
    else this.art.angle = Math.sin(this.phase) * 4;
    return event;
  }

  /** Stage 3: winding up (stop, turn to the hero, a wee crouch and wiggle), then the wolf's pounce. Throws are done by BaddieRunner. */
  private act(dt: number, heroX: number): void {
    this.phase += dt;
    if (this.plan!.phase === 'windup') {
      this.patrol.dir = heroX >= this.x ? 1 : -1;
      this.pounced = 0;
      this.art.y = 0;
      this.art.scaleX = this.patrol.dir;
      this.art.angle = Math.sin(this.phase * 14) * 3; // about twice a second
      return;
    }
    if (this.kind === 'wolf') {
      this.pounced = Math.min(1, this.pounced + dt / HITBACK.times.wolf.strike);
      this.x = this.patrol.pounce(dt, HITBACK.pounceSpeed);
      this.art.y = -Math.sin(Math.PI * this.pounced) * HITBACK.pounceHeight;
    } else if (this.kind === 'orc') this.art.y = 0;
    else this.art.angle = 14 * this.patrol.dir; // leaning into the throw
  }

  /** Bopped while wearing a pot: the top one flies off, spinning, and lands with a wee bounce. */
  losePot(awayFrom: number): void {
    const pot = this.pots.pop();
    if (!pot) return;
    const scene = this.scene;
    const away = this.x >= awayFrom ? 1 : -1;
    const x = this.x + pot.x * this.art.scaleX;
    const y = this.y + pot.y;
    this.art.remove(pot);
    scene.add.existing(pot);
    pot.setPosition(x, y).setDepth(11);
    scene.tweens.add({ targets: pot, x: x + away * 110, angle: away * 400, duration: 800, ease: 'Sine.Out' });
    scene.tweens.add({
      targets: pot, y: y - 70, duration: 280, ease: 'Quad.Out',
      onComplete: () => scene.tweens.add({ targets: pot, y: this.y - 6, duration: 520, ease: 'Bounce.Out' }),
    });
    scene.tweens.add({ targets: pot, alpha: 0, delay: 1300, duration: 400, onComplete: () => pot.destroy() });
  }

  /** Beaten! `how` picks the funny ending; magic always makes a flower. */
  defeat(how: 'bop' | 'swipe' | 'dash' | 'magic', awayFrom: number): void {
    if (!this.grumpy) return;
    this.grumpy = false;
    this.stars.setVisible(false);
    this.alert?.setVisible(false);
    while (this.pots.length) this.losePot(awayFrom); // the magic sword does the lot in one go
    const scene = this.scene;
    scene.tweens.killTweensOf(this.art);
    this.art.angle = 0;
    this.art.y = 0;
    if (how === 'magic') return this.becomeFlower();
    const away = this.x >= awayFrom ? 1 : -1;
    if (this.kind === 'wolf') return this.becomePuppy(away);
    if (this.kind === 'skeleton') return this.fallApart(away);
    if (this.kind === 'orc') return this.laughAndSit();
    return this.fallAsleep();
  }

  /** Wolf → a happy puppy that wags and trots off. */
  private becomePuppy(away: 1 | -1): void {
    this.pop(() => {
      this.swapPic('puppy');
      this.art.scaleX = away;
      this.scene.tweens.add({ targets: this.art, angle: { from: -8, to: 8 }, duration: 160, yoyo: true, repeat: 6 });
      this.walkOff(away, 1800);
    });
  }

  /** Skeleton → bones tumble out with a giggle, then it pops back together facing the wrong way and wanders off. */
  private fallApart(away: 1 | -1): void {
    this.art.setVisible(false);
    const scene = this.scene;
    for (let i = 0; i < 6; i++) {
      const bone = scene.add.rectangle(this.x, this.y - 20 - i * 7, 22, 8, 0xf5f1e6).setStrokeStyle(2, 0x3a2f4a).setDepth(9); // storyboard bone colour
      scene.tweens.add({
        targets: bone,
        x: bone.x + Phaser.Math.Between(-60, 60),
        y: this.y - 4,
        angle: Phaser.Math.Between(-200, 200),
        duration: 450,
        ease: 'Bounce.Out',
        yoyo: true,
        hold: 500,
        onComplete: () => bone.destroy(),
      });
    }
    scene.time.delayedCall(1400, () => {
      this.art.setVisible(true);
      this.art.scaleX = -away; // reassembled backwards, so it walks off backwards
      this.walkOff(away, 2200);
    });
  }

  /** Big Bruno → tickled! Laughs so much he has to sit down (and stays sitting, chuckling). */
  private laughAndSit(): void {
    const scene = this.scene;
    scene.tweens.add({ targets: this.art, scaleY: 0.72, y: 0, duration: 400, ease: 'Bounce.Out' });
    scene.tweens.add({ targets: this.art, angle: { from: -4, to: 4 }, duration: 180, yoyo: true, repeat: -1, delay: 400 });
    const ha = scene.add
      .text(this.x, this.y - 110, 'ha ha!', { fontFamily: 'sans-serif', fontSize: '26px', color: '#ffffff', stroke: '#1d3557', strokeThickness: 6 })
      .setOrigin(0.5)
      .setDepth(9);
    scene.tweens.add({ targets: ha, y: ha.y - 12, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  /** Zombie → curls up for a nap with a Zzz bubble, and stays asleep. */
  private fallAsleep(): void {
    const scene = this.scene;
    scene.tweens.add({ targets: this.art, angle: 80 * (this.art.scaleX >= 0 ? 1 : -1), y: -6, duration: 500, ease: 'Bounce.Out' });
    const zzz = scene.add
      .text(this.x + 10, this.y - 60, 'z z z', { fontFamily: 'sans-serif', fontSize: '22px', color: '#ffffff', stroke: '#1d3557', strokeThickness: 5 })
      .setOrigin(0.5)
      .setDepth(9);
    scene.tweens.add({ targets: zzz, y: zzz.y - 14, alpha: 0.5, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  /** Magic sword: poof, it's a flower (and stays a flower). */
  private becomeFlower(): void {
    this.pop(() => {
      this.swapPic('flower');
      this.shadow.setVisible(false); // no shadow under a flower
      this.scene.tweens.add({ targets: this.art, angle: { from: -6, to: 6 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
  }

  private swapPic(key: 'puppy' | 'flower'): void {
    this.pic.setTexture(`art-${key}`).setScale(ART_BOX[key] / ART_BOX[this.kind] * this.pic.scaleY);
    this.pic.setFlipX(key === 'puppy');
  }

  /** Squash to nothing and back, swapping the picture in the middle. */
  private pop(swap: () => void): void {
    this.scene.tweens.add({
      targets: this.art,
      scaleY: 0.1,
      duration: 140,
      yoyo: true,
      ease: 'Quad.In',
      onYoyo: swap,
    });
  }

  private walkOff(dir: 1 | -1, ms: number): void {
    this.scene.tweens.add({
      targets: this,
      x: this.x + dir * 260,
      alpha: 0,
      delay: 300,
      duration: ms,
      onComplete: () => this.destroy(),
    });
  }
}

/** A tin cooking pot worn upside down as a helmet, handle sticking out (its rim sits at y = 0). */
export function drawPot(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(3, 0x0a0828, 1);
  g.fillStyle(0x7f5539, 1).fillRoundedRect(18, -13, 30, 8, 4).strokeRoundedRect(18, -13, 30, 8, 4);
  g.fillStyle(0xadb5bd, 1).fillRoundedRect(-21, -27, 42, 27, { tl: 11, tr: 11, bl: 2, br: 2 });
  g.strokeRoundedRect(-21, -27, 42, 27, { tl: 11, tr: 11, bl: 2, br: 2 });
  g.fillStyle(0xffffff, 0.65).fillRoundedRect(-14, -22, 6, 15, 3);
  g.fillStyle(0xadb5bd, 1).fillRoundedRect(-25, -5, 50, 8, 4).strokeRoundedRect(-25, -5, 50, 8, 4);
}

/** The "!" over a baddie that's about to hit back (card 033): a white bubble that says "watch out", no reading needed. */
export function drawAlert(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  g.fillStyle(0xffffff, 1).fillCircle(0, 0, 22).fillTriangle(-9, 18, 9, 18, 0, 33);
  g.lineStyle(4, 0xe63946, 1).strokeCircle(0, 0, 22);
  g.fillStyle(0xe63946, 1).fillRoundedRect(-4, -14, 8, 17, 4).fillCircle(0, 10, 4.5);
  return scene.add.container(x, y, [g]).setVisible(false);
}
