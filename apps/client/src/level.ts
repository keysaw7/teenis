import { BOT_LEVELS } from "@jeumaza/shared";
import type { BotLevel } from "@jeumaza/shared";

const STORAGE_KEY = "jeumaza.level";

export const LEVEL_NAMES: Record<BotLevel, string> = {
  easy: "Facile", medium: "Moyen", hard: "Difficile",
};

let chosen: BotLevel | null = null;

/** Dernier niveau du bot choisi sur ce téléphone. */
export function chosenLevel(): BotLevel {
  if (chosen === null) {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch { /* Stockage privé indisponible. */ }
    chosen = BOT_LEVELS.find((level) => level === saved) ?? "medium";
  }
  return chosen;
}

export function chooseLevel(level: BotLevel): void {
  chosen = level;
  try {
    localStorage.setItem(STORAGE_KEY, level);
  } catch { /* Le choix reste disponible pour la session. */ }
}
