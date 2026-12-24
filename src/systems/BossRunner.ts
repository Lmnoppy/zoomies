import Phaser from 'phaser';
import { BADDIES, BOSS, HERO, HITBACK, type StageRules } from '../config/tuning';
import { drawAlert } from '../entities/Baddie';
import { starPoints } from '../entities/shapes';
import { storyImage } from '../entities/storyArt';
import type { Hero } from '../entities/Hero';
import type { PatrolSpawn } from '../levels/parseLevel';
import { BossFight } from './boss';
import { inSwipe, overlaps, resolveTouch } from './encounter';
import { HitBack, inRange } from './hitBack';
import type { Actor } from './CutScene';
import type { Sfx } from './Sfx';
import type { Throws } from './Throws';

export interface BossHost {
  /** Scatter `n` grab-again diamonds from (x, y). */
  spill(x: number, y: number, n: number): void;
  isDashing(): boolean;
  /** How far the hero's sword reaches (0 = no sword). */
  reach(): number;
  facing(): 1 | -1;
  /** Stage 3 (card 033): he bumped the hero from x. */
  bump(x: number): void;
  /** Stage 3: what he throws his banana skins with. */
  throws?: Throws;
}

/**
 * Captain Grumbleguts (GAME_DESIGN baddies; card 019): the Grabbers' boss, a big grumpy Grabber in a
 * captain's hat, pacing in front of his sack of nicked diamonds. Bop him (jump on him, dash into him,
 * or swipe with a sword) and diamonds fly out of the sack while he spins, dizzy. Three bops (five in stage 2) and he
 * slips on a banana, the sack bursts, and he waddles off giggling. In stages 1 and 2 he never hurts the hero, never
 * knocks them back and never takes their diamonds (G1, G3): walking into him does nothing at all. In stage 3 (card 033)
 * he takes six bops, lobs banana skins and bumping into him costs some zoom.
 */
export class BossRunner {
  private readonly fight: BossFight;
  private readonly body: Phaser.GameObjects.Container;
  private readonly art: Phaser.GameObjects.Container;
  private readonly hat: Phaser.GameObjects.Graphics;
  private readonly stars: Phaser.GameObjects.Container;
  private readonly sack: Phaser.GameObjects.Container;
  private dir: 1 | -1 = -1;
  private phase = 0;
  private gone = false;
  private readonly plan?: HitBack;
  private readonly alert: Phaser.GameObjects.Container;
  /** Just bopped: no bump until the hero has stepped away (fair play). */
  private mustPart = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly spawn: PatrolSpawn,
    private readonly hero: Hero,
    private readonly sfx: Sfx,
    private readonly host: BossHost,
    private readonly stage: StageRules,
  ) {
    this.fight = new BossFight(stage.bossHits, BOSS.dizzyTime);
    // The sack of nicked diamonds sits at the far end of his patch.
    const sx = spawn.maxX + 30;
    const sackG = scene.add.graphics();
    sackG.fillStyle(0x8a6a3a, 1).fillEllipse(0, -45, 110, 90).fillTriangle(-18, -86, 18, -86, 0, -70);
    sackG.lineStyle(4, 0x5a4424, 1).strokeEllipse(0, -45, 110, 90).lineBetween(-20, -84, 20, -84);
    const peek = [-24, 0, 24].map((dx, i) => scene.add.image(dx, -92 - (i === 1 ? 8 : 0), 'diamond').setScale(0.8));
    this.sack = scene.add.container(sx, spawn.y, [sackG, ...peek]).setDepth(8);

    this.hat = scene.add.graphics();
    drawCaptainHat(this.hat);
    this.hat.setPosition(4, -BOSS.artBox * 0.8);
    this.art = scene.add.container(0, 0, [storyImage(scene, 'grabber', 0, 0, BOSS.artBox), this.hat]);
    if (stage.hitBack) this.plan = new HitBack(HITBACK.times.boss, HITBACK.firstWait);
    this.alert = drawAlert(scene, 0, -BOSS.artBox - 34);
    this.stars = scene.add.container(0, -BOSS.artBox - 10).setVisible(false);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      this.stars.add(scene.add.star(Math.cos(a) * 34, Math.sin(a) * 10, 5, 5, 12, 0xffd34d).setStrokeStyle(2, 0xffffff));
    }
    this.body = scene.add.container(spawn.x, spawn.y, [scene.add.ellipse(0, -2, BOSS.width + 20, 14, 0x000000, 0.15), this.art, this.stars, this.alert]).setDepth(9);
  }

  /** Him, for his cutscene (card 035); nobody once he's beaten. */
  get actor(): Actor | undefined {
    return this.gone ? undefined : { x: this.body.x, feet: this.body.y, height: BOSS.artBox, art: this.art };
  }

  /** Stand still and turn to the hero, ready to speak. */
  pose(): void {
    this.dir = this.hero.x >= this.body.x ? 1 : -1;
    this.art.setScale(this.dir, 1).setAngle(0).setY(0);
  }

  update(dt: number): void {
    if (this.gone) return;
    this.fight.update(dt);
    this.phase += dt;
    const dizzy = !this.fight.canBeHit;
    this.stars.setVisible(dizzy);
    const h = this.hero;
    const near = inRange(h.x - this.body.x, h.y - (this.body.y - BOSS.height / 2), HITBACK.range, HITBACK.height);
    const event = this.plan?.step(dt, near, dizzy);
    const winding = this.plan?.phase === 'windup';
    this.alert.setVisible(winding);
    if (event === 'windup') this.sfx.warn();
    if (event === 'strike') this.host.throws?.lobAtHero('banana', this.body.x, this.body.y - BOSS.height * 0.8);
    if (winding) {
      // Stop, turn to the hero and wiggle: here comes a banana skin.
      this.art.y = 0;
      this.dir = h.x >= this.body.x ? 1 : -1;
      this.art.scaleX = this.dir;
      this.art.angle = Math.sin(this.phase * 14) * 3;
    } else if (dizzy) {
      this.stars.angle += dt * 120;
      this.art.angle = Math.sin(this.phase * 6) * 8;
    } else {
      // Big grumpy stomps (no screen shake: motion comfort), a little quicker after each bop.
      this.art.angle = 0;
      this.art.y = -Math.abs(Math.sin(this.phase * 5)) * 5;
      const speed = BOSS.speed[Math.min(this.fight.hits, BOSS.speed.length - 1)] * this.stage.bossPace;
      this.body.x += this.dir * speed * dt;
      if (this.body.x <= this.spawn.minX) this.dir = 1;
      if (this.body.x >= this.spawn.maxX) this.dir = -1;
      this.body.x = Phaser.Math.Clamp(this.body.x, this.spawn.minX, this.spawn.maxX);
      this.art.scaleX = this.dir;
    }
    this.checkHero();
  }

  private checkHero(): void {
    if (!this.fight.canBeHit) return;
    const h = this.hero;
    const x = this.body.x;
    const y = this.body.y;
    const bb = { x, y: y - BOSS.height / 2, halfW: BOSS.width / 2, halfH: BOSS.height / 2 };
    const hb = { x: h.x, y: h.y, halfW: HERO.width / 2, halfH: HERO.height / 2, facing: this.host.facing() };
    const touching = overlaps(hb, bb);
    if (!touching) {
      this.mustPart = false;
      if (inSwipe(hb, bb, this.host.reach())) this.bopped('swipe');
      return;
    }
    const r = resolveTouch({
      dashing: this.host.isDashing(),
      heroBottom: h.y + HERO.height / 2,
      heroVy: h.body.velocity.y,
      baddieTop: y - BOSS.height,
      safe: !this.stage.hitBack || this.mustPart, // he only bumps the hero in stage 3
      bopSlack: BADDIES.bopSlack,
    });
    if (r === 'bop') {
      h.body.setVelocityY(BADDIES.bopBounce);
      this.bopped('bop');
    } else if (r === 'dash') this.bopped('dash');
    else if (this.host.reach() > 0) this.bopped('swipe'); // a sword close up is a swipe
    else if (r === 'hit') this.host.bump(x);
  }

  private bopped(how: 'bop' | 'dash' | 'swipe'): void {
    const result = this.fight.hit();
    if (result === 'ignored') return;
    this.mustPart = true;
    if (how === 'bop') this.sfx.bop();
    else if (how === 'swipe') this.sfx.swipe();
    const scene = this.scene;
    if (result === 'dizzy') {
      this.sfx.oops();
      this.host.spill(this.sack.x, this.sack.y - 100, BOSS.spillPerHit);
      scene.tweens.add({ targets: this.sack, scaleX: 1.15, scaleY: 0.85, duration: 120, yoyo: true });
      // His hat pops up and lands back on.
      scene.tweens.add({ targets: this.hat, y: this.hat.y - 50, angle: 30, duration: 250, yoyo: true, ease: 'Quad.Out' });
      return;
    }
    // Beaten: banana slip, sack bursts, and off he waddles giggling (never comes back).
    this.gone = true;
    this.stars.setVisible(false);
    this.alert.setVisible(false);
    this.sfx.oops();
    this.host.spill(this.sack.x, this.sack.y - 100, BOSS.spillAtEnd);
    scene.tweens.add({ targets: this.sack, scaleY: 0.2, alpha: 0, duration: 400, onComplete: () => this.sack.destroy() });
    const away = this.body.x >= this.hero.x ? 1 : -1;
    scene.tweens.add({ targets: this.hat, x: 60 * away, y: this.hat.y - 120, angle: 540, alpha: 0, duration: 900, ease: 'Quad.Out' });
    scene.tweens.add({
      targets: this.art,
      angle: 360 * away,
      y: -70,
      duration: 450,
      ease: 'Quad.Out',
      onComplete: () => {
        scene.tweens.add({ targets: this.art, y: 0, duration: 260, ease: 'Bounce.Out' });
        scene.time.delayedCall(600, () => {
          this.sfx.giggle();
          this.sfx.woo();
          this.art.angle = 0;
          this.art.scaleX = away;
          scene.tweens.add({ targets: this.body, x: this.body.x + away * 900, alpha: 0, duration: 2200, ease: 'Quad.In', onComplete: () => this.body.destroy() });
        });
      },
    });
    scene.events.emit('bossbeaten');
  }
}

/** A captain's tricorn hat: dark with a gold trim and a gold star badge (storyboard colours). */
export function drawCaptainHat(g: Phaser.GameObjects.Graphics): void {
  const pts = [
    new Phaser.Math.Vector2(-46, 6),
    new Phaser.Math.Vector2(-30, -22),
    new Phaser.Math.Vector2(0, -30),
    new Phaser.Math.Vector2(30, -22),
    new Phaser.Math.Vector2(46, 6),
    new Phaser.Math.Vector2(0, -4),
  ];
  g.fillStyle(0x0a0828, 1).fillPoints(pts, true);
  g.lineStyle(4, 0xffd34d, 1).strokePoints(pts, true);
  g.fillStyle(0xffd34d, 1).fillPoints(starPoints(0, -14, 9, 4), true);
}
