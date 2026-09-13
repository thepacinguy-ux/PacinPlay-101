import { describe, expect, it } from "vitest";
import { createPacinGraphPuzzle, findPacinGraphConflicts, getPacinGraphHint, isPacinGraphSolved, PACINGRAPH_REMOVALS, setPacinGraphValue } from "@shared/pacinGraph";

describe("PacinGraph Sudoku engine", () => {
  it("creates valid difficulty-specific boards with a complete solution", () => {
    for (const difficulty of ["easy", "medium", "hard"] as const) {
      const puzzle = createPacinGraphPuzzle(difficulty, () => 0.37);
      expect(puzzle.solution).toHaveLength(81);
      expect(puzzle.current.filter((value) => value === 0)).toHaveLength(PACINGRAPH_REMOVALS[difficulty]);
      expect(findPacinGraphConflicts(puzzle.solution).size).toBe(0);
      expect(puzzle.fixed.filter(Boolean)).toHaveLength(81 - PACINGRAPH_REMOVALS[difficulty]);
    }
  });

  it("protects fixed cells and allows editable values or clearing", () => {
    const puzzle = createPacinGraphPuzzle("easy", () => 0.21);
    const fixedIndex = puzzle.fixed.findIndex(Boolean);
    const emptyIndex = puzzle.fixed.findIndex((fixed) => !fixed);
    expect(setPacinGraphValue(puzzle, fixedIndex, 9).accepted).toBe(false);
    expect(setPacinGraphValue(puzzle, emptyIndex, 4).accepted).toBe(true);
    expect(setPacinGraphValue(puzzle, emptyIndex, 0).accepted).toBe(true);
  });

  it("detects row conflicts and provides a hint", () => {
    const puzzle = createPacinGraphPuzzle("medium", () => 0.48);
    const emptyIndex = puzzle.current.findIndex((value) => value === 0);
    const hint = getPacinGraphHint(puzzle);
    expect(hint).toEqual({ index: emptyIndex, value: puzzle.solution[emptyIndex] });
    const conflicting = [...puzzle.current];
    const rowStart = Math.floor(emptyIndex / 9) * 9;
    conflicting[emptyIndex] = conflicting.find((value, index) => index !== emptyIndex && Math.floor(index / 9) === Math.floor(emptyIndex / 9) && value !== 0) ?? 1;
    expect(findPacinGraphConflicts(conflicting).size).toBeGreaterThan(0);
    expect(isPacinGraphSolved({ ...puzzle, current: puzzle.solution })).toBe(true);
    expect(rowStart).toBeGreaterThanOrEqual(0);
  });
});

  it("supports compact world boards with size-aware removals and solved checks", () => {
    for (const size of [4, 6] as const) {
      const puzzle = createPacinGraphPuzzle("easy", () => 0.31, size);
      expect(puzzle.size).toBe(size);
      expect(puzzle.solution).toHaveLength(size * size);
      expect(puzzle.current.filter((value) => value === 0)).toHaveLength(size === 4 ? 4 : 10);
      expect(findPacinGraphConflicts(puzzle.solution, size).size).toBe(0);
      expect(isPacinGraphSolved({ ...puzzle, current: puzzle.solution })).toBe(true);
    }
  });
