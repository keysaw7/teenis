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
const SKIN_POSE_START = {
  idle: 0, run: 4, kick: 12, smash: 16, head: 20, win: 24, moods: 28,
} as const;
/** La levée et la retournée sont dans une seconde planche, par lignes de quatre cases. */
const SKIN_MOVE_START = { lift: 0, bicycle: 4 } as const;

export type Pose = keyof typeof SKIN_POSE_START | keyof typeof SKIN_MOVE_START;
export const POSES = [...Object.keys(SKIN_POSE_START), ...Object.keys(SKIN_MOVE_START)] as Pose[];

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

const movesKey = (side: Side, skin: string) => `${textureKey(side, skin)}-moves`;
const hasSheets = (skin: string) => skin !== "classic" && SKINS.some(({ id }) => id === skin);

/** Image de cette pose, ou null pour la tenue classique, inconnue ou pas encore chargée. */
export function skinFrame(
  scene: Phaser.Scene, side: Side, skin: string, pose: Pose, frame: number,
): { key: string; frame: number } | null {
  const key = textureKey(side, skin);
  const moves = movesKey(side, skin);
  if (!hasSheets(skin) || !scene.textures.exists(key) || !scene.textures.exists(moves)) return null;
  return pose === "lift" || pose === "bicycle"
    ? { key: moves, frame: SKIN_MOVE_START[pose] + frame }
    : { key, frame: SKIN_POSE_START[pose] + frame };
}

/** Charge les deux planches si besoin. En dehors d'un `preload`, il faut lancer le chargement. */
export function loadSkin(scene: Phaser.Scene, side: Side, skin: string): void {
  if (!hasSheets(skin)) return;
  const file = `sprites/skins/${TEAMS[side]}-${skin}`;
  const key = textureKey(side, skin);
  const moves = movesKey(side, skin);
  if (!scene.textures.exists(key)) scene.load.spritesheet(key, `${file}.webp`, FRAME);
  if (!scene.textures.exists(moves)) scene.load.spritesheet(moves, `${file}-moves.webp`, FRAME);
}

export function preloadEquippedSkins(scene: Phaser.Scene): void {
  for (const side of [0, 1] as const) {
    loadSkin(scene, side, equipped[side]);
    for (const { id } of SKINS) {
      if (id === equipped[side]) continue;
      // Le menu recrée ses joueurs après le chargement. Libère les tenues retirées.
      for (const key of [textureKey(side, id), movesKey(side, id)]) {
        if (scene.textures.exists(key)) scene.textures.remove(key);
      }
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
