/** 0 = orange, à gauche du filet (x négatif). 1 = bleu, à droite. */
export type Side = 0 | 1;

export interface PlayerInput {
  /** Direction du stick, de -1 à 1. Au moment de la frappe, elle vise aussi. */
  moveX: number;
  /** Positif vers le spectateur (bas de l'écran). */
  moveZ: number;
  /** Saute, ou lève le ballon s'il est bas et à portée. */
  jump: boolean;
  /** Frappe : la situation décide du geste. */
  kick: boolean;
}

/** bicycle : retournée, réservée à un ballon qu'on a levé soi-même. */
export type Shot = "kick" | "head" | "smash" | "bicycle";

export interface PlayerState {
  /** Position des pieds. */
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** Temps restant pendant lequel la frappe peut toucher. */
  kickActive: number;
  kickCooldown: number;
  jumpHeld: boolean;
  kickHeld: boolean;
  /** Dernier geste commencé, pour l'animation. */
  gesture: Shot | "lift";
}

export interface BallState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

export type Phase = "serve" | "rally" | "point" | "finished";

/** Pourquoi le point est terminé. */
export type PointReason = "doubleBounce" | "out" | "net" | "lift";

/** Données simples uniquement : l'état doit pouvoir être copié et envoyé sur le réseau. */
export interface GameState {
  tick: number;
  phase: Phase;
  /** Temps écoulé dans la phase. */
  phaseTime: number;
  score: [number, number];
  server: Side;
  firstServer: Side;
  winner: Side | null;
  lastPoint: { side: Side; reason: PointReason } | null;
  players: [PlayerState, PlayerState];
  ball: BallState;
  /** Dernier joueur à avoir frappé. */
  hitter: Side;
  /** Le ballon a déjà rebondi une fois dans le camp du receveur. */
  hasBounced: boolean;
  /** Levées du receveur depuis la dernière frappe. Dès la première, le ballon ne doit plus tomber. */
  lifts: number;
  /** Frappes depuis le service, celui-ci compris. */
  rally: number;
  sinceKick: number;
}

export type GameEvent =
  | { type: "kick"; side: Side; shot: Shot; x: number; y: number; z: number }
  | { type: "lift"; side: Side; x: number; y: number; z: number }
  | { type: "bounce"; x: number; z: number; speed: number }
  | { type: "net" }
  | { type: "point"; side: Side; reason: PointReason }
  | { type: "finished"; winner: Side };
