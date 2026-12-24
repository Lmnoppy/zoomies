import Phaser from 'phaser';
import { BADDIES, HERO, HIT, HITBACK, POWERS, RESCUE, ZOOM, type StageRules } from '../config/tuning';
import { Baddie } from '../entities/Baddie';
import type { Hero } from '../entities/Hero';
import type { BaddieSpawn } from '../levels/parseLevel';
import { inSwipe, overlaps, resolveTouch } from './encounter';
import { inRange } from './hitBack';
import type { Powers } from './Powers';
import type { Sfx } from './Sfx';
import type { Throws } from './Throws';

/** What the level scene does for us when the hero is bumped (it owns the diamonds and the body). */
export interface BumpHost {
  /** Drop up to `n` diamonds around the hero; they can be grabbed again (G1). */
  dropDiamonds(n: number): void;
  isDashing(): boolean;
  /** Stage 3 (card 033): take `n` bolts off the zoom bar. Bumps cost these instead of diamonds. */
  tire(n: number): void;
}

/**
 * Baddies in the level (M3) and how the hero deals with them:
 *  - Dash into one (super speed) or land on its head: it's beaten, with a funny ending.
 *  - With a sword, getting close swipes it automatically (no extra key, G2). Bigger swords reach further.
 *  - The magic sword sends a wave every so often that turns every baddie on screen into a flower.
 *  - A bump: the shield pops, or the hero hops back and drops a few diamonds, then is safe for a moment.
 * The decisions are in `encounter.ts` (tested); this class moves things and plays the effects.
 */
export class BaddieRunner {
  private baddies: Baddie[];
  private safeLeft = 0;
  private knockLeft = 0;
  private knockDir: 1 | -1 = 1;
  private waveIn = 0;
  private wasMagic = false;

  constructor(
    private readonly scene: Phaser.Scene,
    spawns: BaddieSpawn[],
    private readonly hero: Hero,
    private readonly powers: Powers,
    private readonly sfx: Sfx,
    private readonly host: BumpHost,
    private readonly stage: StageRules,
    /** Stage 3: bones, pillows and dust waves. */
    private readonly throws?: Throws,
  ) {
    this.baddies = spawns.map((s) => new Baddie(scene, s, stage.pots[s.kind], stage.baddiePace, stage.hitBack));
  }

  /** While the hero is being knocked back, the scene uses this x speed instead of the motor's. */
  get knockVx(): number | undefined {
    return this.knockLeft > 0 ? this.knockDir * HIT.knockX : undefined;
  }

  /** Big Bruno, if he's in view and still grumpy (for his cutscene, card 035). */
  bruno(view: Phaser.Geom.Rectangle): Baddie | undefined {
    return this.baddies.find((b) => b.scene && b.kind === 'orc' && b.grumpy && view.contains(b.x, b.centreY));
  }

  update(dt: number, facing: 1 | -1): void {
    this.safeLeft = Math.max(0, this.safeLeft - dt);
    this.knockLeft = Math.max(0, this.knockLeft - dt);
    // Gentle pulse while safe: about 2.5 times a second, under the 3-per-second limit (G7).
    this.hero.picture.setAlpha(this.safeLeft > 0 ? 0.6 + 0.4 * Math.cos(this.safeLeft * Math.PI * 5) : 1);

    this.baddies = this.baddies.filter((b) => b.scene); // walked-off baddies are destroyed
    for (const b of this.baddies) this.step(b, dt);

    this.updateMagic(dt);

    const h = this.hero;
    const hb = { x: h.x, y: h.y, halfW: HERO.width / 2, halfH: HERO.height / 2, facing };
    for (const b of this.baddies) {
      if (!b.grumpy) continue;
      const bb = { x: b.x, y: b.centreY, halfW: b.halfW, halfH: b.halfH };
      const touching = overlaps(hb, bb);
      b.stack.update(dt, touching);
      if (!b.stack.canBeHit) continue; // a pot just came off: a moment's peace
      if (!touching) {
        if (inSwipe(hb, bb, this.powers.reach)) this.beat(b, 'swipe');
        continue;
      }
      const result = resolveTouch({
        dashing: this.host.isDashing(),
        heroBottom: h.y + HERO.height / 2,
        heroVy: h.body.velocity.y,
        baddieTop: b.top,
        safe: this.safeLeft > 0 || !b.stack.canBump,
        bopSlack: BADDIES.bopSlack,
      });
      if (result === 'dash') this.beat(b, 'dash');
      else if (result === 'bop') {
        h.body.setVelocityY(BADDIES.bopBounce);
        this.sfx.bop();
        this.beat(b, 'bop');
      } else if (result === 'hit') {
        // Touching while it could swipe still wins (a sword close up is a swipe, not a bump).
        if (this.powers.reach > 0) this.beat(b, 'swipe');
        else this.bump(b);
      } else if (this.powers.reach > 0 && !b.stack.canBump) this.beat(b, 'swipe'); // dizzy and close up
    }
  }

  /** Move one baddie, and in stage 3 let it hit back when the hero is near and can see it (card 033). */
  private step(b: Baddie, dt: number): void {
    if (!this.stage.hitBack) return void b.update(dt);
    const h = this.hero;
    const view = this.scene.cameras.main.worldView;
    const seen = b.x > view.x + 40 && b.x < view.right - 40;
    const event = b.update(dt, h.x, seen && inRange(h.x - b.x, h.y - b.centreY, HITBACK.range, HITBACK.height));
    if (event === 'windup') this.sfx.warn();
    if (event !== 'strike') return;
    if (b.kind === 'wolf') this.sfx.bounce();
    else if (b.kind === 'orc') this.throws?.stomp(b.x, b.y);
    else this.throws?.lobAtHero(b.kind === 'skeleton' ? 'bone' : 'pillow', b.x, b.centreY - 10);
  }

  /** A friend just came to the rescue: a good long moment when nothing can bump the hero. */
  keepSafe(): void {
    this.safeLeft = RESCUE.safeTime;
    this.knockLeft = 0;
  }

  /** A bop, zoom or swipe landed: a pot flies off if it's wearing one, else it's beaten. */
  private beat(b: Baddie, how: 'bop' | 'swipe' | 'dash'): void {
    const result = b.stack.hit();
    if (result === 'ignored') return;
    if (how === 'swipe') {
      this.hero.picture.swipe();
      this.sfx.swipe();
      this.swipeArc();
    }
    if (result === 'pot') {
      this.sfx.clang();
      return b.losePot(this.hero.x);
    }
    b.defeat(how, this.hero.x);
    this.scene.time.delayedCall(120, () => this.sfx.giggle());
  }

  private bump(b: Baddie): void {
    this.bumpFrom(b.x, HIT.dropMax, b.kind === 'orc' ? ZOOM.bigBump : ZOOM.bump);
  }

  /** Something at x bumped the hero (a baddie or one of Ember's sneeze puffs). Ignored in the safe moment. */
  bumpFrom(x: number, drop: number = HIT.dropMax, tire: number = ZOOM.bump): void {
    if (this.safeLeft > 0) return;
    this.knockDir = this.hero.x < x ? -1 : 1;
    this.safeLeft = HIT.safeTime;
    if (this.powers.takeHit() === 'shield') {
      this.sfx.pop();
      this.scene.events.emit('shieldpop');
      this.knockLeft = HIT.knockTime * 0.5;
      this.hero.body.setVelocityY(HIT.knockY * 0.6);
      return;
    }
    this.sfx.oops();
    this.knockLeft = HIT.knockTime;
    this.hero.body.setVelocityY(HIT.knockY);
    if (this.stage.hitBack) this.host.tire(tire);
    else this.host.dropDiamonds(drop);
  }

  /** A sparkly crescent in front of the hero, sized to the sword's reach. */
  private swipeArc(): void {
    const dir = this.hero.picture.facing;
    const r = HERO.width / 2 + this.powers.reach;
    const g = this.scene.add.graphics({ x: this.hero.x, y: this.hero.y }).setDepth(12);
    g.lineStyle(8, this.powers.magic ? 0xffd166 : 0xffffff, 0.85).beginPath();
    g.arc(0, 0, r, -Math.PI / 2, Math.PI / 3, false).strokePath();
    g.setScale(dir, 1);
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
  }

  /** Magic sword: a wave right away, then every few seconds, flowering every baddie on screen. */
  private updateMagic(dt: number): void {
    const magic = this.powers.magic;
    if (magic && !this.wasMagic) this.waveIn = 0;
    this.wasMagic = magic;
    if (!magic) return;
    this.waveIn -= dt;
    if (this.waveIn > 0) return;
    this.waveIn = POWERS.magicWaveEvery;
    const view = this.scene.cameras.main.worldView;
    const hit = this.baddies.filter((b) => b.grumpy && view.contains(b.x, b.centreY));
    if (hit.length === 0) return;
    this.sfx.magic();
    this.hero.picture.swipe();
    const ring = this.scene.add.circle(this.hero.x, this.hero.y, 40).setStrokeStyle(10, 0xffd166, 0.8).setDepth(12);
    this.scene.tweens.add({ targets: ring, scale: 16, alpha: 0, duration: 700, ease: 'Sine.Out', onComplete: () => ring.destroy() });
    hit.forEach((b, i) => this.scene.time.delayedCall(150 + i * 80, () => b.defeat('magic', this.hero.x)));
  }
}
