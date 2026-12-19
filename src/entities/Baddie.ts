import Phaser from 'phaser';
import { BADDIES, type BaddieKind } from '../config/tuning';
import type { BaddieSpawn } from '../levels/parseLevel';
import { Patrol } from '../systems/encounter';

const INK = 0x1d3557;

/**
 * A goofy baddie (M3, greybox art drawn in code). It walks back and forth (Patrol) and has a touch box.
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
  private readonly g: Phaser.GameObjects.Graphics;
  private phase = Math.random() * 6;

  constructor(scene: Phaser.Scene, spawn: BaddieSpawn) {
    super(scene, spawn.x, spawn.y);
    this.kind = spawn.kind;
    const size = BADDIES[spawn.kind];
    this.halfW = size.width / 2;
    this.halfH = size.height / 2;
    this.patrol = new Patrol(spawn.x, spawn.minX, spawn.maxX, size.speed);
    this.g = scene.add.graphics();
    this.art = scene.add.container(0, 0, [this.g]);
    this.shadow = scene.add.ellipse(0, -2, size.width, 10, 0x000000, 0.15);
    this.add([this.shadow, this.art]);
    draw(this.g, spawn.kind);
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
      this.g.clear();
      drawPuppy(this.g);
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
      const bone = scene.add.rectangle(this.x, this.y - 20 - i * 7, 22, 7, 0xf8f9fa).setStrokeStyle(2, INK).setDepth(9);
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
      this.g.clear();
      drawFlower(this.g);
      this.shadow.setVisible(false); // no shadow under a flower
      this.scene.tweens.add({ targets: this.art, angle: { from: -6, to: 6 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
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

/* ---------- Drawings (facing right, feet at y = 0) ---------- */

function eyes(g: Phaser.GameObjects.Graphics, x: number, y: number, sleepy = false): void {
  for (const dx of [0, 10]) {
    g.fillStyle(0xffffff, 1).fillCircle(x + dx, y, 5.5);
    g.fillStyle(INK, 1);
    if (sleepy) g.fillRect(x + dx - 4, y - 1, 8, 3);
    else g.fillCircle(x + dx + 1.5, y + 1, 2.8);
  }
}

function draw(g: Phaser.GameObjects.Graphics, kind: BaddieKind): void {
  g.lineStyle(3, INK, 1);
  if (kind === 'wolf') {
    // A round grey wolf with big ears, a fluffy tail and a goofy grin.
    g.fillStyle(0x8d99ae, 1).fillEllipse(-14, -30, 18, 12).strokeEllipse(-14, -30, 18, 12); // tail
    g.fillStyle(0x8d99ae, 1).fillRoundedRect(-24, -36, 44, 26, 12).strokeRoundedRect(-24, -36, 44, 26, 12);
    for (const lx of [-16, -4, 8, 16]) g.fillStyle(0x6c757d, 1).fillRect(lx - 3, -12, 7, 12);
    g.fillStyle(0x8d99ae, 1).fillCircle(18, -38, 14).strokeCircle(18, -38, 14);
    g.fillStyle(0x8d99ae, 1).fillTriangle(8, -48, 12, -62, 18, -50).fillTriangle(20, -50, 26, -62, 28, -46);
    g.fillStyle(0xdee2e6, 1).fillEllipse(30, -34, 14, 10); // snout
    g.fillStyle(INK, 1).fillCircle(36, -36, 3);
    eyes(g, 12, -42);
    g.lineStyle(2, INK, 1).beginPath().arc(28, -31, 4, 0.3, Math.PI - 0.3).strokePath();
  } else if (kind === 'skeleton') {
    // A wobbly, smiley skeleton (more silly than spooky).
    g.fillStyle(0xf8f9fa, 1);
    g.fillRect(-10, -16, 6, 16).fillRect(4, -16, 6, 16); // legs
    g.fillRoundedRect(-12, -40, 24, 24, 6).strokeRoundedRect(-12, -40, 24, 24, 6);
    g.lineStyle(2, INK, 0.6);
    for (const ry of [-34, -28, -22]) g.lineBetween(-8, ry, 8, ry);
    g.lineStyle(3, INK, 1);
    g.fillStyle(0xf8f9fa, 1).fillCircle(2, -52, 15).strokeCircle(2, -52, 15);
    eyes(g, -3, -55);
    g.fillStyle(INK, 1);
    for (const tx of [-2, 3, 8]) g.fillRect(tx, -44, 3, 4);
    g.fillStyle(0xff8fab, 0.6).fillCircle(-8, -47, 3).fillCircle(14, -47, 3);
  } else if (kind === 'orc') {
    // Big Bruno: a huge, round, green orc in a kilt, with little tusks and a big grin. More teddy than terror.
    g.fillStyle(0x4f772d, 1).fillRect(-26, -22, 18, 22).fillRect(8, -22, 18, 22); // legs
    g.fillStyle(0x2a9d8f, 1).fillRect(-32, -40, 64, 20); // kilt
    g.fillStyle(0x2f6fde, 0.8).fillRect(-32, -33, 64, 5).fillRect(-12, -40, 6, 20).fillRect(10, -40, 6, 20);
    g.lineStyle(3, INK, 1).strokeRect(-32, -40, 64, 20);
    g.fillStyle(0x90a955, 1).fillEllipse(0, -64, 76, 56).strokeEllipse(0, -64, 76, 56); // tummy
    g.fillStyle(0x90a955, 1).fillCircle(-40, -66, 11).fillCircle(40, -66, 11); // fists
    g.fillStyle(0x90a955, 1).fillCircle(4, -98, 22).strokeCircle(4, -98, 22); // head
    eyes(g, -4, -104);
    g.fillStyle(0xffffff, 1).fillTriangle(-6, -86, -2, -86, -4, -94).fillTriangle(12, -86, 16, -86, 14, -94); // tusks
    g.lineStyle(3, INK, 1).beginPath().arc(5, -90, 8, 0.2, Math.PI - 0.2).strokePath();
    g.fillStyle(0x6d4c41, 1).fillRoundedRect(-12, -124, 32, 10, 4); // wee bonnet
  } else {
    // A sleepy green zombie in pyjamas, with droopy eyes and a yawn.
    g.fillStyle(0x6a4c93, 1).fillRect(-11, -18, 9, 18).fillRect(2, -18, 9, 18);
    g.fillStyle(0x9d4edd, 1).fillRoundedRect(-14, -44, 28, 28, 8).strokeRoundedRect(-14, -44, 28, 28, 8);
    g.fillStyle(0xffd6ff, 1).fillCircle(-5, -34, 2.5).fillCircle(6, -26, 2.5);
    g.fillStyle(0x95d5b2, 1).fillRoundedRect(14, -40, 14, 7, 3); // arms out in front
    g.fillStyle(0x95d5b2, 1).fillCircle(2, -56, 16).strokeCircle(2, -56, 16);
    eyes(g, -3, -58, true);
    g.fillStyle(INK, 1).fillEllipse(6, -47, 7, 6); // yawn
    g.fillStyle(0xe63946, 1).fillTriangle(-12, -66, 2, -80, 14, -66); // sleepy hat
    g.fillStyle(0xffffff, 1).fillCircle(2, -80, 3.5);
  }
}

function drawPuppy(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(3, INK, 1);
  g.fillStyle(0xe9c46a, 1).fillRoundedRect(-16, -24, 30, 16, 8).strokeRoundedRect(-16, -24, 30, 16, 8);
  for (const lx of [-10, 6]) g.fillStyle(0xd4a373, 1).fillRect(lx - 2, -10, 5, 10);
  g.fillStyle(0xe9c46a, 1).fillCircle(14, -28, 11).strokeCircle(14, -28, 11);
  g.fillStyle(0xd4a373, 1).fillEllipse(6, -26, 7, 14).fillEllipse(22, -26, 7, 14); // floppy ears
  eyes(g, 9, -31);
  g.fillStyle(0xff70a6, 1).fillEllipse(17, -18, 6, 6); // tongue
  g.fillStyle(0xe9c46a, 1).fillEllipse(-20, -26, 10, 6); // waggy tail
}

function drawFlower(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(5, 0x2d6a4f, 1).lineBetween(0, 0, 0, -34);
  g.fillStyle(0x52b788, 1).fillEllipse(-8, -14, 14, 7).fillEllipse(8, -20, 14, 7);
  const colours = [0xff70a6, 0xffd166, 0x9d4edd, 0x4cc9f0];
  const c = colours[Math.floor(Math.random() * colours.length)];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.fillStyle(c, 1).fillCircle(Math.cos(a) * 10, -44 + Math.sin(a) * 10, 7);
  }
  g.fillStyle(0xfff3b0, 1).fillCircle(0, -44, 6);
  g.lineStyle(2, INK, 1).strokeCircle(0, -44, 6);
}
