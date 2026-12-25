import type * as Phaser from "phaser";
import { COURT } from "@jeumaza/shared";
import { depthOf } from "./projection.ts";

export function drawCourt(scene: Phaser.Scene): void {
  scene.add.image(0, 0, "court").setOrigin(0).setDepth(1);
}

export function drawNet(scene: Phaser.Scene): Phaser.GameObjects.Image[] {
  const net = scene.add.image(0, 0, "filet").setOrigin(0).setDepth(3);
  // Seul le poteau avant masque les joueurs placés derrière lui.
  const post = scene.add.image(0, 0, "poteau").setOrigin(0).setDepth(depthOf(COURT.halfWidth + 34));
  return [net, post];
}
