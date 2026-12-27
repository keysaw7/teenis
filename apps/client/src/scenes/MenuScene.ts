import * as Phaser from "phaser";
import { createGame } from "@jeumaza/shared";
import { GameAudio } from "../audio/GameAudio.ts";
import { Controls } from "../input/Controls.ts";
import { invitedMatch } from "../online/OnlineSession.ts";
import { COLORS } from "../theme.ts";
import { Effects } from "../view/Effects.ts";
import { BallView } from "../view/BallView.ts";
import { PlayerView } from "../view/PlayerView.ts";
import { addButton, addSoundButton, preloadButtons } from "../view/button.ts";
import { drawCourt } from "../view/court.ts";
import { addLogo } from "../view/logo.ts";
import { unloadMaps } from "../view/maps.ts";
import { WORLD_VIEW, onScreen } from "../view/screen.ts";
import { preloadEquippedSkins } from "../view/skins.ts";
import { addStadium, preloadStadium } from "../view/stadium.ts";
import type { LobbyData } from "./LobbyScene.ts";
import type { MapsData } from "./MapsScene.ts";

export class MenuScene extends Phaser.Scene {
  private players!: [PlayerView, PlayerView];
  private readonly lineup = createGame().players;

  constructor() {
    super("Menu");
  }

  preload(): void {
    preloadEquippedSkins(this);
    unloadMaps(this);
    if (this.textures.exists("stade")) return;
    const bar = document.querySelector<HTMLProgressElement>("#loading progress");
    this.load.on("progress", (value: number) => {
      if (bar) bar.value = value;
    });
    GameAudio.forScene(this).preload(this);
    preloadStadium(this);
    preloadButtons(this);
    Effects.preload(this);
    PlayerView.preload(this);
    BallView.preload(this);
    Controls.preload(this);
  }

  create(): void {
    document.getElementById("loading")?.remove();
    const matchId = invitedMatch();
    if (matchId) {
      this.scene.start("Lobby", { matchId } satisfies LobbyData);
      return;
    }
    GameAudio.forScene(this).enter("menu");
    addSoundButton(this);
    addStadium(this);
    drawCourt(this);
    // Le décor passe en retrait : le nom du jeu et les boutons ressortent.
    this.add.rectangle(WORLD_VIEW.width / 2, WORLD_VIEW.height / 2, 4000, 3000, COLORS.ink, 0.42)
      .setDepth(2);
    this.players = [new PlayerView(this, 0), new PlayerView(this, 1)];

    const logo = addLogo(this).setDepth(500);
    const play = addButton(this, 0, 0, "JOUER", COLORS.primary, () =>
      this.scene.start("Maps", { isHost: false } satisfies MapsData), { width: 640, height: 166 });
    const small = { width: 312, height: 118, font: 46 };
    const invite = addButton(this, 0, 0, "INVITER", COLORS.secondary, () =>
      this.scene.start("Maps", { isHost: true } satisfies MapsData), small);
    const join = addButton(this, 0, 0, "REJOINDRE", COLORS.secondary, () => this.scene.start("Join"), small);
    const skins = addButton(this, 0, 0, "SKINS", COLORS.neutral, () =>
      this.scene.start("Skins"), small);
    const settings = addButton(this, 0, 0, "RÉGLAGES", COLORS.neutral, () => this.scene.start("Settings"), small);

    // Une seule colonne, centrée dans l'écran réel, même plus haut que la zone de jeu.
    onScreen(this, ({ left, right, top, bottom }) => {
      const x = (left + right) / 2;
      const y = (top + bottom) / 2;
      logo.setPosition(x, y - 268);
      play.setPosition(x, y - 14);
      invite.setPosition(x - 164, y + 146);
      join.setPosition(x + 164, y + 146);
      skins.setPosition(x - 164, y + 282);
      settings.setPosition(x + 164, y + 282);
    });
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.scene.isActive()) return;
    for (const side of [0, 1] as const) {
      const x = side === 0 ? -590 : 590;
      this.players[side].update(this.lineup[side], x, 0, 300, deltaMs / 1000, null, 2.5);
    }
  }
}
