import Phaser from 'phaser';
import { VIEW, type HeroId } from '../config/tuning';
import { FONT } from '../systems/Backdrop';
import { currentPlayer } from '../systems/Players';
import { HeroPicture } from './HeroPicture';

/** The corner display in a level: who is playing, the diamonds so far, and the clock. */
export class LevelHud {
  private readonly face: HeroPicture;
  private readonly gem: Phaser.GameObjects.Image;
  private readonly count: Phaser.GameObjects.Text;
  private readonly clock: Phaser.GameObjects.Text;

  constructor(
    private readonly scene: Phaser.Scene,
    heroId: HeroId,
    private readonly totalGems: number,
  ) {
    // Icons first (G5): a big face badge showing who is playing, and a diamond with the count.
    scene.add.circle(48, 48, 34, 0xffffff, 0.9).setStrokeStyle(5, 0x1d3557).setScrollFactor(0).setDepth(100);
    this.face = new HeroPicture(scene, 48, 74, heroId).setHat(currentPlayer()?.hat).setScale(0.7).setScrollFactor(0).setDepth(101);
    scene.add.existing(this.face);
    this.gem = scene.add.image(112, 48, 'diamond').setScale(1.6).setScrollFactor(0).setDepth(100);
    this.count = scene.add
      .text(140, 48, this.label(0), { fontFamily: FONT, fontSize: '40px', color: '#ffffff', stroke: '#1d3557', strokeThickness: 8 })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(100);
    // A clock in the top middle, counting up (Sonic-style: quicker = more bonus points, never a countdown).
    scene.add.graphics().setScrollFactor(0).setDepth(99)
      .fillStyle(0x0a0828, 0.72).fillRoundedRect(VIEW.width / 2 - 95, 8, 190, 64, 32)
      .lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(VIEW.width / 2 - 95, 8, 190, 64, 32);
    const dial = scene.add.graphics().setScrollFactor(0).setDepth(100);
    dial.fillStyle(0xffffff, 1).fillCircle(VIEW.width / 2 - 58, 40, 18);
    dial.lineStyle(3, 0x0a0828, 1).lineBetween(VIEW.width / 2 - 58, 40, VIEW.width / 2 - 58, 28).lineBetween(VIEW.width / 2 - 58, 40, VIEW.width / 2 - 49, 44);
    this.clock = scene.add
      .text(VIEW.width / 2 - 30, 40, '0:00', { fontFamily: FONT, fontSize: '34px', color: '#ffffff', stroke: '#1d3557', strokeThickness: 6 })
      .setOrigin(0, 0.5).setScrollFactor(0).setDepth(100);

    // The storyboard's HUD pill: dark, see-through, thin light border, so it reads on any sky.
    const pillW = 140 + this.count.width + 30;
    scene.add.graphics().setScrollFactor(0).setDepth(99)
      .fillStyle(0x0a0828, 0.72).fillRoundedRect(8, 8, pillW, 80, 40)
      .lineStyle(3, 0xffffff, 0.35).strokeRoundedRect(8, 8, pillW, 80, 40);
  }

  setHero(id: HeroId): void {
    this.face.setHero(id);
  }

  setClock(text: string): void {
    if (this.clock.text !== text) this.clock.setText(text);
  }

  setCount(n: number): void {
    this.count.setText(this.label(n));
  }

  /** A diamond was just grabbed: the picture gives a little bounce. */
  bumpGem(): void {
    this.scene.tweens.killTweensOf(this.gem);
    this.gem.setScale(1.3);
    this.scene.tweens.add({ targets: this.gem, scale: 1, duration: 200, ease: 'Back.Out' });
  }

  /** "12 / 144": diamonds grabbed out of all the diamonds in this level. */
  private label(n: number): string {
    return `${n} / ${this.totalGems}`;
  }
}
