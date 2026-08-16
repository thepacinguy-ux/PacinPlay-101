import { describe, it, expect } from "vitest";
import { PacinGridAI, evaluatePacinGrid } from "../shared/miniGames";

describe("PacinGrid Advanced AI Engine", () => {
  it("Demmy blocks an immediate opponent win", () => {
    const ai = new PacinGridAI();
    // X X null
    // O null null
    // null null null
    const board = ["X", "X", null, "O", null, null, null, null, null];
    const move = ai.executeAIOperation(board, "Demmy");
    expect(move).toBe(2); // Demmy must block at index 2
  });

  it("Tee plays minimax to secure an immediate win", () => {
    const ai = new PacinGridAI();
    // O O null
    // X X null
    // null null null
    const board = ["O", "O", null, "X", "X", null, null, null, null];
    const move = ai.executeAIOperation(board, "Tee");
    expect(move).toBe(2); // Tee secures the win at index 2
  });

  it("Evaluates grid wins correctly", () => {
    const boardX = ["X", "X", "X", null, "O", null, "O", null, null];
    expect(evaluatePacinGrid(boardX)).toBe("X");
  });
});
