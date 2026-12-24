import Phaser from 'phaser';
import { rescueClip, RESCUERS, type Rescuer } from '../config/rescue';
import { RESCUE } from '../config/tuning';
import { makeFriend } from '../entities/Friends';
import type { Hero } from '../entities/Hero';
import type { Rect } from '../levels/parseLevel';
import { groundBelow } from './groundBelow';
import { pickRescuer } from './hitBack';
import type { Sfx } from './Sfx';
import { Voice } from './Voice';

/**
 * The zoom bar is empty (stage 3, card 033): the hero sits down, dizzy, stars going round their head, and a friend hops in
 * with a hug and a biscuit. The bar fills up bolt by bolt and off they go again from the same spot, with everything they've
 * collected. Nobody ever dies and nothing is lost (G1). The level scene keeps everything else still meanwhile.
 */
export class FriendRescue {
  private readonly stars: Phaser.GameObjects.Container;
  private turn = Phaser.Math.Between(0, RESCUERS.length - 1);

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Hero,
    private readonly floors: readonly Rect[],
    private readonly solids: readonly Rect[],
    private readonly sfx: Sfx,
    private readonly opts: {
      /** The friend whose level this is: they're waiting at home, so somebody else comes. */
      busy?: Rescuer;
      /** Out in space only Wisp can float over. */
      floating: boolean;
      /** How far above the hero's middle the dizzy stars go (higher when riding). */
      starsAbove: number;
    },
  ) {
    this.stars = scene.add.container(0, 0).setDepth(22).setVisible(false);
    for (let i = 0; i < 4; i++) this.stars.add(scene.add.star(0, 0, 5, 5, 12, 0xffd34d).setStrokeStyle(2, 0xffffff));
  }

  /** Dizzy stars on or off: they go round in a flat ring, slowly. Call every frame while the hero is resting. */
  dizzy(on: boolean): void {
    this.stars.setVisible(on);
    if (!on) return;
    this.stars.setPosition(this.hero.x, this.hero.y - this.opts.starsAbove);
    this.stars.each((s: Phaser.GameObjects.Star) => {
      const a = this.scene.time.now / 420 + (this.stars.getIndex(s) / 4) * Math.PI * 2;
      s.setPosition(Math.cos(a) * 34, Math.sin(a) * 9);
    });
  }

  /** `fillOne` puts one bolt back and says when the bar is full; `done` gives the hero back to the player. */
  begin(fillOne: () => boolean, done: () => void): void {
    const s = this.scene;
    const h = this.hero;
    const feet = h.body.bottom; // just landed: the picture only catches up with the body after this frame
    const facing = h.picture.facing;
    // Stand where there's floor: in front of the hero if possible, else behind. No room? Then it's Wisp, who floats.
    const side = ([facing, -facing] as const).find((d) => this.roomAt(h.x + d * RESCUE.beside, feet));
    const float = this.opts.floating || side === undefined;
    const who = float && this.opts.busy !== 'wisp' ? 'wisp' : pickRescuer(RESCUERS, this.turn++, this.opts.busy);
    const dir = side ?? facing;
    const x = h.x + dir * RESCUE.beside;

    s.time.delayedCall(RESCUE.dizzyTime * 1000, () => {
      this.sfx.woo();
      const friend = makeFriend(s, who, x, feet).setDepth(21);
      friend.getWell?.();
      const size = who === 'wisp' ? 1.1 : 0.8;
      // Wisp is drawn looking right, everyone else left: turn them to the hero.
      friend.setScale((who === 'wisp' ? -dir : dir) * size, size);
      const y = friend.y;
      const from = { x: x + dir * 620, y: y - 60 };
      friend.setPosition(from.x, from.y);
      s.tweens.addCounter({
        from: 0, to: 1, duration: RESCUE.hopTime * 1000, ease: 'Sine.Out',
        onUpdate: (tw) => {
          const t = tw.getValue() ?? 0;
          friend.setPosition(from.x + (x - from.x) * t, from.y + (y - from.y) * t - Math.abs(Math.sin(t * Math.PI * 2)) * 70);
        },
        onComplete: () => {
          friend.setPosition(x, y);
          this.hug(who, friend, x, dir, fillOne, done);
        },
      });
    });
  }

  private hug(who: Rescuer, friend: Phaser.GameObjects.Container & { cheer(): void }, x: number, dir: number, fillOne: () => boolean, done: () => void): void {
    const s = this.scene;
    const h = this.hero;
    if (Voice.on) Voice.say(s, rescueClip(who), who);
    s.tweens.add({ targets: friend, x: x - dir * 34, duration: 240, yoyo: true, hold: 260, ease: 'Sine.InOut' });
    this.heart(h.x + dir * 40, h.y - 70);
    const snack = drawBiscuit(s).setPosition(x - dir * 30, h.y - 10).setDepth(23);
    s.tweens.add({ targets: snack, x: h.x + dir * 12, y: h.y - 14, duration: RESCUE.hugTime * 700, ease: 'Sine.InOut' });
    s.time.delayedCall(RESCUE.hugTime * 1000, () => {
      snack.destroy();
      let step = 0;
      const fill = () => {
        const full = fillOne();
        this.sfx.ding(step++);
        if (!full) return void s.time.delayedCall(RESCUE.perBolt * 1000, fill);
        this.dizzy(false);
        this.sfx.jingle();
        friend.cheer();
        done();
        // Bye bye! A big happy hop off the screen.
        s.tweens.add({ targets: friend, x: friend.x + dir * 260, y: friend.y - 520, alpha: 0, delay: 900, duration: 700, ease: 'Quad.In', onComplete: () => friend.destroy() });
      };
      fill();
    });
  }

  /** Level floor to stand on at x, and no block in the way. */
  private roomAt(x: number, feet: number): boolean {
    const floor = groundBelow(x, feet - 2, 20, this.floors);
    if (floor === undefined || Math.abs(floor - feet) > 6) return false;
    return !this.solids.some((r) => x + 30 > r.x && x - 30 < r.x + r.w && feet - 8 > r.y && feet - 100 < r.y + r.h);
  }

  private heart(x: number, y: number): void {
    const g = this.scene.add.graphics({ x, y }).setDepth(23);
    g.fillStyle(0xff70a6, 1).fillCircle(-11, -5, 13).fillCircle(11, -5, 13).fillTriangle(-23, 1, 23, 1, 0, 26);
    this.scene.tweens.add({ targets: g, y: y - 60, alpha: 0, duration: 1500, ease: 'Sine.In', onComplete: () => g.destroy() });
  }
}

/** A piece of shortbread: a golden finger with wee fork holes. */
export function drawBiscuit(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0xf0c987, 1).fillRoundedRect(-20, -11, 40, 22, 5).lineStyle(3, 0x8a6a3a, 1).strokeRoundedRect(-20, -11, 40, 22, 5);
  g.fillStyle(0xb08948, 1);
  for (const x of [-11, 0, 11]) g.fillCircle(x, -4, 2).fillCircle(x, 4, 2);
  return g;
}
