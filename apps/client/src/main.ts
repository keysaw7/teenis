import * as Phaser from "phaser";
import "@fontsource/fredoka/latin-700.css";
import { JoinScene } from "./scenes/JoinScene.ts";
import { LobbyScene } from "./scenes/LobbyScene.ts";
import { MatchScene } from "./scenes/MatchScene.ts";
import { MenuScene } from "./scenes/MenuScene.ts";
import { FONT } from "./theme.ts";
import { WORLD_VIEW } from "./view/screen.ts";

// Phaser dessine les textes une fois pour toutes : la police doit être prête avant.
// Si elle ne charge pas, le jeu démarre avec la police du téléphone.
await document.fonts.load(`700 40px ${FONT}`).catch(() => []);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#15144f",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: WORLD_VIEW.width,
    height: WORLD_VIEW.height,
  },
  // Joystick, saut et tir en même temps, plus un doigt de marge.
  input: { activePointers: 4 },
  scene: [MenuScene, JoinScene, LobbyScene, MatchScene],
});

// Accès depuis la console du navigateur, en développement seulement.
if (import.meta.env.DEV) Object.assign(window, { game });
