import { Client } from "@colyseus/sdk";
import { afterAll, beforeAll, expect, it } from "vitest";
import { DUEL_ROOM, MSG, PLAYER } from "@jeumaza/shared";
import type { SnapshotMessage, WelcomeMessage } from "@jeumaza/shared";
import { createServer } from "../src/server.ts";

const PORT = 25670;
const server = createServer();

beforeAll(() => server.listen(PORT));
afterAll(() => server.gracefullyShutdown(false));

it("deux joueurs se rejoignent par code et le serveur fait tourner le match", async () => {
  const url = `http://localhost:${PORT}`;
  const host = await new Client(url).create(DUEL_ROOM);
  const hostWelcome = new Promise<WelcomeMessage>((ok) => host.onMessage(MSG.welcome, ok));
  let last: SnapshotMessage | undefined;
  host.onMessage(MSG.snapshot, (message: SnapshotMessage) => (last = message));
  const opponentLeft = new Promise<void>((ok) => host.onMessage(MSG.opponentLeft, () => ok()));

  const guest = await new Client(url).joinById(host.roomId);
  guest.onMessage(MSG.snapshot, () => {});
  guest.onMessage(MSG.opponentLeft, () => {});
  const guestWelcome = new Promise<WelcomeMessage>((ok) => guest.onMessage(MSG.welcome, ok));
  expect((await hostWelcome).side).toBe(0);
  expect((await guestWelcome).side).toBe(1);

  await expect(new Client(url).joinById(host.roomId)).rejects.toThrow();

  guest.send(MSG.input, { seq: 1, moveX: "triche", moveZ: 0, jump: false, kick: false });
  guest.send(MSG.input, { seq: 2, moveX: -1, moveZ: 0, jump: false, kick: false });
  const start = PLAYER.spawnX;
  await expect
    .poll(() => last?.state.players[1].x ?? start, { timeout: 4000 })
    .toBeLessThan(start - 50);
  expect(last?.acks).toEqual([0, 2]);
  expect(last?.state.players[1].x).toBeGreaterThan(0);

  await guest.leave();
  await opponentLeft;
  await host.leave();
}, 15_000);
