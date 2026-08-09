import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const store = vi.hoisted(() => ({ games: new Map<string, any>(), nextId: 1 }));

vi.mock("./db", () => ({
  createGame: vi.fn(async (input: any) => {
    const game = {
      id: store.nextId++,
      blackSeat: null,
      result: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...input,
    };
    store.games.set(game.code, game);
    return game;
  }),
  getGameByCode: vi.fn(async (code: string) => store.games.get(code)),
  claimBlackSeat: vi.fn(async (code: string, seatKey: string) => {
    const game = store.games.get(code);
    if (!game || game.blackSeat) return false;
    game.blackSeat = seatKey;
    game.status = "active";
    return true;
  }),
  saveGamePosition: vi.fn(async (input: any) => {
    const game = [...store.games.values()].find((entry) => entry.id === input.id);
    if (!game || game.positionVersion !== input.expectedVersion) return false;
    Object.assign(game, {
      fen: input.fen,
      moveHistory: input.moveHistory,
      turn: input.turn,
      status: input.status,
      result: input.result,
      positionVersion: input.expectedVersion + 1,
      updatedAt: new Date(),
    });
    return true;
  }),
}));

import { appRouter } from "./routers";

describe("game lifecycle", () => {
  beforeEach(() => {
    store.games.clear();
    store.nextId = 1;
  });

  it("creates a room, claims the opponent seat, and persists a legal move", async () => {
    const caller = appRouter.createCaller({} as TrpcContext);
    const created = await caller.game.create();

    expect(created).toMatchObject({ status: "waiting", playerColor: "white", opponentJoined: false });
    expect(created.accessToken).toHaveLength(32);

    const joined = await caller.game.join({ code: created.code });
    expect(joined).toMatchObject({ status: "active", playerColor: "black", opponentJoined: true });
    expect(joined.accessToken).toHaveLength(32);

    const afterMove = await caller.game.move({
      code: created.code,
      accessToken: created.accessToken,
      from: "e2",
      to: "e4",
      promotion: "q",
    });

    expect(afterMove).toMatchObject({ turn: "black", status: "active", positionVersion: 1 });
    expect(afterMove.moveHistory).toEqual([{ san: "e4", from: "e2", to: "e4", color: "white", moveNumber: 1 }]);

    const spectatorState = await caller.game.get({ code: created.code });
    expect(spectatorState).toMatchObject({ turn: "black", playerColor: "spectator", positionVersion: 1 });
  });

  it("creates a distinct shareable room for a rematch", async () => {
    const caller = appRouter.createCaller({} as TrpcContext);
    const first = await caller.game.create();
    const rematch = await caller.game.rematch();

    expect(rematch.code).not.toBe(first.code);
    expect(rematch).toMatchObject({ status: "waiting", playerColor: "white", opponentJoined: false });
  });
});
