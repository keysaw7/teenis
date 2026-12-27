import * as Phaser from "phaser";
import { GameAudio } from "../audio/GameAudio.ts";
import { BOT_LEVELS } from "@jeumaza/shared";
import { chooseLevel, chosenLevel, LEVEL_NAMES } from "../level.ts";
import { COLORS, textStyle } from "../theme.ts";
import { addMenuButton, addSoundButton } from "../view/button.ts";
import { chooseMap, chosenMap, loadMap, MAPS, preloadPreviews, previewKey } from "../view/maps.ts";
import { WORLD_VIEW } from "../view/screen.ts";
import { addStadium } from "../view/stadium.ts";
import { addTabs } from "../view/tabs.ts";
import type { LobbyData } from "./LobbyScene.ts";
import type { MatchData } from "./MatchScene.ts";

export interface MapsData {
  /** Vrai pour inviter un ami, faux pour jouer contre le bot. */
  isHost: boolean;
}

const CENTER = WORLD_VIEW.width / 2;
const CARD = { width: 520, height: 326, gapX: 34, gapY: 26, top: 168, columns: 3 };
const PREVIEW = { width: 500, height: 231 };

/** Choix du terrain, et du niveau du bot, avant un match : toucher une carte lance la suite. */
export class MapsScene extends Phaser.Scene {
  private isHost = false;
  private isLeaving = false;

  constructor() {
    super("Maps");
  }

  init({ isHost }: MapsData): void {
    this.isHost = isHost;
    this.isLeaving = false;
  }

  preload(): void {
    preloadPreviews(this);
  }

  create(): void {
    addStadium(this);
    this.add.rectangle(CENTER, WORLD_VIEW.height / 2, 4000, 3000, 0x080c25, 0.53);
    const back = () => this.scene.start("Menu");
    addMenuButton(this, back);
    addSoundButton(this);
    this.input.keyboard?.once("keydown-ESC", back);
    const title = this.add.text(CENTER, 86, "Choisis le terrain", textStyle(80)).setOrigin(0.5);
    if (!this.isHost) {
      title.setY(40).setFontSize(46);
      const levels = BOT_LEVELS.map((value) => (
        { value, label: LEVEL_NAMES[value].toUpperCase(), color: COLORS.primary }
      ));
      addTabs(this, CENTER, 113, levels, chosenLevel(), chooseLevel);
    }

    MAPS.forEach(({ id, name }, index) => {
      const column = index % CARD.columns;
      const row = Math.floor(index / CARD.columns);
      const x = CENTER + (column - (CARD.columns - 1) / 2) * (CARD.width + CARD.gapX);
      const y = CARD.top + CARD.height / 2 + row * (CARD.height + CARD.gapY);
      const isLast = id === chosenMap();
      const card = this.add.container(x, y);
      const panel = this.add.graphics();
      panel.fillStyle(isLast ? 0x26375c : 0x141d3d);
      panel.fillRoundedRect(-CARD.width / 2, -CARD.height / 2, CARD.width, CARD.height, 24);
      const image = this.add.image(0, -CARD.height / 2 + 10 + PREVIEW.height / 2, previewKey(id))
        .setDisplaySize(PREVIEW.width, PREVIEW.height);
      const border = this.add.graphics();
      border.lineStyle(isLast ? 7 : 3, isLast ? 0xffae42 : 0x3f4e74);
      border.strokeRoundedRect(-CARD.width / 2, -CARD.height / 2, CARD.width, CARD.height, 24);
      const label = this.add.text(0, CARD.height / 2 - 43, name, textStyle(48)).setOrigin(0.5);
      const hit = this.add.zone(0, 0, CARD.width, CARD.height).setInteractive({ useHandCursor: true });
      card.add([panel, image, border, label, hit]);
      hit.on("pointerdown", () => card.setScale(0.97));
      hit.on("pointerout", () => card.setScale(1));
      hit.on("pointerup", () => {
        card.setScale(1);
        if (this.isLeaving) return;
        this.isLeaving = true;
        GameAudio.forScene(this).click();
        chooseMap(id);
        title.setText("Chargement…");
        loadMap(this, id, () => this.next(id));
      });
    });
  }

  private next(map: string): void {
    if (!this.scene.isActive()) return;
    if (this.isHost) this.scene.start("Lobby", { matchId: null } satisfies LobbyData);
    else this.scene.start("Match", { online: null, map } satisfies MatchData);
  }
}
