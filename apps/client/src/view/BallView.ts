import type * as Phaser from "phaser";
import { BALL } from "@jeumaza/shared";
import { COLORS } from "../theme.ts";
import { depthOf, project } from "./projection.ts";

const KEY = "ballon";

/** Ballon avec son ombre au sol, indispensable pour lire sa position en 3D. */
export class BallView {
  private readonly ball: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly size: number;

  static preload(scene: Phaser.Scene): void {
    scene.load.image(KEY, `sprites/${KEY}.webp`);
  }

  constructor(scene: Phaser.Scene) {
    this.shadow = scene.add.ellipse(0, 0, 50, 20, COLORS.ink, 0.5).setDepth(5);
    this.ball = scene.add.image(0, 0, KEY);
    this.size = (BALL.radius * 2.3) / this.ball.width;
  }

  update(x: number, y: number, z: number, angle: number, zoom = 1): void {
    const p = project(x, y, z);
    const ground = project(x, 0, z);
    this.ball
      .setPosition(p.x, p.y)
      .setScale(p.scale * this.size * zoom)
      .setRotation(angle)
      .setDepth(depthOf(z) + 0.5);
    const height = Math.min(1, y / 500);
    this.shadow
      .setPosition(ground.x, ground.y)
      .setScale(ground.scale * zoom * (1 - height * 0.4))
      .setAlpha(1 - height * 0.4);
  }
}
