import type * as Phaser from "phaser";
import { DEFAULT_MAP } from "@jeumaza/shared";
import { mapTexture } from "./maps.ts";
import { WORLD_VIEW, onScreen } from "./screen.ts";

/** Bas des tribunes : le décor grandit autour de cette ligne et reste calé sur le court. */
const STANDS_Y = 270;

export function preloadStadium(scene: Phaser.Scene): void {
  for (const key of ["stade", "court", "filet", "poteau", "score"]) {
    scene.load.image(key, `sprites/${key}.webp`);
  }
}

/** Cadre la scène sur la zone de jeu et couvre tout l'écran avec le décor. */
export function addStadium(scene: Phaser.Scene, map: string = DEFAULT_MAP): Phaser.GameObjects.Image {
  const { width, height } = WORLD_VIEW;
  const image = scene.add.image(width / 2, STANDS_Y, mapTexture(scene, map, "decor"))
    .setOrigin(0.5, STANDS_Y / height);
  onScreen(scene, ({ left, right, top, bottom }) => {
    scene.cameras.main.setScroll(left, top);
    image.setScale(Math.max(
      (right - left) / width,
      (STANDS_Y - top) / STANDS_Y,
      (bottom - STANDS_Y) / (height - STANDS_Y),
    ));
  });
  return image;
}
