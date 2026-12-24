import Phaser from 'phaser';
import { VIEW, WORLD } from './config/tuning';
import { BootScene } from './scenes/BootScene';
import { CelebrateScene } from './scenes/CelebrateScene';
import { StoryScene } from './scenes/StoryScene';
import { TaleScene } from './scenes/TaleScene';
import { LevelScene } from './scenes/LevelScene';
import { PickScene } from './scenes/PickScene';
import { TitleScene } from './scenes/TitleScene';
import { SettingsScene } from './scenes/SettingsScene';
import { PlayersScene } from './scenes/PlayersScene';
import { NewPlayerScene } from './scenes/NewPlayerScene';
import { ScoresScene } from './scenes/ScoresScene';
import { MapScene } from './scenes/MapScene';
import { DressUpScene } from './scenes/DressUpScene';

// Dev-only: `?timerloop` drives the loop with timers instead of screen refreshes, so automated
// checks can run the game in a hidden browser tab.
const timerLoop = import.meta.env.DEV && new URLSearchParams(location.search).has('timerloop');

// One Game owns the renderer, the loop and the scenes (like a Java app's main + an event loop).
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW.width,
  height: VIEW.height,
  backgroundColor: '#8ecae6',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  // Snap drawing to whole pixels so edges stay sharp while the camera scrolls.
  roundPixels: true,
  // A frame longer than 1/30 s (a hiccup) is replaced by the recent average, so a big jump in
  // time can't push the hero through a floor now that physics follows the real frame time.
  fps: { min: 30, forceSetTimeOut: timerLoop, target: 60 },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: WORLD.gravity },
      debug: false,
      // Step physics once per screen refresh instead of at a fixed 60 Hz. MacBook screens run at
      // 120 Hz, so a fixed 60 Hz step moved the hero only every other frame: a judder that looks
      // blurry and is tiring to watch. Movement still uses delta time, so speed is unchanged.
      fixedStep: false,
    },
  },
  scene: [BootScene, TitleScene, SettingsScene, PlayersScene, NewPlayerScene, ScoresScene, PickScene, MapScene, DressUpScene, LevelScene, StoryScene, TaleScene, CelebrateScene],
});

// Handy in the browser console while developing (e.g. game.scene.dump()). Not in the build.
if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;
