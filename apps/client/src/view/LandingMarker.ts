import type * as Phaser from "phaser";
import { BALL, ballGravity, isInCourt, otherSide, timeToHeight } from "@jeumaza/shared";
import type { GameState } from "@jeumaza/shared";
import { COLORS } from "../theme.ts";
import { project } from "./projection.ts";

/** Cible au sol là où le ballon va rebondir. Rouge s'il sort du court. */
export class LandingMarker {
  private readonly ring: Phaser.GameObjects.Ellipse;

  constructor(scene: Phaser.Scene) {
    this.ring = scene.add.ellipse(0, 0, 74, 38).setDepth(4).setVisible(false);
  }

  hide(): void {
    this.ring.setVisible(false);
  }

  update(state: GameState): void {
    const { ball } = state;
    const time = timeToHeight(ball, BALL.radius, ballGravity(state.rally));
    const isShown = state.phase === "rally" && (state.lifts > 0 || !state.hasBounced) && time !== null;
    this.ring.setVisible(isShown);
    if (!isShown) return;
    const x = ball.x + ball.vx * time;
    const z = ball.z + ball.vz * time;
    const p = project(x, 0, z);
    const color = isInCourt(x, z) ? COLORS.teams[otherSide(state.hitter)] : 0xff3b4e;
    this.ring
      .setPosition(p.x, p.y)
      .setScale(p.scale * (0.75 + Math.min(1, time) * 0.7))
      .setStrokeStyle(6, color, 0.95);
  }
}
