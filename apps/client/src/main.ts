import * as Phaser from "phaser";
import "@fontsource/fredoka/latin-700.css";
import { JoinScene } from "./scenes/JoinScene.ts";
import { LobbyScene } from "./scenes/LobbyScene.ts";
import { MapsScene } from "./scenes/MapsScene.ts";
import { MatchScene } from "./scenes/MatchScene.ts";
import { MenuScene } from "./scenes/MenuScene.ts";
import { SkinsScene } from "./scenes/SkinsScene.ts";
import { FONT } from "./theme.ts";
import { fillScreen, gameSize } from "./view/screen.ts";

// Phaser dessine les textes une fois pour toutes : la police doit être prête avant.
// Si elle ne charge pas, le jeu démarre avec la police du téléphone.
await document.fonts.load(`700 40px ${FONT}`).catch(() => []);

const parent = document.getElementById("game")!;
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent,
  backgroundColor: "#15144f",
  scale: {
    // `fillScreen` règle la taille : Phaser se tromperait quand le jeu est tourné en CSS.
    mode: Phaser.Scale.NONE,
    ...gameSize(parent.clientWidth, parent.clientHeight),
  },
  // Joystick, saut et tir en même temps, plus un doigt de marge.
  input: { activePointers: 4 },
  scene: [MenuScene, JoinScene, LobbyScene, SkinsScene, MapsScene, MatchScene],
});

fillScreen(game, parent);

// Accès depuis la console du navigateur, en développement seulement.
if (import.meta.env.DEV) Object.assign(window, { game });
