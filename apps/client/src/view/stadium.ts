import type * as Phaser from "phaser";

export function preloadStadium(scene: Phaser.Scene): void {
  for (const key of ["stade", "court", "filet", "poteau", "score"]) {
    scene.load.image(key, `sprites/${key}.webp`);
  }
}

export function addStadium(scene: Phaser.Scene): void {
  scene.add.image(0, 0, "stade").setOrigin(0);
}
