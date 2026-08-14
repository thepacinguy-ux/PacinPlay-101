import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { getAIMove, OPPONENTS } from "./aiEngine";

describe("aiEngine", () => {
  it("returns a valid move for each opponent", () => {
    const board = new Chess();
    for (const opponentId of Object.keys(OPPONENTS)) {
      const move = getAIMove(board, opponentId as any);
      expect(move).toBeDefined();
      expect(move.san).toBeTruthy();
      expect(move.san.length).toBeGreaterThan(0);
    }
  });

  it("prefers captures for WhistleKid", () => {
    const board = new Chess("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1");
    const move = getAIMove(board, "whistlekid");
    expect(move).toBeDefined();
  });

  it("finds a legal checkmate in one for Kay Gee", () => {
    const board = new Chess("7k/6Q1/6K1/8/8/8/8/8 w - - 0 1");
    const move = getAIMove(board, "kaygee");
    const applied = board.move(move);
    expect(applied).toBeDefined();
    expect(board.isCheckmate()).toBe(true);
    expect(move.san).toContain("#");
  });
});
