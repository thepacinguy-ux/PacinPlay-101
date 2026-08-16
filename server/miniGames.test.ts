import { describe, expect, it } from "vitest";
import { dropPacePointToken, evaluatePacinGrid, getPerimeterHardwareCells, hasPacePointFour } from "@shared/miniGames";

describe("PacinGrid rules", () => {
  it("detects horizontal tactical locks and gridlock", () => {
    expect(evaluatePacinGrid(["X", "X", "X", null, "O", null, null, null, null])).toBe("X");
    expect(evaluatePacinGrid(["X", "O", "X", "O", "X", "O", "O", "X", "O"])).toBe("Gridlock");
  });
});

describe("PacePoint rules", () => {
  it("drops tokens with gravity and detects a four-point alignment", () => {
    let grid = Array.from({ length: 6 }, () => Array<("Operator" | "Saboteur") | null>(7).fill(null));
    for (const column of [0, 1, 2, 3]) {
      const result = dropPacePointToken(grid as any, column, "Operator");
      expect(result).not.toBeNull();
      grid = result!.grid as typeof grid;
      expect(hasPacePointFour(grid as any, result!.row, column, "Operator")).toBe(column === 3);
    }
  });
});

describe("PacinPerimeter rules", () => {
  it("places exactly 17 hidden hardware coordinates", () => {
    const cells = getPerimeterHardwareCells();
    expect(cells.size).toBe(17);
    expect(cells.has(11)).toBe(true);
    expect(cells.has(0)).toBe(false);
  });
});
