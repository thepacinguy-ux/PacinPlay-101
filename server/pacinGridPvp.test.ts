import { describe, expect, it } from "vitest";
import { evaluatePacinGrid, type GridMark } from "@shared/miniGames";

describe("PacinGrid Local PvP & Customization Engine", () => {
  it("evaluates horizontal X wins correctly", () => {
    const board: Array<GridMark | null> = [
      "X", "X", "X",
      null, "O", null,
      null, null, "O"
    ];
    expect(evaluatePacinGrid(board)).toBe("X");
  });

  it("evaluates diagonal O wins correctly", () => {
    const board: Array<GridMark | null> = [
      "O", "X", "X",
      null, "O", null,
      null, "X", "O"
    ];
    expect(evaluatePacinGrid(board)).toBe("O");
  });

  it("evaluates gridlock draw correctly", () => {
    const board: Array<GridMark | null> = [
      "X", "O", "X",
      "X", "O", "O",
      "O", "X", "X"
    ];
    expect(evaluatePacinGrid(board)).toBe("Gridlock");
  });
});
