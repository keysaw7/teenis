import type * as Phaser from "phaser";
import type { Side } from "@jeumaza/shared";

export const TEAMS = ["orange", "bleu"] as const;
export const SKINS = [
  { id: "classic", name: "Classique", accent: 0xffae42 },
  { id: "eclipse", name: "Éclipse", accent: 0xa39aff },
  { id: "retro", name: "Rétro", accent: 0xffdca2 },
  { id: "volt", name: "Volt", accent: 0x66f5da },
] as const;
export type Skin = (typeof SKINS)[number]["id"];

const STORAGE_KEY = "jeumaza.skins";
export const SKIN_FRAME_SIZE = 240;
const FRAME = { frameWidth: SKIN_FRAME_SIZE, frameHeight: SKIN_FRAME_SIZE };

// Les planches alternatives rassemblent toutes les poses, par lignes de six cases.
export const SKIN_POSE_START = {
  idle: 0, run: 4, kick: 12, smash: 16, head: 20, win: 24, moods: 28,
} as const;

function readSkins(): [Skin, Skin] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (Array.isArray(stored)) {
      return [
        SKINS.find(({ id }) => id === stored[0])?.id ?? "classic",
        SKINS.find(({ id }) => id === stored[1])?.id ?? "classic",
      ];
    }
  } catch { /* Stockage privé ou préférence illisible. */ }
  return ["classic", "classic"];
}

const equipped = readSkins();

export function equippedSkin(side: Side): Skin {
  return equipped[side];
}

export function equipSkin(side: Side, skin: Skin): void {
  equipped[side] = skin;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(equipped));
  } catch { /* Le choix reste disponible pour la session. */ }
}

const textureKey = (side: Side, skin: string) => `skin-${TEAMS[side]}-${skin}`;

/** Planche de cette tenue, ou null pour la tenue classique et les noms inconnus. */
export function skinTexture(side: Side, skin: string): string | null {
  const isKnown = skin !== "classic" && SKINS.some(({ id }) => id === skin);
  return isKnown ? textureKey(side, skin) : null;
}

/** Charge la planche si besoin. En dehors d'un `preload`, il faut lancer le chargement. */
export function loadSkin(scene: Phaser.Scene, side: Side, skin: string): void {
  const key = skinTexture(side, skin);
  if (!key || scene.textures.exists(key)) return;
  scene.load.spritesheet(key, `sprites/skins/${TEAMS[side]}-${skin}.webp`, FRAME);
}

export function preloadEquippedSkins(scene: Phaser.Scene): void {
  for (const side of [0, 1] as const) {
    loadSkin(scene, side, equipped[side]);
    for (const { id } of SKINS) {
      const key = textureKey(side, id);
      // Le menu recrée ses joueurs après le chargement. Libère les tenues retirées.
      if (id !== equipped[side] && scene.textures.exists(key)) scene.textures.remove(key);
    }
  }
}

export function preloadSkinPreviews(scene: Phaser.Scene): void {
  for (const team of TEAMS) {
    const key = `skin-preview-${team}`;
    if (!scene.textures.exists(key)) {
      scene.load.spritesheet(key, `sprites/skins/${team}-apercus.webp`, FRAME);
    }
  }
}
