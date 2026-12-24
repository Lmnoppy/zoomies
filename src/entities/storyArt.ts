import Phaser from 'phaser';

/**
 * Character pictures taken straight from the storyboard canvas (docs/STYLE_GUIDE.md, rule A4):
 * each is a 200 × 200 SVG in public/art, exported from the storyboard's Sprite frame (our own art, A1).
 * Feet sit at about y = 190 of 200. Some are drawn facing left; `facesLeft` lets callers flip them.
 */
export const STORY_ART = {
  wisp: { facesLeft: false },
  morag: { facesLeft: false },
  dougie: { facesLeft: true },
  dragon: { facesLeft: true },
  'dragon-well': { facesLeft: true },
  wolf: { facesLeft: true },
  skeleton: { facesLeft: false },
  zombie: { facesLeft: true },
  orc: { facesLeft: false },
  puppy: { facesLeft: true },
  flower: { facesLeft: false },
  grabber: { facesLeft: true },
  zog: { facesLeft: true },
  clover: { facesLeft: true },
  yeti: { facesLeft: true },
  'yeti-dizzy': { facesLeft: true },
  /** The storyteller (card 034). */
  wizard: { facesLeft: false },
} as const;
export type StoryArtKey = keyof typeof STORY_ART;

/** Rendered at 2× the largest size we show, so they stay crisp. */
const RENDER = 320;

export function loadStoryArt(scene: Phaser.Scene): void {
  for (const key of Object.keys(STORY_ART)) {
    scene.load.svg(`art-${key}`, `${import.meta.env.BASE_URL}art/${key}.svg`, { width: RENDER, height: RENDER });
  }
}

/**
 * A storyboard picture `box` px square with its feet at (x, y), turned to face right
 * (so `scaleX = -1` on a parent faces it left, like the rest of our art).
 */
export function storyImage(scene: Phaser.Scene, key: StoryArtKey, x: number, y: number, box: number): Phaser.GameObjects.Image {
  const img = scene.add.image(x, y, `art-${key}`).setOrigin(0.5, 0.95).setScale(box / RENDER);
  img.setFlipX(STORY_ART[key].facesLeft);
  return img;
}
