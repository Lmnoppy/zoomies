import Phaser from 'phaser';
import { VIEW, WORLD } from './config/tuning';
import { BootScene } from './scenes/BootScene';
import { LevelScene } from './scenes/LevelScene';

// One Game owns the renderer, the loop and the scenes (like a Java app's main + an event loop).
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW.width,
  height: VIEW.height,
  backgroundColor: '#8ecae6',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: WORLD.gravity }, debug: false },
  },
  scene: [BootScene, LevelScene],
});

// Handy in the browser console while developing (e.g. game.scene.dump()). Not in the build.
if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;
