import Phaser from 'phaser';

const INK = 0x1d3557;

/** A greybox lantern drawing. `lit` lanterns glow warm yellow; unlit ones are pale blue-grey. */
export function drawLantern(scene: Phaser.Scene, x: number, y: number, lit: boolean, scale = 1): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  const handle = scene.add.graphics();
  handle.lineStyle(3, INK, 1).beginPath();
  handle.arc(0, -22, 9, Math.PI, 0, false);
  handle.strokePath();
  c.add([
    handle,
    scene.add.rectangle(0, -18, 26, 6, INK),
    scene.add.rectangle(0, 2, 26, 34, INK),
    scene.add.rectangle(0, 2, 18, 26, lit ? 0xffd166 : 0xb8c0d9).setName('glass'),
    scene.add.rectangle(0, 21, 22, 5, INK),
  ]);
  c.setScale(scale);
  return c;
}

/** Light up (or dim) an existing lantern drawing. */
export function setLanternLit(lantern: Phaser.GameObjects.Container, lit: boolean): void {
  const glass = lantern.getByName('glass') as Phaser.GameObjects.Rectangle | null;
  glass?.setFillStyle(lit ? 0xffd166 : 0xb8c0d9);
}
