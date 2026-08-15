import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { getAIMove, getSuggestedNextMoves, OPPONENTS, type OpponentId } from "../shared/aiEngine";

const opponentIds = Object.keys(OPPONENTS) as OpponentId[];

describe("offline practice engine", () => {
  it("keeps the 10-opponent roster available in the browser-safe engine", () => {
    const board = new Chess();
    expect(opponentIds).toEqual(["demmy", "ohelle", "ryegee", "kaygee", "jalissagee", "ayegee", "onyx", "electrojen", "daylynn", "tee"]);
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


describe("suggested next moves", () => {
  it("marks capture candidates separately from quiet moves", () => {
    const suggestions = getSuggestedNextMoves("r3k2r/ppp2ppp/2n5/3q4/3P4/2N5/PPP2PPP/R3K2R w KQkq - 0 1");
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.some((suggestion) => suggestion.isCapture)).toBe(true);
    expect(suggestions.every((suggestion) => suggestion.san.length > 0 && suggestion.reason.length > 0)).toBe(true);
  });
});
