import Phaser from 'phaser';
import { BADDIES, type BaddieKind } from '../config/tuning';
import type { BaddieSpawn } from '../levels/parseLevel';
import { Patrol } from '../systems/encounter';
import { storyImage } from './storyArt';

/** How big each picture is drawn (px, the storyboard's 200 px square scaled down). */
const ART_BOX = { wolf: 90, skeleton: 84, zombie: 84, orc: 124, puppy: 72, flower: 70 } as const;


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

  constructor(scene: Phaser.Scene, spawn: BaddieSpawn) {
    super(scene, spawn.x, spawn.y);
    this.kind = spawn.kind;
    const size = BADDIES[spawn.kind];
    this.halfW = size.width / 2;
    this.halfH = size.height / 2;
    this.patrol = new Patrol(spawn.x, spawn.minX, spawn.maxX, size.speed);
    // The storyboard's picture of this baddie (rule A4).
    this.pic = storyImage(scene, spawn.kind, 0, 0, ART_BOX[spawn.kind]);
    this.art = scene.add.container(0, 0, [this.pic]);
    this.shadow = scene.add.ellipse(0, -2, size.width, 10, 0x000000, 0.15);
    this.add([this.shadow, this.art]);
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

  update(dt: number): void {
    if (!this.grumpy) return;
    this.x = this.patrol.step(dt);
    this.art.scaleX = this.patrol.dir; // drawn facing right
    this.phase += dt * (this.kind === 'zombie' ? 3 : 9);
    // Each kind has its own silly walk: wolves trot, skeletons wobble, zombies sway sleepily.
    if (this.kind === 'wolf') this.art.y = -Math.abs(Math.sin(this.phase)) * 4;
    else if (this.kind === 'skeleton') this.art.angle = Math.sin(this.phase) * 6;
    else if (this.kind === 'orc') this.art.y = -Math.max(0, Math.sin(this.phase * 0.5)) * 6; // big slow stomps
    else this.art.angle = Math.sin(this.phase) * 4;
  }

  /** Beaten! `how` picks the funny ending; magic always makes a flower. */
  defeat(how: 'bop' | 'swipe' | 'dash' | 'magic', awayFrom: number): void {
    if (!this.grumpy) return;
    this.grumpy = false;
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
