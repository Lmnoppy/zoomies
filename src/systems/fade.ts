import Phaser from 'phaser';

/** Scenes fade through this pale sky blue, never black (G7). */
const SKY = [205, 239, 253] as const;

export function fadeIn(scene: Phaser.Scene, ms: number): void {
  scene.cameras.main.fadeIn(ms, ...SKY);
}

/** Fade the scene away, then run `then` (usually: start the next scene). */
export function fadeOut(scene: Phaser.Scene, ms: number, then: () => void): void {
  scene.cameras.main.fadeOut(ms, ...SKY);
  scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, then);
}
