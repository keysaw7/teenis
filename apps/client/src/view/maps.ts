import type * as Phaser from "phaser";
import { DEFAULT_MAP } from "@jeumaza/shared";

/** Décors au choix. Le terrain a les mêmes dimensions partout : seul l'habillage change. */
export const MAPS = [
  { id: "stade", name: "Stade" },
  { id: "plage", name: "Plage" },
  { id: "toits", name: "Toits" },
  { id: "jungle", name: "Jungle" },
  { id: "banquise", name: "Banquise" },
  { id: "espace", name: "Espace" },
] as const;

const LAYERS = ["decor", "court", "filet", "poteau"] as const;
export type Layer = (typeof LAYERS)[number];
/** Le stade est chargé au démarrage et sert de secours. */
const DEFAULT_KEYS: Record<Layer, string> = {
  decor: "stade", court: "court", filet: "filet", poteau: "poteau",
};
const STORAGE_KEY = "jeumaza.map";

const layerKey = (map: string, layer: Layer) => `map-${map}-${layer}`;
export const ambienceKey = (map: string) => `ambiance-${map}`;
export const previewKey = (map: string) => `map-${map}-apercu`;
const isExtra = (map: string) => map !== DEFAULT_MAP && MAPS.some(({ id }) => id === map);

let chosen: string | null = null;

/** Dernière map choisie sur ce téléphone. */
export function chosenMap(): string {
  if (chosen === null) {
    try {
      chosen = localStorage.getItem(STORAGE_KEY);
    } catch { /* Stockage privé indisponible. */ }
    chosen = MAPS.find(({ id }) => id === chosen)?.id ?? DEFAULT_MAP;
  }
  return chosen;
}

export function chooseMap(map: string): void {
  chosen = map;
  try {
    localStorage.setItem(STORAGE_KEY, map);
  } catch { /* Le choix reste disponible pour la session. */ }
}

/** Vrai si la map peut s'afficher. Une map inconnue s'affiche comme le stade. */
export const isMapReady = (scene: Phaser.Scene, map: string): boolean =>
  !isExtra(map) || LAYERS.every((layer) => scene.textures.exists(layerKey(map, layer)));

/** Image d'un calque, ou celle du stade tant que la map n'est pas complète. */
export function mapTexture(scene: Phaser.Scene, map: string, layer: Layer): string {
  return isExtra(map) && isMapReady(scene, map) ? layerKey(map, layer) : DEFAULT_KEYS[layer];
}

/** Charge la map puis appelle `onDone`, même si un fichier manque. */
export function loadMap(scene: Phaser.Scene, map: string, onDone: () => void): void {
  if (isMapReady(scene, map)) {
    onDone();
    return;
  }
  for (const layer of LAYERS) {
    const key = layerKey(map, layer);
    if (!scene.textures.exists(key)) scene.load.image(key, `sprites/maps/${map}-${layer}.webp`);
  }
  const ambience = ambienceKey(map);
  if (!scene.cache.audio.exists(ambience)) scene.load.audio(ambience, `audio/${ambience}.mp3`);
  scene.load.once("complete", onDone);
  scene.load.start();
}

/** Libère les maps qui ne servent plus : chacune occupe beaucoup de mémoire. */
export function unloadMaps(scene: Phaser.Scene): void {
  for (const { id } of MAPS) {
    if (!isExtra(id)) continue;
    for (const layer of LAYERS) {
      const key = layerKey(id, layer);
      if (scene.textures.exists(key)) scene.textures.remove(key);
    }
    scene.cache.audio.remove(ambienceKey(id));
  }
}

export function preloadPreviews(scene: Phaser.Scene): void {
  for (const { id } of MAPS) {
    if (!scene.textures.exists(previewKey(id))) {
      scene.load.image(previewKey(id), `sprites/maps/${id}-apercu.webp`);
    }
  }
}
