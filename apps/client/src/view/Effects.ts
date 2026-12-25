import type * as Phaser from "phaser";
import type { GameState } from "@jeumaza/shared";
import { depthOf, project } from "./projection.ts";

export class Effects {
  private readonly dustDelay = [0, 0] as [number, number];

  static preload(scene: Phaser.Scene): void {
    for (const key of ["fx", "fx-head"]) {
      scene.load.spritesheet(key, `sprites/${key}.webp`, { frameWidth: 192, frameHeight: 192 });
    }
  }

  constructor(private readonly scene: Phaser.Scene) {}

  kick(x: number, y: number, z: number, smash: boolean): void {
    const p = project(x, y, z);
    this.flash(smash ? 1 : 0, p.x, p.y, p.scale * (smash ? 1.15 : 0.74), depthOf(z) + 0.25, 175);
  }

  head(x: number, y: number, z: number): void {
    const p = project(x, y, z);
    this.flash(0, p.x, p.y, p.scale * 0.74, depthOf(z) + 0.25, 175, "fx-head");
  }

  bounce(x: number, z: number): void {
    const p = project(x, 0, z);
    this.flash(2, p.x, p.y - 7, p.scale * 0.63, 5, 170);
  }

  run(state: GameState, delta: number): void {
    for (const side of [0, 1] as const) {
      this.dustDelay[side] -= delta;
      const p = state.players[side];
      const speed = Math.hypot(p.vx, p.vz);
      if (p.y > 1 || speed < 250 || this.dustDelay[side] > 0) continue;
      const at = project(p.x - 26 * p.vx / speed, 0, p.z - 26 * p.vz / speed);
      this.flash(3, at.x, at.y - 12, 0.47 * at.scale, 5, 195);
      this.dustDelay[side] = 0.16;
    }
  }

  private flash(
    row: number, x: number, y: number, scale: number, depth: number, duration: number, sheet = "fx",
  ): void {
    const start = row * 4;
    const sprite = this.scene.add.image(x, y, sheet, start).setScale(scale).setDepth(depth);
    this.scene.tweens.addCounter({
      from: 0,
      to: 4,
      duration,
      onUpdate: (tween) => sprite.setFrame(start + Math.min(3, Math.floor(tween.getValue() ?? 0))),
      onComplete: () => sprite.destroy(),
    });
  }
}
