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
import { unloadMaps } from "../view/maps.ts";
import { WORLD_VIEW } from "../view/screen.ts";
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
    const center = WORLD_VIEW.width / 2;
    addStadium(this);
    drawCourt(this);
    this.players = [new PlayerView(this, 0), new PlayerView(this, 1)];
    new BallView(this).update(0, 50, 374, 0.2, 2.5);

    addButton(this, center, 112, "JOUER", COLORS.yellow, () =>
      this.scene.start("Maps", { isHost: false } satisfies MapsData),
    );
    addButton(this, center - 171, 295, "INVITER", COLORS.blue, () =>
      this.scene.start("Maps", { isHost: true } satisfies MapsData), { width: 330, font: 50 });
    addButton(this, center + 171, 295, "REJOINDRE", COLORS.blue, () =>
      this.scene.start("Join"), { width: 330, font: 50 });
    addButton(this, center, 478, "SKINS", COLORS.purple, () => this.scene.start("Skins"));
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.scene.isActive()) return;
    for (const side of [0, 1] as const) {
      const x = side === 0 ? -530 : 530;
      this.players[side].update(this.lineup[side], x, 0, 300, deltaMs / 1000, null, 2.5);
    }
  }
}
