import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createPopState, createStackState, getDropWinner, movePopAim, moveStack, rotateStack, shootPop, softDropStack } from "@shared/pacinDrop";

describe("PacinDrop engine", () => {
  it("creates a playable stack field and keeps lateral movement bounded", () => {
    const state = createStackState(1);
    expect(state.grid).toHaveLength(20);
    expect(state.grid[0]).toHaveLength(10);
    expect(moveStack(state, -99).piece.x).toBe(state.piece.x);
    expect(moveStack(state, 99).piece.x).toBe(state.piece.x);
    expect(rotateStack(state).piece.matrix.length).toBeGreaterThan(0);
  });

  it("advances stack pieces and exposes scoring state", () => {
    const state = createStackState(2);
    const next = softDropStack(state);
    expect(next.piece.y).toBe(1);
    expect(next.score).toBe(0);
  });

  it("creates a pop field, moves aim, and resolves a shot", () => {
    const state = createPopState(3);
    const aimed = movePopAim(state, 2);
    const shot = shootPop(aimed);
    expect(aimed.aimX).toBeGreaterThan(state.aimX);
    expect(shot.shots).toBe(1);
    expect(shot.score).toBeGreaterThan(0);
  });

  it("returns the best-of-three round leader", () => {
    expect(getDropWinner(120, 90)).toBe("operator");
    expect(getDropWinner(90, 120)).toBe("ai");
    expect(getDropWinner(90, 90)).toBeNull();
  });

  it("keeps the live renderer independent of an unmounted AI canvas", () => {
    const page = readFileSync(resolve(process.cwd(), "client/src/pages/PacinDrop.tsx"), "utf8");
    expect(page).not.toContain("aiCanvasRef");
    expect(page).toContain("const canvas = canvasRef.current;");
  });
});
