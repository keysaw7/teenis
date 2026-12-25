import { Room } from "@colyseus/core";
import type { Client } from "@colyseus/core";
import {
  DUEL_ROOM, MSG, NO_INPUT, SNAPSHOT_EVERY, TICK_RATE, createGame, parseInput, step,
} from "@jeumaza/shared";
import type { GameEvent, GameState, InputMessage, Side, SnapshotMessage, WelcomeMessage } from "@jeumaza/shared";

const idleInput = (): InputMessage => ({ ...NO_INPUT, seq: 0 });

/** Un match 1v1. Le serveur calcule tout ; les clients n'envoient que leurs commandes. */
export class DuelRoom extends Room {
  static readonly roomName = DUEL_ROOM;

  override maxClients = 2;
  // Au-delà, le client est déconnecté. Il envoie au plus une commande par tick.
  override maxMessagesPerSecond = TICK_RATE * 2;

  private game: GameState = createGame();
  private readonly sides = new Map<string, Side>();
  private latestInputs: [InputMessage, InputMessage] = [idleInput(), idleInput()];
  private pendingEvents: GameEvent[] = [];

  override async onCreate(): Promise<void> {
    this.onMessage(MSG.input, (client: Client, raw: unknown) => {
      const side = this.sides.get(client.sessionId);
      const input = parseInput(raw);
      if (side === undefined || !input || input.seq <= this.latestInputs[side].seq) return;
      this.latestInputs[side] = input;
    });
    this.setFixedTimestep(() => this.tick(), TICK_RATE);
    // On ne rejoint qu'avec le code : le salon n'apparaît pas dans le matchmaking public.
    await this.setPrivate(true);
  }

  override onJoin(client: Client): void {
    const side: Side = [...this.sides.values()].includes(0) ? 1 : 0;
    this.sides.set(client.sessionId, side);
    client.send(MSG.welcome, { side } satisfies WelcomeMessage);
    if (this.sides.size === 2) {
      this.game = createGame();
      this.pendingEvents = [];
      this.latestInputs = [idleInput(), idleInput()];
    }
  }

  override onLeave(client: Client): void {
    this.sides.delete(client.sessionId);
    this.broadcast(MSG.opponentLeft);
  }

  private tick(): void {
    if (this.sides.size < 2) return;
    this.pendingEvents.push(...step(this.game, this.latestInputs));
    if (this.game.tick % SNAPSHOT_EVERY !== 0) return;
    const snapshot: SnapshotMessage = {
      state: this.game,
      events: this.pendingEvents,
      acks: [this.latestInputs[0].seq, this.latestInputs[1].seq],
    };
    this.broadcast(MSG.snapshot, snapshot);
    this.pendingEvents = [];
  }
}
