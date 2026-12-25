import type * as Phaser from "phaser";
import { WORLD_VIEW, onScreen } from "./screen.ts";

/** Bas des tribunes : le décor grandit autour de cette ligne et reste calé sur le court. */
const STANDS_Y = 270;

export function preloadStadium(scene: Phaser.Scene): void {
  for (const key of ["stade", "court", "filet", "poteau", "score"]) {
    scene.load.image(key, `sprites/${key}.webp`);
  }
}

/** Cadre la scène sur la zone de jeu et couvre tout l'écran avec le décor. */
export function addStadium(scene: Phaser.Scene): void {
  const { width, height } = WORLD_VIEW;
  const image = scene.add.image(width / 2, STANDS_Y, "stade").setOrigin(0.5, STANDS_Y / height);
  onScreen(scene, ({ left, right, top, bottom }) => {
    scene.cameras.main.setScroll(left, top);
    image.setScale(Math.max(
      (right - left) / width,
      (STANDS_Y - top) / STANDS_Y,
      (bottom - STANDS_Y) / (height - STANDS_Y),
    ));
  });
}
