import * as Phaser from "phaser";
import { BALL, canLift, createGame } from "@jeumaza/shared";
import type { GameEvent, GameState, Side } from "@jeumaza/shared";
import { GameAudio } from "../audio/GameAudio.ts";
import { Controls } from "../input/Controls.ts";
import { chosenLevel } from "../level.ts";
import { LocalMatch } from "../match.ts";
import type { Match } from "../match.ts";
import type { OnlineSession } from "../online/OnlineSession.ts";
import { COLORS, TEAM_NAMES } from "../theme.ts";
import { BallView } from "../view/BallView.ts";
import { Hud } from "../view/Hud.ts";
import { LandingMarker } from "../view/LandingMarker.ts";
import { PlayerView } from "../view/PlayerView.ts";
import type { Reaction } from "../view/PlayerView.ts";
import { addButton, addMenuButton, addSoundButton } from "../view/button.ts";
import { drawCourt, drawNet } from "../view/court.ts";
import { Effects } from "../view/Effects.ts";
import { isMapReady, loadMap, mapTexture } from "../view/maps.ts";
import { WORLD_VIEW } from "../view/screen.ts";
import { addStadium } from "../view/stadium.ts";

export class MatchScene extends Phaser.Scene {
  private online: OnlineSession | null = null;
  private match!: Match;
  private isOver = false;
  private controls!: Controls;
  private players!: [PlayerView, PlayerView];
  private ball!: BallView;
  private marker!: LandingMarker;
  private hud!: Hud;
  private audio!: GameAudio;
  private effects!: Effects;
  private map!: string;
  private net!: Phaser.GameObjects.Image[];
  private readonly podium = createGame().players;
  private ballAngle = 0;

  constructor() {
    super("Match");
  }

  init({ online, map }: MatchData): void {
    this.online = online;
    this.map = map;
  }

  create(): void {
    this.audio = GameAudio.forScene(this);
    this.audio.enter("match", this.map);
    this.effects = new Effects(this);
    this.match = this.online?.match ?? new LocalMatch(chosenLevel());
    this.isOver = false;
    addSoundButton(this);
    this.drawMap();
    this.marker = new LandingMarker(this);
    const skins = this.online?.status?.skins;
    this.players = [new PlayerView(this, 0, skins?.[0]), new PlayerView(this, 1, skins?.[1])];
    this.ball = new BallView(this);
    this.hud = new Hud(this);
    this.controls = new Controls(this);
    addMenuButton(this, () => {
      this.online?.leave();
      this.scene.start("Menu");
    });
  }

  private drawMap(): void {
    const { map } = this;
    const decor = addStadium(this, map);
    const court = drawCourt(this, map);
    const [net, post] = drawNet(this, map);
    this.net = [net, post];
    if (isMapReady(this, map)) return;
    // Connexion lente : le match commence dans le stade, puis la map prend sa place.
    loadMap(this, map, () => {
      if (!isMapReady(this, map)) return;
      decor.setTexture(mapTexture(this, map, "decor"));
      court.setTexture(mapTexture(this, map, "court"));
      net.setTexture(mapTexture(this, map, "filet"));
      post.setTexture(mapTexture(this, map, "poteau"));
      this.audio.enter("match", map);
    });
  }

  override update(_time: number, deltaMs: number): void {
    const delta = deltaMs / 1000;
    if (this.online) {
      const { match } = this.online;
      if (match && match !== this.match) {
        // Revanche acceptée : le serveur a lancé un nouveau match.
        this.scene.restart({ online: this.online, map: this.map } satisfies MatchData);
        return;
      }
      this.hud.notice(noticeOf(this.online));
    }
    for (const event of this.match.update(delta, this.controls.read())) this.onEvent(event);

    const { previous, current, official, alpha } = this.match;
    if (official.phase === "finished") {
      this.finish();
      for (const side of [0, 1] as const) {
        const x = side === 0 ? -555 : 555;
        this.players[side].update(this.podium[side], x, 0, 300, delta, reactionOf(official, side), 2.4);
      }
      this.hud.update(official);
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
        b, mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.z, b.z, t), delta, reactionOf(official, side),
      );
    }
    const { ball: a } = previous;
    const { ball: b } = current;
    this.ballAngle += (b.vx / BALL.radius) * delta * 0.35;
    this.ball.update(mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.z, b.z, t), this.ballAngle);
    this.marker.update(current);
    this.controls.showLift(canLift(current, this.match.mySide));
    this.hud.update(official);
  }

  private onEvent(event: GameEvent): void {
    this.audio.onMatchEvent(event, this.match.mySide);
    switch (event.type) {
      case "kick": {
        this.players[event.side].showKickContact();
        this.effects.shot(event.shot, event.x, event.y, event.z);
        if (event.shot === "smash") this.cameras.main.shake(160, 0.006);
        if (event.shot === "bicycle") this.cameras.main.shake(260, 0.011);
        break;
      }
      case "lift": {
        this.players[event.side].showKickContact();
        this.effects.shot("lift", event.x, event.y, event.z);
        break;
      }
      case "bounce": {
        this.effects.bounce(event.x, event.z);
        break;
      }
    }
  }

  private finish(): void {
    if (this.isOver) return;
    this.isOver = true;
    for (const layer of this.net) layer.setVisible(false);
    this.marker.hide();
    this.controls.hide();
    this.ball.update(0, 50, 374, 0.2, 2.5);
    addButton(this, WORLD_VIEW.width / 2, 475, "REJOUER", COLORS.primary, () => {
      if (this.online) this.online.askRematch();
      else this.scene.restart({ online: null, map: this.map } satisfies MatchData);
    });
  }
}

export interface MatchData {
  /** null contre le bot. */
  online: OnlineSession | null;
  map: string;
}

/** Ce que le joueur doit savoir sur l'état du match en ligne. */
function noticeOf({ connection, status, side }: OnlineSession): string {
  if (status?.phase === "left") return "Ton ami a quitté le match";
  if (connection === "closed") return "Connexion perdue";
  if (connection === "lost") return "Connexion perdue, on te reconnecte…";
  switch (status?.phase) {
    case "countdown":
      return `Tu joues en ${TEAM_NAMES[side].toLowerCase()}, début dans ${status.countdown}`;
    case "paused":
      return "Ton ami a perdu la connexion, on l'attend…";
    case "finished":
      if (status.rematch[side]) return "En attente de ton ami…";
      return status.rematch[side === 0 ? 1 : 0] ? "Ton ami veut rejouer !" : "";
    default:
      return "";
  }
}

function reactionOf(state: GameState, side: Side): Reaction {
  if (state.phase === "finished") return state.winner === side ? "win" : "lose";
  if (state.phase === "point" && state.lastPoint) {
    return state.lastPoint.side === side ? "win" : "lose";
  }
  return null;
}
