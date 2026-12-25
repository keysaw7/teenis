import type * as Phaser from "phaser";
import { GameAudio } from "../audio/GameAudio.ts";
import { COLORS, textStyle } from "../theme.ts";
import { onScreen } from "./screen.ts";

interface ButtonOptions {
  width?: number;
  height?: number;
  font?: number;
  badge?: string;
}

export function preloadButtons(scene: Phaser.Scene): void {
  for (const key of ["btn-play", "btn-friends", "btn-skins", "audio", "son", "muet"]) {
    scene.load.image(key, `sprites/${key}.webp`);
  }
}

export function addSoundButton(scene: Phaser.Scene): void {
  const audio = GameAudio.forScene(scene);
  const icon = () => audio.isEnabled ? "son" : "muet";
  const bg = scene.add.image(0, 74, "audio").setDisplaySize(106, 106).setDepth(510);
  const glyph = scene.add.image(0, 74, icon()).setDisplaySize(78, 54).setDepth(511);
  onScreen(scene, ({ right }) => {
    bg.setX(right - 90);
    glyph.setX(right - 90);
  });
  bg.setInteractive({ useHandCursor: true }).on("pointerup", () => {
    audio.toggle();
    glyph.setTexture(icon());
  });
}

/** Bouton du coin gauche, à l'écart de l'arrondi de l'écran. */
export function addMenuButton(scene: Phaser.Scene, onClick: () => void): void {
  const button = addButton(scene, 0, 66, "Menu", COLORS.purple, onClick, {
    width: 170, height: 80, font: 36,
  });
  onScreen(scene, ({ left }) => button.setX(left + 135));
}

export function addButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  color: number,
  onClick: () => void,
  { width = 664, height = 172, font = 82, badge }: ButtonOptions = {},
): Phaser.GameObjects.Container {
  const key = color === COLORS.yellow ? "btn-play" : color === COLORS.blue ? "btn-friends" : "btn-skins";
  const bg = scene.add.image(0, 0, key).setDisplaySize(width, height);
  const text = scene.add.text(0, -height * 0.045, label, textStyle(font)).setOrigin(0.5);
  const button = scene.add.container(x, y, [bg, text]).setDepth(500);
  if (badge) {
    const tag = scene.add.text(width / 2 - 27, height / 2 - 10, badge, textStyle(29)).setOrigin(1, 0.5);
    button.add(tag);
    return button;
  }
  const hit = scene.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
  button.add(hit);
  hit.on("pointerdown", () => button.setScale(0.95));
  hit.on("pointerout", () => button.setScale(1));
  hit.on("pointerup", () => {
    button.setScale(1);
    GameAudio.forScene(scene).click();
    onClick();
  });
  return button;
}
