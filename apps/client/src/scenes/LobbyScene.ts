import * as Phaser from "phaser";
import { createGame } from "@jeumaza/shared";
import { GameAudio } from "../audio/GameAudio.ts";
import { OnlineSession, forgetMatch } from "../online/OnlineSession.ts";
import { shareInvite } from "../online/share.ts";
import { COLORS, textStyle } from "../theme.ts";
import { PlayerView } from "../view/PlayerView.ts";
import { addButton, addSoundButton } from "../view/button.ts";
import { drawCourt } from "../view/court.ts";
import { WORLD_VIEW } from "../view/screen.ts";
import { addStadium } from "../view/stadium.ts";
import type { MatchData } from "./MatchScene.ts";

export interface LobbyData {
  /** Match à rejoindre, ou null pour en créer un. */
  matchId: string | null;
}

const CENTER = WORLD_VIEW.width / 2;

/** Crée ou rejoint un match, puis attend l'autre joueur. */
export class LobbyScene extends Phaser.Scene {
  private matchId: string | null = null;
  private session: OnlineSession | null = null;
  /** Repère de la dernière tentative : une réponse tardive est ignorée. */
  private attempt: object | null = null;
  private players!: [PlayerView, PlayerView];
  private title!: Phaser.GameObjects.Text;
  private code!: Phaser.GameObjects.Text;
  private hint!: Phaser.GameObjects.Text;
  private action: Phaser.GameObjects.Container | null = null;
  private readonly lineup = createGame().players;

  constructor() {
    super("Lobby");
  }

  init({ matchId }: LobbyData): void {
    this.matchId = matchId;
    this.session = null;
    this.action = null;
  }

  create(): void {
    GameAudio.forScene(this).enter("menu");
    addStadium(this);
    drawCourt(this);
    addSoundButton(this);
    this.players = [new PlayerView(this, 0), new PlayerView(this, 1)];
    this.title = this.add.text(CENTER, 150, "", textStyle(56)).setOrigin(0.5).setDepth(500);
    this.code = this.add.text(CENTER, 290, "", textStyle(150)).setOrigin(0.5).setDepth(500);
    this.hint = this.add.text(CENTER, 810, "", textStyle(40)).setOrigin(0.5).setDepth(500);
    addButton(this, 100, 58, "Menu", COLORS.purple, () => {
      if (this.session) this.session.leave();
      else forgetMatch();
      this.scene.start("Menu");
    }, { width: 170, height: 80, font: 36 });
    void this.connect();
  }

  override update(_time: number, deltaMs: number): void {
    for (const side of [0, 1] as const) {
      const x = side === 0 ? -530 : 530;
      this.players[side].update(this.lineup[side], x, 0, 300, deltaMs / 1000, null, 2.5);
    }
    const { session } = this;
    if (!session) return;
    if (session.match) {
      this.scene.start("Match", { online: session } satisfies MatchData);
    } else if (session.connection === "closed" || session.status?.phase === "left") {
      session.leave();
      this.session = null;
      this.fail("Le match a été interrompu", null);
    } else if (session.connection === "lost") {
      this.title.setText("Reconnexion…");
    } else if (session.status) {
      this.title.setText("En attente de ton ami…");
    }
  }

  private async connect(): Promise<void> {
    const attempt = {};
    this.attempt = attempt;
    this.title.setText("Connexion…");
    this.hint.setText("");
    this.setAction(null);
    try {
      const session = await OnlineSession.open(this.matchId);
      // Le joueur est revenu au menu entre-temps.
      if (this.attempt !== attempt || !this.scene.isActive()) {
        session.leave();
        return;
      }
      this.session = session;
      this.code.setText(session.code);
      this.setAction("ENVOYER L'INVITATION", () => void this.share(session));
      this.hint.setText("Dans le jeu, ton ami touche REJOINDRE et tape ce code");
    } catch (error) {
      if (this.attempt !== attempt || !this.scene.isActive()) return;
      // Le serveur répond avec un code quand le match est complet ou terminé.
      const isRefused = this.matchId !== null && isRefusal(error);
      if (isRefused) {
        this.fail("Aucun match libre avec ce code", null);
        this.setAction("AUTRE CODE", () => this.scene.start("Join"));
      }
      else this.fail("Serveur injoignable", this.matchId);
    }
  }

  private fail(message: string, retryId: string | null): void {
    this.matchId = retryId;
    if (!retryId) forgetMatch();
    this.title.setText(message);
    this.code.setText("");
    this.hint.setText("");
    const label = message === "Serveur injoignable" ? "RÉESSAYER" : "NOUVEAU MATCH";
    this.setAction(label, () => void this.connect());
  }

  private async share(session: OnlineSession): Promise<void> {
    const isCopied = await shareInvite(session.code, session.link);
    if (isCopied && this.scene.isActive()) this.hint.setText("Lien copié, envoie-le à ton ami");
  }

  private setAction(label: string | null, onClick = () => {}): void {
    this.action?.destroy();
    this.action = label
      ? addButton(this, CENTER, 475, label, COLORS.blue, onClick, { font: 52 })
      : null;
  }
}

/** Codes de Colyseus pour un match introuvable, complet ou expiré. */
const isRefusal = (error: unknown): boolean =>
  typeof error === "object" && error !== null && "code" in error &&
  typeof error.code === "number" && error.code >= 520 && error.code < 530;
