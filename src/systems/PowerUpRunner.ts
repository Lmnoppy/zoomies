import Phaser from 'phaser';
import { POWERS, type PowerKind } from '../config/tuning';
import type { Hero } from '../entities/Hero';
import type { PowerUpSpawn } from '../levels/parseLevel';
import { Powers } from './Powers';
import type { Sfx } from './Sfx';

const INK = 0x1d3557;

/**
 * Power-ups in the level (M4): the floating pickups, the shield bubble round the hero, the sword in
 * the hero's hand, and the little icons in the top-right corner (pictures only, G5).
 * The rules live in `Powers`; this class only draws them and spots pickups.
 */
export class PowerUpRunner {
  readonly powers: Powers;
  private readonly bubble: Phaser.GameObjects.Ellipse;
  /** The water and fire bubbles: bigger, coloured, round the hero (card 020). */
  private readonly waterBubble: Phaser.GameObjects.Ellipse;
  private readonly fireBubble: Phaser.GameObjects.Ellipse;
  private readonly hud: Record<PowerKind, Phaser.GameObjects.Container>;
  private readonly timerRing: Phaser.GameObjects.Graphics;
  private shownTier = -1;
  private shownMagic = false;

  constructor(
    private readonly scene: Phaser.Scene,
    spawns: PowerUpSpawn[],
    private readonly hero: Hero,
    private readonly sfx: Sfx,
    swordTier: number,
  ) {
    this.powers = new Powers(POWERS, swordTier);

    const items = spawns.map((p) => {
      const c = drawPowerUp(scene, p.x, p.y, p.kind).setDepth(8);
      scene.physics.add.existing(c, true);
      (c.body as Phaser.Physics.Arcade.StaticBody).setSize(POWERS.size, POWERS.size).setOffset(-POWERS.size / 2, -POWERS.size / 2);
      c.setData('kind', p.kind);
      scene.tweens.add({ targets: c, y: p.y - 8, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      return c;
    });
    scene.physics.add.overlap(hero, items, (_h, obj) => this.pickUp(obj as Phaser.GameObjects.Container));

    // The shield: a see-through bubble round the hero with a shine.
    this.bubble = scene.add.ellipse(0, 0, 92, 104, 0x9bf6ff, 0.25).setStrokeStyle(4, 0xffffff, 0.9).setDepth(11).setVisible(false);

    this.waterBubble = scene.add.ellipse(0, 0, 104, 116, 0x4cc9f0, 0.18).setStrokeStyle(4, 0x4cc9f0, 0.9).setDepth(11).setVisible(false);
    this.fireBubble = scene.add.ellipse(0, 0, 112, 124, 0xff8a5c, 0.14).setStrokeStyle(4, 0xffb347, 0.9).setDepth(11).setVisible(false);

    // Corner icons, right to left: sword, shield, magnet, magic, water, fire. Hidden until you have them.
    const x0 = scene.scale.width - 48;
    const at = (i: number) => x0 - i * 64;
    this.hud = {
      sword: scene.add.container(at(0), 48),
      shield: drawPowerUp(scene, at(1), 48, 'shield'),
      magnet: drawPowerUp(scene, at(2), 48, 'magnet'),
      magic: drawPowerUp(scene, at(3), 48, 'magic'),
      water: drawPowerUp(scene, at(4), 48, 'water'),
      fire: drawPowerUp(scene, at(5), 48, 'fire'),
    };
    for (const c of Object.values(this.hud)) c.setScrollFactor(0).setDepth(100).setVisible(false);
    this.timerRing = scene.add.graphics().setScrollFactor(0).setDepth(101);
    this.refresh();
  }

  update(dt: number): void {
    const p = this.powers;
    const wasMagic = p.magic;
    p.update(dt);
    this.bubble.setVisible(p.shield);
    if (p.shield) {
      const t = this.scene.time.now / 1000;
      this.bubble.setPosition(this.hero.x, this.hero.y).setScale(1 + Math.sin(t * 3) * 0.03, 1 - Math.sin(t * 3) * 0.03);
    }
    const t2 = this.scene.time.now / 1000;
    this.waterBubble.setVisible(p.water).setPosition(this.hero.x, this.hero.y).setScale(1 + Math.sin(t2 * 2) * 0.03, 1 - Math.sin(t2 * 2) * 0.03);
    this.fireBubble.setVisible(p.fire).setPosition(this.hero.x, this.hero.y).setScale(1 - Math.sin(t2 * 2) * 0.03, 1 + Math.sin(t2 * 2) * 0.03);
    this.hud.water.setVisible(p.water);
    this.hud.fire.setVisible(p.fire);
    if (wasMagic !== p.magic) this.refresh();
    this.hud.magnet.setVisible(p.magnet);
    this.hud.magic.setVisible(p.magic);

    // Shrinking rings under the timed icons show how long is left (no numbers, G5).
    const g = this.timerRing.clear();
    const ring = (icon: Phaser.GameObjects.Container, left: number, total: number, colour: number) => {
      g.lineStyle(5, colour, 1).beginPath();
      g.arc(icon.x, icon.y, 27, -Math.PI / 2, -Math.PI / 2 + (left / total) * Math.PI * 2, false);
      g.strokePath();
    };
    if (p.magnet) ring(this.hud.magnet, p.magnetLeft, POWERS.magnetTime, 0xff595e);
    if (p.magic) ring(this.hud.magic, p.magicLeft, POWERS.magicTime, 0xffd166);
  }

  /** The shield popped (a bump was blocked): burst the bubble. */
  popShield(): void {
    const b = this.scene.add.ellipse(this.hero.x, this.hero.y, 92, 104).setStrokeStyle(4, 0xffffff).setDepth(11);
    this.scene.tweens.add({ targets: b, scale: 1.6, alpha: 0, duration: 300, onComplete: () => b.destroy() });
    this.refresh();
  }

  private pickUp(item: Phaser.GameObjects.Container): void {
    const body = item.body as Phaser.Physics.Arcade.StaticBody;
    if (!body.enable) return;
    body.enable = false;
    const kind = item.getData('kind') as PowerKind;
    this.powers.pick(kind);
    this.sfx.powerUp();
    this.scene.tweens.killTweensOf(item);
    this.scene.tweens.add({ targets: item, scale: 1.8, alpha: 0, y: item.y - 30, duration: 350, ease: 'Cubic.Out', onComplete: () => item.destroy() });
    this.refresh();
    this.scene.events.emit('powerup', kind);
  }

  /** Redraw what depends on the powers: the sword in the hand and the corner icons. */
  private refresh(): void {
    const p = this.powers;
    if (p.swordTier !== this.shownTier || p.magic !== this.shownMagic) {
      this.shownTier = p.swordTier;
      this.shownMagic = p.magic;
      this.hero.picture.setSword(p.swordTier, POWERS.swordColours[p.swordTier], p.magic);
      const s = this.hud.sword.removeAll(true);
      if (p.swordTier > 0) s.add(drawSword(this.scene, 0, 0, POWERS.swordColours[p.swordTier], p.swordTier));
      s.setVisible(p.swordTier > 0);
    }
    this.hud.shield.setVisible(p.shield);
  }
}

/** A pickup: a soft glow disc with a picture on it. Also used as the corner icon. */
export function drawPowerUp(scene: Phaser.Scene, x: number, y: number, kind: PowerKind): Phaser.GameObjects.Container {
  const glow = kind === 'magic' ? 0xffd166 : kind === 'magnet' ? 0xffadad : kind === 'water' ? 0x4cc9f0 : kind === 'fire' ? 0xffb347 : 0xcaf0f8;
  const c = scene.add.container(x, y, [scene.add.circle(0, 0, 24, glow, 0.85).setStrokeStyle(3, 0xffffff)]);
  if (kind === 'shield') {
    c.add([scene.add.circle(0, 0, 16, 0x9bf6ff, 0.6).setStrokeStyle(3, INK), scene.add.circle(-6, -6, 4, 0xffffff)]);
  } else if (kind === 'sword') {
    c.add(drawSword(scene, 0, 0, 0xadb5bd, 2));
  } else if (kind === 'magic') {
    c.add(drawSword(scene, 0, 0, 0xffd166, 3, true));
  } else if (kind === 'water') {
    // A bubble with a little wave in it.
    const g = scene.add.graphics();
    g.fillStyle(0xffffff, 0.5).fillCircle(0, 0, 16);
    g.lineStyle(3, INK, 1).strokeCircle(0, 0, 16);
    g.lineStyle(3, 0x1d6fde, 1).beginPath().moveTo(-11, 4);
    for (let x = -11; x <= 11; x += 2) g.lineTo(x, 4 + Math.sin(x / 2.5) * 3);
    g.strokePath();
    g.fillStyle(0xffffff, 1).fillCircle(-6, -7, 3.5);
    c.add(g);
  } else if (kind === 'fire') {
    // A bubble with a friendly little flame in it.
    const g = scene.add.graphics();
    g.fillStyle(0xffffff, 0.5).fillCircle(0, 0, 16);
    g.lineStyle(3, INK, 1).strokeCircle(0, 0, 16);
    g.fillStyle(0xff595e, 1).fillTriangle(-7, 6, 7, 6, 0, -12).fillCircle(0, 5, 7);
    g.fillStyle(0xffd166, 1).fillTriangle(-3, 7, 3, 7, 0, -4).fillCircle(0, 7, 3.5);
    g.fillStyle(0xffffff, 1).fillCircle(-7, -8, 3);
    c.add(g);
  } else {
    // A red horseshoe magnet with silver tips.
    const g = scene.add.graphics();
    g.lineStyle(9, 0xe63946, 1).beginPath().arc(0, 2, 10, 0, Math.PI, false).strokePath();
    g.fillStyle(0xe63946, 1).fillRect(-14.5, -12, 9, 14).fillRect(5.5, -12, 9, 14);
    g.fillStyle(0xdee2e6, 1).fillRect(-14.5, -16, 9, 6).fillRect(5.5, -16, 9, 6);
    c.add(g);
  }
  return c;
}

function drawSword(scene: Phaser.Scene, x: number, y: number, blade: number, tier: number, magic = false): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y });
  const len = 12 + tier * 3;
  g.setAngle(-45);
  g.fillStyle(0x6d4c41, 1).fillRect(-4, len - 2, 8, 9);
  g.fillStyle(0xffd166, 1).fillRect(-9, len - 5, 18, 4);
  g.fillStyle(blade, 1).fillRect(-3.5, -len, 7, 2 * len - 5);
  g.lineStyle(2, INK, 1).strokeRect(-3.5, -len, 7, 2 * len - 5);
  if (magic) {
    g.fillStyle(0xffffff, 1).fillCircle(0, -len, 4);
  }
  return g;
}
