import { clampMove } from "./simulation.ts";
import type { GameEvent, GameState, PlayerInput, Side } from "./types.ts";

export const DUEL_ROOM = "duel";
/** Un match se rejoint avec un code à 4 chiffres, facile à dicter. */
export const CODE_LENGTH = 4;
export const DEFAULT_SERVER_PORT = 2567;
/** Un état envoyé tous les 3 ticks, soit 20 fois par seconde. */
export const SNAPSHOT_EVERY = 3;

/** Commandes en attente visées côté serveur : elles absorbent les à-coups du réseau. */
export const TARGET_BUFFER = 2;
/** Commandes acceptées dans un seul message. */
const MAX_BATCH = 12;

/** Noms des messages. Client vers serveur : ready, inputs et rematch. Serveur vers client : les autres. */
export const MSG = {
  /** Le joueur écoute : le serveur peut lui envoyer l'état du match. */
  ready: "ready",
  inputs: "inputs",
  rematch: "rematch",
  welcome: "welcome",
  status: "status",
  snapshot: "snapshot",
} as const;

/** La commande d'un tick. */
export interface InputMessage extends PlayerInput {
  /** Numéro croissant, renvoyé dans `acks` une fois la commande jouée. */
  seq: number;
}

export interface WelcomeMessage {
  side: Side;
}

/** waiting : il manque un joueur. paused : un joueur a perdu la connexion. left : il est parti. */
export type RoomPhase = "waiting" | "countdown" | "playing" | "paused" | "finished" | "left";

export interface StatusMessage {
  phase: RoomPhase;
  /** Change à chaque revanche. */
  game: number;
  /** Secondes avant le début ou la reprise. */
  countdown: number;
  rematch: [boolean, boolean];
}

export interface TimedEvent {
  tick: number;
  event: GameEvent;
}

export interface SnapshotMessage {
  state: GameState;
  events: TimedEvent[];
  /** Dernière commande jouée de chaque joueur. */
  acks: [number, number];
  inputs: [PlayerInput, PlayerInput];
  /** Commandes reçues mais pas encore jouées. */
  buffered: [number, number];
}

/** Ne fait jamais confiance au client : renvoie null si le message est invalide. */
export function parseInput(raw: unknown): InputMessage | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { seq, moveX, moveZ, jump, kick, head } = raw as Record<string, unknown>;
  if (typeof seq !== "number" || !Number.isSafeInteger(seq) || seq < 0) return null;
  if (typeof moveX !== "number" || !Number.isFinite(moveX)) return null;
  if (typeof moveZ !== "number" || !Number.isFinite(moveZ)) return null;
  if (typeof jump !== "boolean" || typeof kick !== "boolean") return null;
  const move = clampMove(moveX, moveZ);
  return { seq, moveX: move.x, moveZ: move.z, jump, kick, head: head === true };
}

/** Les commandes valides d'un message, dans l'ordre reçu. */
export function parseInputs(raw: unknown): InputMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_BATCH).map(parseInput).filter((input) => input !== null);
}
