import type * as Phaser from "phaser";
import type { GameState, PointReason } from "@jeumaza/shared";
import { TEAM_NAMES, TEAM_TEXT, textStyle } from "../theme.ts";
import { WORLD_VIEW } from "./screen.ts";

const CENTER = WORLD_VIEW.width / 2;
const REASONS: Record<PointReason, string> = {
  doubleBounce: "Deux rebonds",
  out: "Dehors",
  net: "Dans le filet",
  lift: "Levée non renvoyée",
};

export class Hud {
  private readonly scores: [Phaser.GameObjects.Text, Phaser.GameObjects.Text];
  private readonly info: Phaser.GameObjects.Text;
  private readonly banner: Phaser.GameObjects.Text;
  private readonly detail: Phaser.GameObjects.Text;
  private readonly message: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    scene.add.image(CENTER, 78, "score").setDepth(400);
    const text = (x: number, y: number, size: number, color?: string) =>
      scene.add.text(x, y, "", textStyle(size, color)).setOrigin(0.5).setDepth(401);
    this.scores = [text(CENTER - 72, 58, 72, TEAM_TEXT[0]), text(CENTER + 72, 58, 72, TEAM_TEXT[1])];
    text(CENTER, 53, 56).setText("-");
    this.info = text(CENTER, 121, 29);
    this.banner = text(CENTER, 287, 107);
    this.detail = text(CENTER, 432, 52);
    this.message = text(CENTER, 810, 48);
  }

  /** Message sur la connexion ou l'adversaire, vide le reste du temps. */
  notice(message: string): void {
    this.message.setText(message);
  }

  update(state: GameState): void {
    this.scores.forEach((score, side) => score.setText(String(state.score[side as 0 | 1])));
    this.info.setText(
      state.phase === "finished" ? "Score final" :
        state.phase === "serve" ? `Service ${TEAM_NAMES[state.server]}` : `Échange ${state.rally}`,
    );

    const { phase, winner, lastPoint } = state;
    if (phase === "finished" && winner !== null) {
      this.show(`${TEAM_NAMES[winner]} gagne !`, "", winner);
    } else if (phase === "point" && lastPoint) {
      this.show(`Point ${TEAM_NAMES[lastPoint.side]} !`, REASONS[lastPoint.reason], lastPoint.side);
    } else {
      this.show("", "", 0);
    }
  }

  private show(title: string, detail: string, side: 0 | 1): void {
    this.banner.setText(title).setColor(TEAM_TEXT[side]);
    this.detail.setText(detail);
  }
}
