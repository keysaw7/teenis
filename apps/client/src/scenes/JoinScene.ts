import * as Phaser from "phaser";
import { CODE_LENGTH } from "@jeumaza/shared";
import { COLORS, textStyle } from "../theme.ts";
import { addButton, addSoundButton } from "../view/button.ts";
import { drawCourt } from "../view/court.ts";
import { WORLD_VIEW } from "../view/screen.ts";
import { addStadium } from "../view/stadium.ts";
import type { LobbyData } from "./LobbyScene.ts";

const CENTER = WORLD_VIEW.width / 2;
const ERASE = "EFFACER";
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", ERASE];

/** Pavé pour taper le code d'un ami, sans ouvrir le clavier du téléphone. */
export class JoinScene extends Phaser.Scene {
  private code = "";
  private display!: Phaser.GameObjects.Text;

  constructor() {
    super("Join");
  }

  create(): void {
    this.code = "";
    addStadium(this);
    drawCourt(this);
    addSoundButton(this);
    addButton(this, 100, 58, "Menu", COLORS.purple, () => this.scene.start("Menu"), {
      width: 170, height: 80, font: 36,
    });
    this.add.text(CENTER, 62, "Tape le code de ton ami", textStyle(50)).setOrigin(0.5).setDepth(500);
    this.display = this.add.text(CENTER, 190, "", textStyle(130)).setOrigin(0.5).setDepth(500);
    this.show();

    KEYS.forEach((key, i) => {
      if (!key) return;
      const x = CENTER + ((i % 3) - 1) * 250;
      const y = 345 + Math.floor(i / 3) * 140;
      const isErase = key === ERASE;
      addButton(this, x, y, key, isErase ? COLORS.purple : COLORS.blue, () => this.press(key), {
        width: 236, height: 128, font: isErase ? 36 : 72,
      });
    });
    this.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key)) this.press(event.key);
      else if (event.key === "Backspace") this.press(ERASE);
    });
  }

  private press(key: string): void {
    if (key === ERASE) this.code = this.code.slice(0, -1);
    else if (this.code.length < CODE_LENGTH) this.code += key;
    this.show();
    if (this.code.length === CODE_LENGTH) {
      this.scene.start("Lobby", { matchId: this.code } satisfies LobbyData);
    }
  }

  private show(): void {
    this.display.setText([...this.code.padEnd(CODE_LENGTH, "–")].join(" "));
  }
}
