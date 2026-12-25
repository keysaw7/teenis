import * as Phaser from "phaser";
import type { Side } from "@jeumaza/shared";
import { GameAudio } from "../audio/GameAudio.ts";
import { COLORS, TEAM_NAMES, textStyle } from "../theme.ts";
import { addMenuButton, addSoundButton } from "../view/button.ts";
import { WORLD_VIEW } from "../view/screen.ts";
import { equipSkin, equippedSkin, preloadSkinPreviews, SKINS, TEAMS } from "../view/skins.ts";
import { addStadium } from "../view/stadium.ts";

const CENTER = WORLD_VIEW.width / 2;
const CARD = { width: 336, height: 480, gap: 30, y: 529 };
const TAB = { width: 232, height: 74, gap: 18, y: 197 };

interface SkinCard {
  x: number;
  panel: Phaser.GameObjects.Graphics;
  player: Phaser.GameObjects.Image;
  status: Phaser.GameObjects.Text;
}

export class SkinsScene extends Phaser.Scene {
  private side: Side = 0;
  private cards: SkinCard[] = [];
  private tabs!: [Phaser.GameObjects.Graphics, Phaser.GameObjects.Graphics];

  constructor() {
    super("Skins");
  }

  preload(): void {
    preloadSkinPreviews(this);
  }

  create(): void {
    addStadium(this);
    this.add.rectangle(CENTER, WORLD_VIEW.height / 2, WORLD_VIEW.width, WORLD_VIEW.height, 0x080c25, 0.53);
    const back = () => this.scene.start("Menu");
    addMenuButton(this, back);
    addSoundButton(this);
    this.input.keyboard?.once("keydown-ESC", back);

    this.add.text(CENTER, 95, "Vestiaire", textStyle(104)).setOrigin(0.5);
    this.tabs = [this.addTeamTab(0), this.addTeamTab(1)];
    this.cards = SKINS.map(({ name, id }, index) => {
      const x = CENTER + (index - (SKINS.length - 1) / 2) * (CARD.width + CARD.gap);
      const panel = this.add.graphics();
      const player = this.add.image(x, CARD.y + 87, "orange-idle", 0).setOrigin(280 / 640, 625 / 640);
      this.add.text(x, CARD.y + 137, name, textStyle(54)).setOrigin(0.5);
      const status = this.add.text(x, CARD.y + 194, "Équipé", textStyle(32)).setOrigin(0.5);
      this.add.zone(x, CARD.y, CARD.width, CARD.height).setInteractive({ useHandCursor: true })
        .on("pointerup", () => {
          equipSkin(this.side, id);
          GameAudio.forScene(this).click();
          this.refresh();
        });
      return { x, panel, player, status };
    });
    this.refresh();
  }

  private addTeamTab(side: Side): Phaser.GameObjects.Graphics {
    const x = CENTER + (side === 0 ? -1 : 1) * (TAB.width + TAB.gap) / 2;
    const panel = this.add.graphics().setPosition(x, TAB.y);
    this.add.text(x, TAB.y, TEAM_NAMES[side], textStyle(45)).setOrigin(0.5);
    this.add.zone(x, TAB.y, TAB.width, TAB.height).setInteractive({ useHandCursor: true })
      .on("pointerup", () => {
        this.side = side;
        GameAudio.forScene(this).click();
        this.refresh();
      });
    return panel;
  }

  private refresh(): void {
    for (const side of [0, 1] as const) {
      const active = this.side === side;
      const tab = this.tabs[side];
      tab.clear();
      tab.fillStyle(active ? COLORS.teams[side] : 0x151d42);
      tab.fillRoundedRect(-TAB.width / 2, -TAB.height / 2, TAB.width, TAB.height, 34);
      tab.lineStyle(4, active ? 0xfff0cc : 0x47547b);
      tab.strokeRoundedRect(-TAB.width / 2, -TAB.height / 2, TAB.width, TAB.height, 34);
    }

    const team = TEAMS[this.side];
    this.cards.forEach(({ x, panel, player, status }, index) => {
      const skin = SKINS[index]!;
      const active = equippedSkin(this.side) === skin.id;
      const left = x - CARD.width / 2;
      const top = CARD.y - CARD.height / 2;

      panel.clear();
      panel.fillStyle(0x070b22, 0.8).fillRoundedRect(left, top + 9, CARD.width, CARD.height, 33);
      panel.fillStyle(active ? 0x26375c : 0x141d3d).fillRoundedRect(left, top, CARD.width, CARD.height, 33);
      panel.lineStyle(active ? 7 : 3, active ? skin.accent : 0x3f4e74);
      panel.strokeRoundedRect(left, top, CARD.width, CARD.height, 33);
      panel.fillStyle(skin.accent, active ? 0.24 : 0.13);
      panel.fillTriangle(left + 15, top + 245, left + 321, top + 48, left + 321, top + 245);
      panel.fillStyle(0x070b22, 0.5).fillEllipse(x, CARD.y + 88, 184, 28);
      panel.lineStyle(2, 0x7d8cb4, 0.45).lineBetween(left + 22, CARD.y + 103, left + 314, CARD.y + 103);
      if (active) {
        panel.fillStyle(skin.accent).fillRoundedRect(x - 68, CARD.y + 167, 136, 55, 24);
      }

      const preview = `skin-preview-${team}`;
      if (skin.id === "classic" || !this.textures.exists(preview)) {
        player.setTexture(`${team}-idle`, 0);
      } else {
        player.setTexture(preview, index - 1);
      }
      player.setDisplaySize(307, 307).setFlipX(this.side === 1).setOrigin(
        this.side === 1 ? 1 - 280 / 640 : 280 / 640,
        625 / 640,
      );
      status.setVisible(active);
    });
  }
}
