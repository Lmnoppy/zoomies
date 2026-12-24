import Phaser from 'phaser';
import { FX, HERO, JUICE, TREATS } from '../config/tuning';
import { currentPlayer } from '../systems/Players';
import type { Hero } from './Hero';

/** The colour of landing dust. */
const DUST = 0xf1f5e1;

/**
 * The little touches round the hero: squash and stretch, landing dust, sparkles and the dash trail.
 * The puffs and after-images are pools made once per level and used again (E5).
 */
export class HeroEffects {
  private readonly trail: Phaser.GameObjects.Rectangle[] = [];
  private readonly dust: Phaser.GameObjects.Image[] = [];
  private trailTimer = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Hero,
  ) {
    for (let i = 0; i < FX.trailPoolSize; i++) {
      this.trail.push(scene.add.rectangle(0, 0, HERO.width, HERO.height, 0xffffff).setVisible(false).setDepth(-1));
    }
    for (let i = 0; i < JUICE.dustPoolSize; i++) {
      this.dust.push(scene.add.image(0, 0, 'puff').setTint(DUST).setVisible(false).setDepth(11));
    }
  }

  /** Squash/stretch the hero's picture (never the body), then spring back to rest (game-feel skill). */
  squash(sx: number, sy: number): void {
    const pic = this.hero.picture;
    this.scene.tweens.killTweensOf(pic);
    pic.setScale(sx * Math.sign(pic.scaleX || 1), sy);
    this.scene.tweens.add({ targets: pic, scaleX: 1, scaleY: 1, duration: JUICE.squashTime * 1000, ease: 'Back.Out' });
  }

  puffDust(): void {
    const feetY = this.hero.y + HERO.height / 2 - 4;
    for (let i = 0; i < JUICE.dustPuffs; i++) {
      const puff = this.dust.find((d) => !d.visible);
      if (!puff) return;
      const dir = i - (JUICE.dustPuffs - 1) / 2;
      puff.setPosition(this.hero.x + dir * 14, feetY).setTint(DUST).setScale(0.8).setAlpha(0.7).setVisible(true);
      this.scene.tweens.add({
        targets: puff,
        x: puff.x + dir * 26,
        y: feetY - 10,
        scale: 1.6,
        alpha: 0,
        duration: JUICE.dustTime * 1000,
        ease: 'Sine.Out',
        onComplete: () => puff.setVisible(false),
      });
    }
  }

  /** A pink-gold sparkle drifting out from (x, y) in direction `angle` (radians). Uses the dust pool. */
  sparkle(x: number, y: number, angle: number): void {
    const p = this.dust.find((d) => !d.visible);
    if (!p) return;
    p.setPosition(x, y).setTint(this.trailColour()).setScale(0.6).setAlpha(0.9).setVisible(true);
    this.scene.tweens.add({
      targets: p,
      x: x + Math.cos(angle) * 40,
      y: y + Math.sin(angle) * 40,
      scale: 0.2,
      alpha: 0,
      duration: 450,
      ease: 'Sine.Out',
      onComplete: () => p.setVisible(false).setTint(DUST),
    });
  }

  updateTrail(dt: number, dashing: boolean): void {
    if (!dashing) return;
    this.trailTimer -= dt;
    if (this.trailTimer > 0) return;
    this.trailTimer = FX.trailInterval;
    // Reuse a pooled after-image instead of creating new objects every frame (E5).
    const ghost = this.trail.find((g) => !g.visible);
    if (!ghost) return;
    ghost
      .setPosition(this.hero.x, this.hero.y)
      .setFillStyle(this.trailColour(), FX.trailAlpha)
      .setVisible(true)
      .setAlpha(1);
    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: FX.trailFadeTime * 1000,
      onComplete: () => ghost.setVisible(false),
    });
  }

  /**
   * The dash-trail colour: the hero's own, or the player's treat (one every 100 diamonds). The rainbow
   * treat drifts slowly round the treat colours (a smooth blend, never a flash: G7).
   */
  private trailColour(): number {
    const id = currentPlayer()?.trail;
    if (!id) return this.hero.colours.trail;
    if (id !== 'rainbow') return TREATS.trails.find((t) => t.id === id)?.colour ?? this.hero.colours.trail;
    const list = TREATS.trails.filter((t) => t.id !== 'rainbow').map((t) => t.colour);
    const f = ((this.scene.time.now / 1000 / TREATS.rainbowTime) % 1) * list.length;
    const a = Phaser.Display.Color.IntegerToColor(list[Math.floor(f)]);
    const b = Phaser.Display.Color.IntegerToColor(list[(Math.floor(f) + 1) % list.length]);
    const mix = Phaser.Display.Color.Interpolate.ColorWithColor(a, b, 100, Math.round((f % 1) * 100));
    return Phaser.Display.Color.GetColor(mix.r, mix.g, mix.b);
  }
}
