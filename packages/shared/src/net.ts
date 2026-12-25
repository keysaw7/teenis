import { clampMove } from "./simulation.ts";
import type { GameEvent, GameState, PlayerInput, Side } from "./types.ts";

export const DUEL_ROOM = "duel";
export const DEFAULT_SERVER_PORT = 2567;
/** Un état envoyé tous les 3 ticks, soit 20 fois par seconde. */
export const SNAPSHOT_EVERY = 3;

/** Noms des messages. Client vers serveur : input. Serveur vers client : les autres. */
export const MSG = {
  input: "input",
  welcome: "welcome",
  snapshot: "snapshot",
  opponentLeft: "opponentLeft",
} as const;

export interface InputMessage extends PlayerInput {
  /** Numéro croissant, renvoyé dans `acks` pour la future prédiction côté client. */
  seq: number;
}

export interface WelcomeMessage {
  side: Side;
}

export interface SnapshotMessage {
  state: GameState;
  events: GameEvent[];
  acks: [number, number];
}

/** Ne fait jamais confiance au client : renvoie null si le message est invalide. */
export function parseInput(raw: unknown): InputMessage | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { seq, moveX, moveZ, jump, kick } = raw as Record<string, unknown>;
  if (typeof seq !== "number" || !Number.isSafeInteger(seq) || seq < 0) return null;
  if (typeof moveX !== "number" || !Number.isFinite(moveX)) return null;
  if (typeof moveZ !== "number" || !Number.isFinite(moveZ)) return null;
  if (typeof jump !== "boolean" || typeof kick !== "boolean") return null;
  const move = clampMove(moveX, moveZ);
  return { seq, moveX: move.x, moveZ: move.z, jump, kick };
}
