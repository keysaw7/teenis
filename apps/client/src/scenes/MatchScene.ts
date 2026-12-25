import * as Phaser from "phaser";
import { BALL, createGame } from "@jeumaza/shared";
import type { GameEvent, GameState, Side } from "@jeumaza/shared";
import { GameAudio } from "../audio/GameAudio.ts";
import { Controls } from "../input/Controls.ts";
import { LocalMatch } from "../match.ts";
import type { Match } from "../match.ts";
import { COLORS } from "../theme.ts";
import { BallView } from "../view/BallView.ts";
import { Hud } from "../view/Hud.ts";
import { LandingMarker } from "../view/LandingMarker.ts";
import { PlayerView } from "../view/PlayerView.ts";
import type { Reaction } from "../view/PlayerView.ts";
import { addButton, addSoundButton } from "../view/button.ts";
import { drawCourt, drawNet } from "../view/court.ts";
import { Effects } from "../view/Effects.ts";
import { WORLD_VIEW } from "../view/screen.ts";
import { addStadium } from "../view/stadium.ts";

export class MatchScene extends Phaser.Scene {
  private match!: Match;
  private controls!: Controls;
  private players!: [PlayerView, PlayerView];
  private ball!: BallView;
  private marker!: LandingMarker;
  private hud!: Hud;
  private audio!: GameAudio;
  private effects!: Effects;
  private net!: Phaser.GameObjects.Image[];
  private readonly podium = createGame().players;
  private ballAngle = 0;

  constructor() {
    super("Match");
  }

  create(): void {
    this.audio = GameAudio.forScene(this);
    this.audio.enter("match");
    this.effects = new Effects(this);
    this.match = new LocalMatch();
    addSoundButton(this);
    addStadium(this);
    drawCourt(this);
    this.net = drawNet(this);
    this.marker = new LandingMarker(this);
    this.players = [new PlayerView(this, 0), new PlayerView(this, 1)];
    this.ball = new BallView(this);
    this.hud = new Hud(this);
    this.controls = new Controls(this);
    addButton(this, 100, 58, "Menu", COLORS.purple, () => this.scene.start("Menu"), {
      width: 170,
      height: 80,
      font: 36,
    });
  }

  override update(_time: number, deltaMs: number): void {
    const delta = deltaMs / 1000;
    for (const event of this.match.update(delta, this.controls.read())) this.onEvent(event);

    const { previous, current, alpha } = this.match;
    if (current.phase === "finished") {
      for (const side of [0, 1] as const) {
        const x = side === 0 ? -555 : 555;
        this.players[side].update(this.podium[side], x, 0, 300, delta, reactionOf(current, side), 2.4);
      }
      this.hud.update(current);
      return;
    }
    this.audio.movement(current, delta);
    this.effects.run(current, delta);
    // Au service tout le monde se replace : on n'interpole pas entre les deux positions.
    const t = previous.phase === "point" && current.phase === "serve" ? 1 : alpha;
    const mix = Phaser.Math.Linear;

    for (const side of [0, 1] as const) {
      const a = previous.players[side];
      const b = current.players[side];
      this.players[side].update(
        b, mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.z, b.z, t), delta, reactionOf(current, side),
      );
    }
    const { ball: a } = previous;
    const { ball: b } = current;
    this.ballAngle += (b.vx / BALL.radius) * delta * 0.35;
    this.ball.update(mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.z, b.z, t), this.ballAngle);
    this.marker.update(current);
    this.hud.update(current);
  }

  private onEvent(event: GameEvent): void {
    this.audio.onMatchEvent(event, this.match.mySide);
    switch (event.type) {
      case "kick": {
        this.players[event.side].showKickContact();
        this.effects.kick(event.x, event.y, event.z, event.smash);
        if (event.smash) this.cameras.main.shake(160, 0.006);
        break;
      }
      case "bounce": {
        this.effects.bounce(event.x, event.z);
        break;
      }
      case "finished":
        for (const layer of this.net) layer.setVisible(false);
        this.controls.hide();
        this.ball.update(0, 50, 374, 0.2, 2.5);
        addButton(this, WORLD_VIEW.width / 2, 475, "REJOUER", COLORS.yellow, () =>
          this.scene.restart(),
        );
        break;
    }
  }
}

function reactionOf(state: GameState, side: Side): Reaction {
  if (state.phase === "finished") return state.winner === side ? "win" : "lose";
  if (state.phase === "point" && state.lastPoint) {
    return state.lastPoint.side === side ? "win" : "lose";
  }
  return null;
}
