import Phaser from 'phaser';
import { DIAMONDS } from '../config/tuning';
import { LEVELS } from '../levels';
import { parseDevStart } from '../systems/devStart';
import { loadStoryArt } from '../entities/storyArt';
import { Voice } from '../systems/Voice';

/** Outline of a diamond gem in a d × d box. */
const V = (x: number, y: number) => new Phaser.Math.Vector2(x, y);

function gem(d: number) {
  return [
    V(d * 0.3, d * 0.1),
    V(d * 0.7, d * 0.1),
    V(d * 0.95, d * 0.35),
    V(d * 0.5, d * 0.95),
    V(d * 0.05, d * 0.35),
  ];
}

/**
 * First scene. Greybox phase (E6): no image files yet, so we just draw a couple of shapes into
 * textures and move on. Real art will be queued in a Preload scene later.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  preload(): void {
    loadStoryArt(this);
    Voice.warmUp();
  }

  create(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    // Soft round puff used for the dash trail sparkles.
    g.fillStyle(0xffffff, 1).fillCircle(8, 8, 8);
    g.generateTexture('puff', 16, 16);

    // Diamond: a faceted gem shape with a light top half.
    const d = DIAMONDS.size;
    g.clear();
    g.fillStyle(0x4cc9f0, 1).fillPoints(gem(d), true);
    g.fillStyle(0xbdf4ff, 1).fillPoints([V(d * 0.2, d * 0.3), V(d * 0.3, d * 0.1), V(d * 0.7, d * 0.1), V(d * 0.8, d * 0.3)], true);
    g.lineStyle(2, 0x1d3557, 1).strokePoints(gem(d), true);
    g.generateTexture('diamond', d, d);

    // Confetti: a small rectangle (tinted per piece).
    g.clear();
    g.fillStyle(0xffffff, 1).fillRect(0, 0, 10, 6);
    g.generateTexture('confetti', 10, 6);
    g.destroy();

    // Capture these keys for the whole game, so the browser never scrolls, moves focus or
    // opens anything when they're hammered (G8).
    this.input.keyboard!.addCapture('SPACE,TAB,UP,DOWN,LEFT,RIGHT,ENTER,ESC');

    // Grown-up testing shortcut (dev server only): ?level=2&hero=islay skips the title and pick screens.
    const dev = import.meta.env.DEV ? parseDevStart(window.location.search, LEVELS.length) : undefined;
    if (dev) {
      this.registry.set('devLevel', dev.level);
      this.registry.set('lastHero', dev.hero);
      this.scene.start('level', dev);
    }
    else this.scene.start('title');
  }
}
