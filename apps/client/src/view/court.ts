import type * as Phaser from "phaser";
import { COURT, DEFAULT_MAP } from "@jeumaza/shared";
import { mapTexture } from "./maps.ts";
import { depthOf } from "./projection.ts";

export function drawCourt(scene: Phaser.Scene, map: string = DEFAULT_MAP): Phaser.GameObjects.Image {
  return scene.add.image(0, 0, mapTexture(scene, map, "court")).setOrigin(0).setDepth(1);
}

export function drawNet(
  scene: Phaser.Scene, map: string,
): [net: Phaser.GameObjects.Image, post: Phaser.GameObjects.Image] {
  const net = scene.add.image(0, 0, mapTexture(scene, map, "filet")).setOrigin(0).setDepth(3);
  // Seul le poteau avant masque les joueurs placés derrière lui.
  const post = scene.add.image(0, 0, mapTexture(scene, map, "poteau")).setOrigin(0)
    .setDepth(depthOf(COURT.halfWidth + 34));
  return [net, post];
}
