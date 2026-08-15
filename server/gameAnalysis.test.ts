import { describe, expect, it } from "vitest";
import { analyzeGameplay } from "./gameAnalysis";
import type { StoredMove } from "./chessEngine";

const sampleMoves: StoredMove[] = [
  { san: "e4", from: "e2", to: "e4", color: "white", moveNumber: 1 },
  { san: "e5", from: "e7", to: "e5", color: "black", moveNumber: 1 },
  { san: "Nf3", from: "g1", to: "f3", color: "white", moveNumber: 2 },
  { san: "Nc6", from: "b8", to: "c6", color: "black", moveNumber: 2 },
  { san: "Bc4", from: "f1", to: "c4", color: "white", moveNumber: 3 },
  { san: "Nf6", from: "g8", to: "f6", color: "black", moveNumber: 3 },
  { san: "Bxf7+", from: "c4", to: "f7", color: "white", moveNumber: 4 },
];

describe("post-game analysis", () => {
  it("returns varied, non-duplicated coaching sections", () => {
    const analysis = analyzeGameplay(sampleMoves, "white", "White wins by checkmate", "demmy");

    expect(analysis.summary).not.toContain("Brilliant victory");
    expect(analysis.improvements).toHaveLength(3);
    expect(analysis.successes).toHaveLength(4);
    expect(new Set(analysis.improvements).size).toBe(3);
    expect(new Set(analysis.successes).size).toBe(4);
    expect(analysis.improvements.join(" ")).toMatch(/develop|king|forcing|review|practice/i);
  });

  it("changes the report framing for a checkmate loss", () => {
    const analysis = analyzeGameplay(sampleMoves, "white", "Black wins by checkmate", "electojen");

    expect(analysis.summary).toContain("Electro Jen");
    expect(analysis.summary).toContain("checkmate");
    expect(analysis.summary).not.toBe(analyzeGameplay(sampleMoves, "white", "White wins by checkmate", "demmy").summary);
  });
});
