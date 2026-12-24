import Phaser from 'phaser';
import type { HeroId } from '../config/tuning';
import { starPoints } from './shapes';
import type { HeroState } from '../systems/HeroMotor';
import { frameSeconds } from '../systems/frame';

/**
 * Logan and Islay, drawn in code (no image files, nothing to download or credit, A1). Chibi
 * proportions for toddlers: big head, big eyes, small body, about 72 px tall so they still fit the
 * 48 × 72 physics box. Looks follow docs/GAME_DESIGN.md:
 *  - Logan: red hair, blue-green tartan scarf, trainers with lightning bolts.
 *  - Islay: dark curls, purple-pink tartan cape, star hair clip.
 *
 * The origin is at the FEET, so squash and stretch keep the feet on the ground. Parts are separate
 * pieces on pivots (legs at the hips, arms at the shoulders, scarf/cape at the neck) so `animate()`
 * can swing them: a simple run cycle, a dash lean, jump and fall poses, and blinking.
 */

interface Look {
  skin: number;
  hair: number;
  shirt: number;
  legs: number;
  shoe: number;
  shoeMark: number;
  /** Tartan for the scarf (Logan) or cape (Islay): base and two stripe colours. */
  tartan: [number, number, number];
  hasCape: boolean;
}

const LOOKS: Record<HeroId, Look> = {
  logan: {
    skin: 0xffd7b5, hair: 0xe8590c, shirt: 0x2f6fde, legs: 0x1d3557, shoe: 0xffffff, shoeMark: 0x2f6fde,
    tartan: [0x2a9d8f, 0x2f6fde, 0xb7e4c7], hasCape: false,
  },
  islay: {
    skin: 0xf1c27d, hair: 0x4a2c2a, shirt: 0xe0559b, legs: 0x7b2cbf, shoe: 0xff70a6, shoeMark: 0xffd166,
    tartan: [0x9d4edd, 0xff70a6, 0xffd6ff], hasCape: true,
  },
};

const INK = 0x1d3557;
const HIP_Y = -16;
const SHOULDER_Y = -33;
const NECK_Y = -37;
const HEAD_Y = -54;
const HEAD_R = 19;

export class HeroPicture extends Phaser.GameObjects.Container {
  /** Centred on the hero's middle so a twirl spins around the middle, not the feet. */
  private readonly core: Phaser.GameObjects.Container;
  /** Everything that flips to face left/right and leans. Feet at y = 36 inside `core`. */
  private readonly art: Phaser.GameObjects.Container;
  private readonly flap = new Phaser.GameObjects.Graphics(this.scene);
  private readonly backArm = new Phaser.GameObjects.Graphics(this.scene);
  private readonly backLeg = new Phaser.GameObjects.Graphics(this.scene);
  private readonly frontLeg = new Phaser.GameObjects.Graphics(this.scene);
  private readonly torso = new Phaser.GameObjects.Graphics(this.scene);
  private readonly frontArm = new Phaser.GameObjects.Graphics(this.scene);
  /** The sword in the front hand (M4); empty until a sword is picked up. Turns with the front arm. */
  private readonly sword = new Phaser.GameObjects.Graphics(this.scene);
  private swipeLeft = 0;
  private floating = false;
  private kicking = false;
  private sitting = false;
  private bob = 0;
  private readonly backHair = new Phaser.GameObjects.Graphics(this.scene);
  private readonly head = new Phaser.GameObjects.Graphics(this.scene);
  private readonly eyes = new Phaser.GameObjects.Graphics(this.scene);
  /** A treat hat on top of the head (card 018/019), or nothing. */
  private readonly hat = new Phaser.GameObjects.Graphics(this.scene);

  private heroId: HeroId;
  private phase = 0;
  private lean = 0;
  private blinkIn = 2;
  private pose: HeroState = 'idle';

  constructor(scene: Phaser.Scene, x: number, y: number, heroId: HeroId) {
    super(scene, x, y);
    this.heroId = heroId;
    // Draw order, back to front.
    this.art = scene.add.container(0, 36, [
      this.flap, this.backArm, this.backLeg, this.frontLeg, this.torso, this.backHair, this.head, this.eyes, this.hat, this.sword, this.frontArm,
    ]);
    this.core = scene.add.container(0, -36, [this.art]);
    this.add(this.core);

    this.flap.setPosition(-6, NECK_Y);
    this.backArm.setPosition(-9, SHOULDER_Y);
    this.frontArm.setPosition(9, SHOULDER_Y);
    this.sword.setPosition(9, SHOULDER_Y);
    this.backLeg.setPosition(-5, HIP_Y);
    this.frontLeg.setPosition(5, HIP_Y);
    this.eyes.setPosition(5, HEAD_Y);
    this.draw();

    // Pictures animate themselves (idle blink and breathing on menus; LevelScene sets the pose).
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.tick, this);
    this.once(Phaser.GameObjects.Events.DESTROY, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.tick, this));
  }

  /**
   * Wear a treat hat (or none). Drawn in code like the rest of the hero; sits on top of the head and
   * stays on through runs, jumps and hero swaps.
   */
  setHat(id: string | undefined): this {
    drawHat(this.hat.clear(), id);
    return this;
  }

  setHero(id: HeroId): void {
    this.heroId = id;
    this.draw();
  }

  /**
   * Show a sword in the front hand: tier 0 = none, 1 wooden, 2 iron, 3 crystal; `magic` draws the
   * glowing star sword instead. Bigger swords are longer, so the reach you see matches the reach you get.
   */
  setSword(tier: number, colour: number, magic = false): void {
    const g = this.sword.clear();
    if (tier <= 0 && !magic) return;
    const len = magic ? 40 : 14 + tier * 7;
    const blade = magic ? 0xffd166 : colour;
    // Drawn pointing forward out of the hand (hand is at y = 15 on the arm).
    if (magic) g.fillStyle(0xfff3b0, 0.45).fillEllipse(6 + len / 2, 15, len + 16, 18);
    g.fillStyle(0x6d4c41, 1).fillRect(-3, 12, 8, 6); // grip
    g.fillStyle(0xffd166, 1).fillRect(4, 9, 4, 12); // cross guard
    g.fillStyle(blade, 1).fillPoints(pts([8, 12], [8 + len, 12], [12 + len, 15], [8 + len, 18], [8, 18]), true);
    g.lineStyle(2, INK, 1).strokePoints(pts([8, 12], [8 + len, 12], [12 + len, 15], [8 + len, 18], [8, 18]), true);
    if (magic) g.fillStyle(0xffffff, 1).fillPoints(starPoints(10 + len, 15, 7, 3), true);
  }

  /**
   * Islay's Star Spin float: a flying pose (leaning into it, front arm reaching ahead, legs trailing,
   * cape billowing) with a gentle bob, so she reads as flying rather than sliding along.
   */
  setFloat(on: boolean): void {
    this.floating = on;
  }

  /** The ninja kick (card 027): one leg straight out in front, the other tucked, leaning back. */
  setKick(on: boolean): void {
    this.kicking = on;
    this.frontLeg.scaleY = on ? 1.5 : 1;
  }

  /** Out of zoom (stage 3, card 033): sit down with legs out in front, swaying gently. */
  setSitting(on: boolean): void {
    this.sitting = on;
  }

  /** A quick sword swing over the top (the arm sweeps forward). */
  swipe(): void {
    this.swipeLeft = 0.22;
  }

  /** Which pose to show; the swing itself runs every frame in `tick`. */
  setPose(state: HeroState): void {
    this.pose = state;
  }

  get facing(): 1 | -1 {
    return this.art.scaleX < 0 ? -1 : 1;
  }

  /** Look left or right. */
  face(dir: 1 | -1): void {
    this.art.scaleX = dir;
  }

  /** One full twirl in the facing direction (Islay's Star Spin). */
  spin(dir: 1 | -1, seconds: number): void {
    this.scene.tweens.killTweensOf(this.core);
    this.core.angle = 0;
    this.scene.tweens.add({
      targets: this.core,
      angle: 360 * dir,
      duration: seconds * 1000,
      ease: 'Sine.InOut',
      onComplete: () => (this.core.angle = 0),
    });
  }

  /** A gentle tilt while floating; 0 to stand straight. */
  tilt(degrees: number): void {
    if (!this.scene.tweens.isTweening(this.core)) this.core.angle = degrees;
  }

  private tick(_t: number, deltaMs: number): void {
    const dt = frameSeconds(deltaMs);
    const p = this.pose;
    const running = p === 'run' || p === 'dash';
    this.phase += dt * (p === 'dash' ? 24 : p === 'run' ? 15 : 3);
    const swing = Math.sin(this.phase);
    // Smoothly move each part towards its target angle (frame-rate safe easing).
    const k = 1 - Math.exp(-18 * dt);
    const to = (o: { angle: number }, target: number) => (o.angle += (target - o.angle) * k);

    let leg = 0;
    let arm = 0;
    let flap = 8 + Math.sin(this.phase * 0.7) * 3;
    let lean = 0;
    if (running) {
      leg = swing * (p === 'dash' ? 40 : 30);
      arm = -swing * 35;
      flap = (p === 'dash' ? 70 : 45) + swing * 6;
      lean = p === 'dash' ? 12 : 5;
    } else if (p === 'jump') {
      leg = 25;
      arm = -50;
      flap = 30;
    } else if (p === 'fall') {
      leg = -10;
      arm = -110;
      flap = -25;
    }
    if (this.floating) {
      // Flying: front arm reaches ahead, back arm out behind, legs trail with a little kick,
      // cape streams back and ripples.
      leg = 50 + Math.sin(this.phase * 2) * 8;
      arm = -115;
      flap = 80 + Math.sin(this.phase * 3) * 10;
    }
    if (this.kicking) {
      leg = -95;
      arm = -60;
      flap = 60;
      lean = -22;
    }
    if (this.sitting) {
      leg = -80;
      arm = 25;
      flap = 12;
      lean = Math.sin(this.scene.time.now / 380) * 7;
    }
    to(this.frontLeg, leg);
    to(this.backLeg, this.kicking ? 60 : this.sitting ? -72 : this.floating ? leg + 15 - Math.sin(this.phase * 2) * 12 : running ? -leg : p === 'jump' ? -20 : leg * 0.5);
    if (this.swipeLeft > 0) {
      // Sweep from up-and-back to down-in-front, quickly, then ease back to the normal pose.
      this.swipeLeft -= dt;
      this.frontArm.angle = -150 + (1 - Math.max(this.swipeLeft, 0) / 0.22) * 170;
    } else to(this.frontArm, arm);
    this.sword.angle = this.frontArm.angle;
    to(this.backArm, this.floating ? 70 : running ? -arm : arm * 0.8);
    to(this.flap, flap);
    // While flying the cape stretches out long and ripples; otherwise it hangs normally.
    const capeLen = this.floating ? 1.35 + Math.sin(this.phase * 3) * 0.08 : 1;
    this.flap.scaleY += (capeLen - this.flap.scaleY) * k;
    // A slow, soft bob while flying (about 0.6 times a second, calm, G7).
    this.bob += ((this.floating ? Math.sin(this.scene.time.now / 260) * 4 : 0) - this.bob) * k;
    this.art.y = 36 + this.bob + (this.sitting ? 11 : 0);
    this.lean += (lean - this.lean) * k;
    // Rotation happens before the left/right flip, so lean the other way when facing left
    // (otherwise the hero leans back when running left).
    this.art.angle = this.lean * this.art.scaleX;
    // Breathing when standing still: a tiny bob of the upper body.
    this.torso.y = p === 'idle' ? Math.sin(this.phase) * 0.8 : 0;

    // Blink every few seconds (a slow, calm blink; G7).
    this.blinkIn -= dt;
    if (this.blinkIn <= 0) {
      this.eyes.scaleY = 0.15;
      if (this.blinkIn <= -0.12) {
        this.eyes.scaleY = 1;
        this.blinkIn = 2.5 + Math.random() * 2;
      }
    }
  }

  private draw(): void {
    const L = LOOKS[this.heroId];
    [this.flap, this.backArm, this.backLeg, this.frontLeg, this.torso, this.frontArm, this.backHair, this.head, this.eyes].forEach((g) =>
      g.clear(),
    );

    // Scarf tail (Logan) or cape (Islay): hangs from the neck, swings back as they run.
    if (L.hasCape) {
      tartan(this.flap, L.tartan, -12, 0, 20, 31);
      // Flared hem so it reads as a cape when it streams out behind her.
      this.flap.fillStyle(L.tartan[0], 1).fillPoints(pts([-12, 26], [8, 26], [12, 38], [-16, 38]), true);
      this.flap.lineStyle(2, INK, 1).strokePoints(pts([-12, 26], [8, 26], [12, 38], [-16, 38]), true);
      this.flap.fillStyle(L.tartan[1], 1).fillRect(-14, 33, 24, 2);
    } else {
      // A long scarf tail so it streams out behind him when he runs, with a little fringe.
      tartan(this.flap, L.tartan, -4, 0, 9, 34);
      this.flap.fillStyle(L.tartan[0], 1);
      for (const fx of [-3, 0, 3]) this.flap.fillRect(fx - 1, 34, 2, 4);
    }
    this.flap.angle = 8;

    // Legs with shoes. Logan's trainers have a lightning bolt; Islay's a little star dot.
    for (const leg of [this.backLeg, this.frontLeg]) {
      leg.fillStyle(L.legs, 1).fillRoundedRect(-4, 0, 9, 14, 3);
      leg.fillStyle(L.shoe, 1).fillEllipse(3, 15, 15, 8);
      leg.lineStyle(2, INK, 1).strokeEllipse(3, 15, 15, 8);
      leg.fillStyle(L.shoeMark, 1);
      if (L.hasCape) leg.fillCircle(4, 15, 2.5);
      else leg.fillPoints(pts([0, 12], [5, 14], [3, 15], [8, 18], [2, 16], [4, 15]), true);
    }
    this.backLeg.setAlpha(0.92);

    // Body: shirt with a soft outline.
    this.torso.fillStyle(L.shirt, 1).fillRoundedRect(-13, -37, 26, 23, 8);
    this.torso.lineStyle(2.5, INK, 1).strokeRoundedRect(-13, -37, 26, 23, 8);
    if (!L.hasCape) {
      // Tartan scarf wrapped round the neck.
      tartan(this.torso, L.tartan, -13, -40, 26, 7);
    } else {
      this.torso.fillStyle(0xffd166, 1).fillCircle(0, -33, 3); // cape clasp
    }

    // Arms with hands.
    for (const arm of [this.backArm, this.frontArm]) {
      arm.fillStyle(L.shirt, 1).fillRoundedRect(-3.5, 0, 7, 13, 3);
      arm.fillStyle(L.skin, 1).fillCircle(0, 15, 4.5);
      arm.lineStyle(1.5, INK, 1).strokeCircle(0, 15, 4.5);
    }
    this.backArm.setAlpha(0.92);

    // Hair behind the head (Islay's curls fall to her shoulders).
    if (L.hasCape) {
      this.backHair.fillStyle(L.hair, 1);
      for (const [x, y, r] of [[-17, -50, 9], [-15, -40, 8], [-6, -38, 7], [15, -46, 7], [13, -38, 6]] as const) {
        this.backHair.fillCircle(x, y, r);
      }
    }

    // Head and face (a 3/4 view looking the way they face).
    const h = this.head;
    h.fillStyle(L.skin, 1).fillCircle(0, HEAD_Y, HEAD_R);
    h.lineStyle(2.5, INK, 1).strokeCircle(0, HEAD_Y, HEAD_R);
    h.fillStyle(0xff8fab, 0.55).fillCircle(-2, HEAD_Y + 7, 4).fillCircle(15, HEAD_Y + 6, 3.5);
    h.lineStyle(2, INK, 1).beginPath();
    h.arc(8, HEAD_Y + 7, 5, 0.2, Math.PI - 0.2, false);
    h.strokePath();
    h.fillStyle(L.hair, 1);
    if (L.hasCape) {
      // Curly fringe and a gold star clip.
      for (const [x, y, r] of [[-14, -62, 8], [-6, -69, 8], [4, -71, 8], [13, -66, 7], [-17, -54, 6]] as const) h.fillCircle(x, y, r);
      h.fillStyle(0xffd166, 1).fillPoints(starPoints(14, -70, 6, 2.6), true);
      h.lineStyle(1.5, INK, 1).strokePoints(starPoints(14, -70, 6, 2.6), true);
    } else {
      // Spiky red hair with a tuft on top.
      h.fillPoints(pts([-19, -54], [-18, -66], [-10, -74], [0, -76], [10, -74], [18, -66], [19, -58], [10, -63], [4, -60], [-4, -63], [-12, -58]), true);
      h.fillPoints(pts([-2, -74], [3, -83], [6, -73]), true);
    }

    // Big friendly eyes (separate so they can blink).
    const e = this.eyes;
    for (const ex of [-6, 6]) {
      e.fillStyle(0xffffff, 1).fillEllipse(ex, 0, 8, 10);
      e.fillStyle(INK, 1).fillEllipse(ex + 1, 1, 5, 7);
      e.fillStyle(0xffffff, 1).fillCircle(ex + 2, -1, 1.4);
    }
  }
}

function pts(...xy: [number, number][]): Phaser.Math.Vector2[] {
  return xy.map(([x, y]) => new Phaser.Math.Vector2(x, y));
}

/** Fill a rounded rectangle with a simple tartan: base colour, crossing stripes, then an outline. */
function tartan(
  g: Phaser.GameObjects.Graphics,
  [base, stripeA, stripeB]: [number, number, number],
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const r = Math.min(4, w / 2, h / 2);
  g.fillStyle(base, 1).fillRoundedRect(x, y, w, h, r);
  g.fillStyle(stripeA, 0.55);
  for (let sx = x + 2; sx < x + w - 2; sx += 6) g.fillRect(sx, y + 1, 2, h - 2);
  g.fillStyle(stripeB, 0.45);
  for (let sy = y + 3; sy < y + h - 2; sy += 7) g.fillRect(x + 1, sy, w - 2, 1.5);
  g.lineStyle(2, INK, 1).strokeRoundedRect(x, y, w, h, r);
}

/** Draws a hat where it sits on a hero whose feet are at 0,0 (about 83 up). Also used for the dress-up shelf. */
export function drawHat(g: Phaser.GameObjects.Graphics, id: string | undefined): void {
  const top = HEAD_Y - HEAD_R + 4; // just above the hairline
  const V = (x: number, y: number) => new Phaser.Math.Vector2(x, y);
  if (id === 'tammy') {
    // A Scottish tam o' shanter: a floppy bonnet, tartan band and a red pompom.
    g.fillStyle(0x2a9d8f, 1).fillEllipse(2, top - 6, 46, 16);
    g.lineStyle(2, INK, 1).strokeEllipse(2, top - 6, 46, 16);
    g.fillStyle(0xe63946, 1).fillRect(-16, top - 2, 36, 5);
    g.fillStyle(0xffd34d, 1).fillRect(-16, top - 1, 36, 1.5);
    g.fillStyle(0xe63946, 1).fillCircle(2, top - 16, 6);
    g.lineStyle(2, INK, 1).strokeCircle(2, top - 16, 6);
  } else if (id === 'crown') {
    const p = [V(-15, top + 2), V(-17, top - 18), V(-8, top - 8), V(0, top - 22), V(8, top - 8), V(17, top - 18), V(15, top + 2)];
    g.fillStyle(0xffd34d, 1).fillPoints(p, true);
    g.lineStyle(2, INK, 1).strokePoints(p, true);
    g.fillStyle(0xff8ac0, 1).fillCircle(0, top - 5, 3).fillCircle(-9, top - 3, 2.5).fillCircle(9, top - 3, 2.5);
  } else if (id === 'party') {
    const p = [V(-12, top + 2), V(4, top - 30), V(14, top + 2)];
    g.fillStyle(0xc58cff, 1).fillPoints(p, true);
    g.fillStyle(0x7ef0ff, 1).fillPoints([V(-6, top - 8), V(9, top - 8), V(7, top - 14), V(-3, top - 14)], true);
    g.lineStyle(2, INK, 1).strokePoints(p, true);
    g.fillStyle(0xffd34d, 1).fillCircle(4, top - 31, 5);
  } else if (id === 'ninja') {
    // Not a treat: a red ninja headband that goes on for the kick (card 027), tails flying behind.
    g.fillStyle(0xe63946, 1).fillRect(-18, HEAD_Y - 13, 37, 7);
    g.fillPoints([V(-17, HEAD_Y - 12), V(-36, HEAD_Y - 18), V(-34, HEAD_Y - 11), V(-17, HEAD_Y - 7)], true);
    g.fillPoints([V(-17, HEAD_Y - 10), V(-34, HEAD_Y - 6), V(-30, HEAD_Y), V(-17, HEAD_Y - 6)], true);
    g.lineStyle(1.5, INK, 1).strokeRect(-18, HEAD_Y - 13, 37, 7);
  } else if (id === 'wizard') {
    g.fillStyle(0x6b4aa0, 1).fillEllipse(2, top + 1, 50, 10);
    const p = [V(-14, top), V(10, top - 40), V(16, top - 34), V(18, top)];
    g.fillStyle(0x6b4aa0, 1).fillPoints(p, true);
    g.lineStyle(2, INK, 1).strokePoints(p, true).strokeEllipse(2, top + 1, 50, 10);
    g.fillStyle(0xffd34d, 1).fillPoints(starPoints(4, top - 16, 5, 2.2), true).fillCircle(-4, top - 6, 2).fillCircle(12, top - 26, 1.8);
  }
}
