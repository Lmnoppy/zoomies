import Phaser from 'phaser';
import type { KeyPicture } from '../config/lessons';
import { LESSONS } from '../config/tuning';
import { FONT } from '../systems/Backdrop';

const INK = 0x1d3557;
const KEY_FACE = 0xffffff;
const KEY_SIDE = 0xc9d6e8;

/**
 * The key lesson card (card 026), fixed at the top of the screen: a big picture of one keyboard key
 * that presses itself down slowly, so a toddler sees which key to press, and the words underneath
 * for a grown-up. When the lesson is done a green tick pops on and the card floats away.
 * Java analogy: a small custom view (a JPanel that paints itself) with show/done methods.
 */
export class KeyCard extends Phaser.GameObjects.Container {
  private keys: Phaser.GameObjects.Container;
  private words: Phaser.GameObjects.Text;
  private tick: Phaser.GameObjects.Container;
  private press = 0;
  private presses = 1;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    const panel = scene.add.graphics();
    panel.fillStyle(INK, 0.3).fillRoundedRect(-250, -92, 500, 200, 28);
    panel.fillStyle(0xfffdf5, 0.97).fillRoundedRect(-250, -100, 500, 200, 28);
    panel.lineStyle(5, 0xffd34d, 1).strokeRoundedRect(-250, -100, 500, 200, 28);
    this.keys = scene.add.container(0, -22);
    this.words = scene.add
      .text(0, 66, '', { fontFamily: FONT, fontSize: '26px', color: '#1d3557', align: 'center', wordWrap: { width: 460 } })
      .setOrigin(0.5);
    const ring = scene.add.circle(0, 0, 34, 0x3fbf5f).setStrokeStyle(5, 0xffffff);
    const mark = scene.add.graphics().lineStyle(9, 0xffffff, 1);
    mark.strokePoints([new Phaser.Math.Vector2(-15, 1), new Phaser.Math.Vector2(-4, 13), new Phaser.Math.Vector2(16, -11)]);
    this.tick = scene.add.container(150, -40, [ring, mark]).setVisible(false);
    this.add([panel, this.keys, this.words, this.tick]);
    this.setScrollFactor(0).setDepth(110).setVisible(false);
    scene.add.existing(this);
  }

  /** Show a new key with its words. */
  show(key: KeyPicture, text: string): void {
    const scene = this.scene;
    scene.tweens.killTweensOf(this);
    this.keys.removeAll(true);
    this.drawKeys(key);
    this.words.setText(text);
    this.tick.setVisible(false);
    this.press = 0;
    this.setVisible(true).setAlpha(0).setScale(0.7);
    scene.tweens.add({ targets: this, alpha: 1, scale: 1, duration: 350, ease: 'Back.Out' });
  }

  /** Said again after a while: a gentle bounce to catch the eye. */
  nudge(): void {
    this.scene.tweens.add({ targets: this, scale: 1.08, duration: 250, yoyo: true, ease: 'Sine.InOut' });
  }

  /** Done: green tick, then float up and fade. */
  done(): void {
    const scene = this.scene;
    this.tick.setVisible(true).setScale(0.3);
    scene.tweens.add({ targets: this.tick, scale: 1, duration: 300, ease: 'Back.Out' });
    scene.tweens.add({ targets: this, alpha: 0, y: this.y - 30, delay: (LESSONS.cheerFor - 0.4) * 1000, duration: 350, onComplete: () => this.setVisible(false).setY(this.y + 30) });
  }

  /** Slow pretend key press: the key face dips down and back once a second (G7). */
  update(dt: number): void {
    if (!this.visible || this.tick.visible) return;
    this.press = (this.press + dt / LESSONS.pressTime) % 1;
    // Down for a short moment in each cycle (twice for "press space again").
    const t = this.press * this.presses;
    const inPress = t % 1 > 0.55 && t % 1 < 0.8;
    for (const face of this.keys.list as Phaser.GameObjects.Container[]) {
      const top = face.getData('top') as Phaser.GameObjects.Container | undefined;
      top?.setY(inPress ? 6 : 0);
    }
  }

  private drawKeys(key: KeyPicture): void {
    this.presses = key === 'space-twice' ? 2 : 1;
    switch (key) {
      case 'right':
        return this.addKey(0, 96, 'arrow-right');
      case 'left':
        return this.addKey(0, 96, 'arrow-left');
      case 'space':
        return this.addKey(0, 300, 'space');
      case 'shift':
        return this.addKey(0, 180, 'shift');
      case 'space-twice':
        return this.addKey(0, 300, 'space-star');
    }
  }

  /** One keyboard key: a light side underneath and a white face on top that moves when pressed. */
  private addKey(x: number, w: number, label: 'arrow-right' | 'arrow-left' | 'space' | 'shift' | 'space-star'): void {
    const scene = this.scene;
    const h = 84;
    const side = scene.add.graphics().fillStyle(KEY_SIDE, 1).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 16).lineStyle(4, INK, 1).strokeRoundedRect(-w / 2, -h / 2 + 8, w, h, 16);
    const face = scene.add.graphics().fillStyle(KEY_FACE, 1).fillRoundedRect(-w / 2, -h / 2, w, h - 4, 16).lineStyle(4, INK, 1).strokeRoundedRect(-w / 2, -h / 2, w, h - 4, 16);
    const top = scene.add.container(0, 0, [face]);
    const g = scene.add.graphics();
    top.add(g);
    if (label === 'arrow-right' || label === 'arrow-left') {
      const d = label === 'arrow-right' ? 1 : -1;
      g.fillStyle(0x2f6fde, 1).fillTriangle(d * 26, -2, -d * 6, -26, -d * 6, 22);
      g.fillRect(d > 0 ? -26 : 6, -10, 20, 16);
    } else if (label === 'shift') {
      // The Mac's shift arrow, the word, and a lightning zigzag: zoom!
      g.lineStyle(5, INK, 1).strokePoints([
        new Phaser.Math.Vector2(-74, 2), new Phaser.Math.Vector2(-58, -20), new Phaser.Math.Vector2(-42, 2),
        new Phaser.Math.Vector2(-50, 2), new Phaser.Math.Vector2(-50, 16), new Phaser.Math.Vector2(-66, 16), new Phaser.Math.Vector2(-66, 2),
      ], true);
      g.lineStyle(7, 0x2f6fde, 1).strokePoints([new Phaser.Math.Vector2(50, -22), new Phaser.Math.Vector2(70, -4), new Phaser.Math.Vector2(58, 0), new Phaser.Math.Vector2(76, 18)]);
      top.add(scene.add.text(4, -2, 'shift', { fontFamily: FONT, fontSize: '24px', color: '#1d3557' }).setOrigin(0.5));
    } else {
      // The long space bar, with an up arrow for jumping (or a star for the spin).
      g.lineStyle(7, 0xe0559b, 1);
      g.strokePoints([new Phaser.Math.Vector2(-16, 0), new Phaser.Math.Vector2(0, -18), new Phaser.Math.Vector2(16, 0)]);
      g.lineBetween(0, -18, 0, 18);
      if (label === 'space-star') {
        top.add(scene.add.text(56, -2, '★ ×2', { fontFamily: FONT, fontSize: '30px', color: '#e0559b' }).setOrigin(0, 0.5));
      }
      top.add(scene.add.text(-110, 0, 'space', { fontFamily: FONT, fontSize: '20px', color: '#1d3557' }).setOrigin(0, 0.5));
    }
    const key = scene.add.container(x, 0, [side, top]).setData('top', top);
    this.keys.add(key);
  }
}
