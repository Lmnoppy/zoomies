import Phaser from 'phaser';
import type { StoryPicture } from '../config/stories';
import { VIEW, type HeroId } from '../config/tuning';
import { ART_BOX, drawPot, HEAD } from '../entities/Baddie';
import { drawItem, FRIEND_ART } from '../entities/Friends';
import { HeroPicture } from '../entities/HeroPicture';
import { Rocket } from '../entities/Rocket';
import { storyImage } from '../entities/storyArt';
import { Unicorn } from '../entities/Unicorn';
import { drawCaptainHat } from '../systems/BossRunner';
import { drawPowerUp } from '../systems/PowerUpRunner';
import { YETI_FRIENDS } from '../systems/YetiRunner';

/** The middle of the picture, top right of the story card. */
const cx = VIEW.width / 2 + 120;
const cy = 290;

interface Page {
  scene: Phaser.Scene;
  /** Put something on the page (it goes when the page turns). */
  add: (o: Phaser.GameObjects.GameObject) => void;
  hero: HeroId;
}

type Painters = { [K in StoryPicture['kind']]: (page: Page, pic: Extract<StoryPicture, { kind: K }>) => void };

/** One painter per kind of story picture. Java analogy: an EnumMap of strategies instead of a long if/else. */
const PAINT: Painters = {
  items({ scene, add }, pic) {
    const gap = 110;
    for (let i = 0; i < pic.count; i++) {
      const item = drawItem(scene, pic.item, cx - ((pic.count - 1) * gap) / 2 + i * gap, cy, true, 2, i);
      add(item);
      scene.tweens.add({ targets: item, y: cy - 10, duration: 900, delay: i * 150, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
  },
  diamonds({ scene, add }) {
    for (let i = 0; i < 5; i++) {
      const d = scene.add.image(cx - 220 + i * 110, cy + (i % 2) * 24, 'diamond').setScale(2.4);
      add(d);
      scene.tweens.add({ targets: d, y: d.y - 12, duration: 1000, delay: i * 120, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
  },
  grabber({ scene, add }) {
    add(storyImage(scene, 'grabber', cx - 40, cy + 110, 220));
    [-1, 0, 1].forEach((k) => add(scene.add.image(cx + 120 + k * 50, cy - 40 - Math.abs(k) * -14, 'diamond').setScale(1.6)));
  },
  boss({ scene, add }) {
    add(storyImage(scene, 'grabber', cx, cy + 130, 260));
    const hat = scene.add.graphics();
    drawCaptainHat(hat);
    hat.setPosition(cx + 8, cy + 130 - 260 * 0.76).setScale(1.5);
    add(hat);
  },
  pots({ scene, add }) {
    // A wolf, a skeleton and a zombie, each with a cooking pot on its head (card 028).
    (['skeleton', 'wolf', 'zombie'] as const).forEach((id, i) => {
      const x = cx - 190 + i * 190;
      const s = 190 / ART_BOX[id];
      const art = storyImage(scene, id, 0, 0, ART_BOX[id]);
      const pot = scene.add.graphics({ x: HEAD[id].x, y: HEAD[id].y }).setScale(HEAD[id].scale).setAngle(-6);
      drawPot(pot);
      const one = scene.add.container(x, cy + 100, [art, pot]).setScale(s);
      add(one);
      scene.tweens.add({ targets: one, angle: { from: -4, to: 4 }, duration: 700, delay: i * 150, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
  },
  power({ scene, add }, pic) {
    const icon = drawPowerUp(scene, cx, cy, pic.power).setScale(3);
    add(icon);
    scene.tweens.add({ targets: icon, y: cy - 14, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  },
  rocket({ scene, add, hero }) {
    // The hero in their rocket, gliding gently up and down (card 024).
    const pic2 = new HeroPicture(scene, 0, 0, hero);
    const ride = new Rocket(scene, pic2, hero).setPosition(cx, cy).setScale(2.4);
    scene.add.existing(ride);
    add(ride);
    scene.tweens.add({ targets: ride, y: cy - 18, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  },
  unicorn({ scene, add, hero }) {
    // The hero on Thistle, galloping on the spot (card 025).
    const rider = new HeroPicture(scene, 0, 0, hero);
    const thistle = new Unicorn(scene, rider).setPosition(cx, cy + 80).setScale(2.4);
    thistle.setPose('run');
    scene.add.existing(thistle);
    add(thistle);
    const gallop = (_t: number, ms: number) => thistle.active && thistle.update(ms / 1000);
    scene.events.on(Phaser.Scenes.Events.UPDATE, gallop);
    thistle.once(Phaser.GameObjects.Events.DESTROY, () => scene.events.off(Phaser.Scenes.Events.UPDATE, gallop));
  },
  friends({ scene, add }) {
    // Everyone from the earlier levels in a row (card 027).
    YETI_FRIENDS.forEach((id, i) => {
      const f = storyImage(scene, FRIEND_ART[id], cx - 220 + i * 118, cy + 30, 130);
      add(f);
      scene.tweens.add({ targets: f, y: cy + 18, duration: 800, delay: i * 130, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
  },
  yeti({ scene, add }) {
    const y = storyImage(scene, 'yeti', cx + 60, cy + 150, 320).setFlipX(false);
    add(y);
    scene.tweens.add({ targets: y, angle: -6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  },
  kick({ scene, add, hero }) {
    // The hero mid ninja kick, headband on.
    const kicker = new HeroPicture(scene, cx - 70, cy + 110, hero).setHat('ninja').setScale(2.6);
    kicker.setKick(true);
    scene.add.existing(kicker);
    add(kicker);
    add(scene.add.star(cx + 90, cy + 40, 8, 22, 46, 0xffd34d).setStrokeStyle(4, 0xffffff));
    scene.tweens.add({ targets: kicker, y: cy + 92, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  },
  heroes({ scene, add }) {
    for (let i = 0; i < 3; i++) {
      const s = scene.add.star(cx - 160 + i * 160, cy, 5, 16, 36, 0xffd34d).setStrokeStyle(3, 0xffffff);
      add(s);
      scene.tweens.add({ targets: s, angle: 20, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: i * 200 });
    }
  },
  none() {},
};

/** The little picture for a page: what was lost, the Grabbers, the Captain, a bubble. */
export function drawStoryPicture(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, pic: StoryPicture, hero: HeroId): void {
  const paint = PAINT[pic.kind] as (page: Page, pic: StoryPicture) => void;
  paint({ scene, hero, add: (o) => layer.add(o) }, pic);
}
