import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { getAIMove, OPPONENTS, type OpponentId } from "../shared/aiEngine";

const opponentIds = Object.keys(OPPONENTS) as OpponentId[];

describe("offline practice engine", () => {
  it("keeps the requested eight-opponent roster available in the browser-safe engine", () => {
    expect(opponentIds).toEqual(["demmy", "whistlekid", "ryegee", "jalissagee", "kaygee", "ayegee", "onyx", "vex"]);
  });

  it.each(opponentIds)("generates a legal local reply for %s", (opponentId) => {
    const board = new Chess();
    board.move({ from: "e2", to: "e4" });
    const aiMove = getAIMove(board, opponentId);
    const played = board.move({ from: aiMove.from, to: aiMove.to, promotion: aiMove.promotion ?? "q" });

    expect(played.color).toBe("b");
    expect(board.history()).toHaveLength(2);
    expect(board.isGameOver()).toBe(false);
  });
});
