import * as Phaser from "phaser";

/** Zone de jeu, toujours visible en entier, au format d'un iPhone à l'horizontale (19,5:9). */
export const WORLD_VIEW = { width: 1920, height: 886 } as const;

/** Formats acceptés, du plus carré au plus allongé. Au-delà, des bandes apparaissent. */
const MIN_RATIO = 1.3;
const MAX_RATIO = 2.4;
/** Sur un écran plus haut, la place en plus va surtout en bas, sous les pouces. */
const TOP_SHARE = 0.3;

/** Bords réels de l'écran dans le repère de la zone de jeu. */
export interface ScreenEdges {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Taille à donner au jeu pour remplir un écran sans rien couper ni déformer. */
export function gameSize(width: number, height: number): { width: number; height: number } {
  const ratio = Phaser.Math.Clamp(width / Math.max(1, height), MIN_RATIO, MAX_RATIO);
  return {
    width: Math.round(Math.max(WORLD_VIEW.width, WORLD_VIEW.height * ratio)),
    height: Math.round(Math.max(WORLD_VIEW.height, WORLD_VIEW.width / ratio)),
  };
}

/**
 * App installée sur iPhone et tenue droite : iOS retire la barre de l'heure de la hauteur
 * annoncée, alors que l'app occupe tout l'écran. On rend au jeu la vraie hauteur.
 */
export function fixInstalledHeight(): void {
  if (!("standalone" in navigator) || navigator.standalone !== true) return;
  const update = () => {
    const missing = screen.height - innerHeight;
    // Couché, ou en fenêtre sur iPad, les largeurs diffèrent : la hauteur annoncée est la bonne.
    const isShort = innerWidth === screen.width && missing > 0 && missing < 100;
    const { style } = document.documentElement;
    if (isShort) style.setProperty("--app-height", `${screen.height}px`);
    else style.removeProperty("--app-height");
  };
  update();
  addEventListener("resize", update);
}

/** Garde le jeu à la taille de l'écran, y compris quand le téléphone tourne. */
export function fillScreen(game: Phaser.Game, parent: HTMLElement): void {
  const fit = () => {
    const { clientWidth, clientHeight } = parent;
    if (!clientWidth || !clientHeight) return;
    const { width, height } = gameSize(clientWidth, clientHeight);
    game.scale.setGameSize(width, height);
    game.scale.setZoom(Math.min(clientWidth / width, clientHeight / height));
  };
  new ResizeObserver(fit).observe(parent);
  // Du portrait au paysage, le jeu peut garder sa taille : seule sa rotation change.
  matchMedia("(orientation: portrait)").addEventListener("change", fit);
}

/** Place des éléments par rapport aux bords, maintenant et à chaque changement de taille. */
export function onScreen(scene: Phaser.Scene, place: (edges: ScreenEdges) => void): void {
  const update = () => {
    const { width, height } = scene.scale.gameSize;
    const left = (WORLD_VIEW.width - width) / 2;
    const top = (WORLD_VIEW.height - height) * TOP_SHARE;
    place({ left, right: left + width, top, bottom: top + height });
  };
  update();
  scene.scale.on(Phaser.Scale.Events.RESIZE, update);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, update);
  });
}
