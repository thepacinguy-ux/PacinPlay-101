import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { evaluatePosition, makeStoredMove, moveFromFen } from "./chessEngine";

describe("chessEngine", () => {
  it("applies a legal move and records its algebraic notation", () => {
    const initial = new Chess();
    const { move, next } = moveFromFen(initial.fen(), "e2", "e4");

    expect(move.san).toBe("e4");
    expect(next.turn()).toBe("b");
    expect(makeStoredMove(move, 0)).toMatchObject({
      san: "e4",
      color: "white",
      moveNumber: 1,
    });
  });

  it("rejects illegal moves", () => {
    const initial = new Chess();
    expect(() => moveFromFen(initial.fen(), "e2", "e5")).toThrow();
  });

  it("identifies checkmate and announces the winner", () => {
    const checkmatedWhite = new Chess("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1");
    expect(evaluatePosition(checkmatedWhite, true)).toMatchObject({
      status: "checkmate",
      isCheck: true,
      result: "White wins by checkmate",
    });
  });
});
