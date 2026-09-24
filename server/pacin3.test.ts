import { describe, expect, it } from "vitest";
import { createPacin3State, findPacin3Matches, movePacin3Cursor, resolvePacin3Cascade, selectPacin3 } from "@shared/pacin3";
import { readFileSync } from "node:fs";

describe("Pacin3 match-3 engine", () => {
  it("initializes an 8x8 board without immediate matches", () => {
    let seed = 0;
    const state = createPacin3State(() => { seed = (seed + 1) % 5; return (seed + 0.1) / 5; });
    expect(state.grid).toHaveLength(8);
    expect(state.grid.every((row) => row.length === 8)).toBe(true);
    expect(findPacin3Matches(state.grid)).toHaveLength(0);
  });

  it("wraps the cursor around the board edges", () => {
    const state = createPacin3State(() => 0.2);
    const moved = movePacin3Cursor({ ...state, cursor: { x: 0, y: 0 } }, -1, -1);
    expect(moved.cursor).toEqual({ x: 7, y: 7 });
  });

  it("reselects on a non-adjacent target without changing the grid", () => {
    const state = createPacin3State(() => 0.2);
    const selected = selectPacin3({ ...state, cursor: { x: 0, y: 0 } });
    const reselected = selectPacin3({ ...selected, cursor: { x: 3, y: 3 } });
    expect(reselected.lastMoveAccepted).toBeNull();
    expect(reselected.selected).toEqual({ x: 3, y: 3 });
    expect(reselected.grid).toEqual(state.grid);
  });

  it("accepts a matching adjacent swap and scores the resolved cascade", () => {
    const grid = Array.from({ length: 8 }, (_, y) => Array.from({ length: 8 }, (_, x) => ((x + y) % 5) + 1));
    grid[0] = [1, 1, 2, 1, 3, 4, 5, 2];
    const state = { ...createPacin3State(() => 0.2), grid, cursor: { x: 2, y: 0 } };
    const selected = selectPacin3(state);
    const accepted = selectPacin3({ ...selected, cursor: { x: 3, y: 0 } });
    expect(accepted.lastMoveAccepted).toBe(true);
    expect(accepted.score).toBeGreaterThan(0);
    expect(accepted.lastMatches.length).toBeGreaterThanOrEqual(3);
  });

  it("resolves matches, applies gravity, and refills empty cells", () => {
    const grid = Array.from({ length: 8 }, () => Array(8).fill(1));
    const resolved = resolvePacin3Cascade(grid, () => 0.1);
    expect(resolved.score).toBeGreaterThan(0);
    expect(resolved.grid.every((row) => row.every((gem) => gem >= 1 && gem <= 5))).toBe(true);
    expect(resolved.cascades).toBeGreaterThan(0);
  });

  it("exposes direct touch play, reset, BGM, and sound-safe controls", () => {
    const page = readFileSync(new URL("../client/src/pages/Pacin3.tsx", import.meta.url), "utf8");
    const css = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(page).toContain("handleCanvasPointer");
    expect(page).toContain("onPointerDown={handleCanvasPointer}");
    expect(page).toContain("BGM:");
    expect(page).toContain("Enable global sound before starting Pacin3 BGM.");
    expect(css).toContain(".pacin3-canvas { touch-action: none; cursor: pointer; }");
  });
  it("exposes Candy Crush-style draggable bubble interactions", () => {
    const page = readFileSync(new URL("../client/src/pages/Pacin3.tsx", import.meta.url), "utf8");
    expect(page).toContain("dragStartRef");
    expect(page).toContain("setPointerCapture");
    expect(page).toContain("onPointerUp={handleCanvasPointerUp}");
    expect(page).toContain("draggable match 3 board");
  });
});
