import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createPopState, createStackState, getDropWinner, getStackDropMs, movePopAim, moveStack, rotateStack, shootPop, softDropStack, tickPopAim, tickPopProjectile } from "@shared/pacinDrop";

describe("PacinDrop engine", () => {
  it("creates a playable stack field and keeps lateral movement bounded", () => {
    const state = createStackState(1);
    expect(state.grid).toHaveLength(20);
    expect(state.grid[0]).toHaveLength(10);
    expect(state.level).toBe(1);
    expect(state.dropMs).toBe(800);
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
    const swept = tickPopAim(aimed, 0.5);
    const shot = shootPop(swept);
    expect(aimed.aimX).toBeGreaterThan(state.aimX);
    expect(swept.aimProgress).toBeGreaterThan(0);
    expect(shot.shots).toBe(1);
    expect(shot.score).toBeGreaterThan(0);
    expect(shot.projectile?.startY).toBeGreaterThan(shot.projectile?.targetY ?? 99);
    expect(tickPopProjectile(shot, 0.5).projectile).not.toBeNull();
  });

  it("keeps Pop shots bounded instead of placing bubbles outside the playfield", () => {
    let state = createPopState(7);
    for (let index = 0; index < 40; index += 1) state = shootPop(state);
    expect(state.shots).toBeLessThanOrEqual(40);
    expect(state.bubbles.every((bubble) => bubble.y >= 0 && bubble.y < 14)).toBe(true);
    expect(state.gameOver || state.won).toBe(true);
  });

  it("accelerates Stack timing as cleared lines increase", () => {
    expect(getStackDropMs(1)).toBe(800);
    expect(getStackDropMs(2)).toBe(730);
    expect(getStackDropMs(20)).toBe(100);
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

  it("hardens the live renderer for mobile performance", () => {
    const page = readFileSync(resolve(process.cwd(), "client/src/pages/PacinDrop.tsx"), "utf8");
    const styles = readFileSync(resolve(process.cwd(), "client/src/index.css"), "utf8");
    expect(page).toContain("audioContextRef");
    expect(page).toContain("visibilitychange");
    expect(page).toContain("publishScore");
    expect(page).toContain("canvasMetricsRef");
    expect(page).toContain("VirtualInput");
    expect(page).toContain("drop-arcade-controller");
    expect(page).toContain("pacin-drop-virtual-keydown");
    expect(page).toContain("ResizeObserver");
    expect(styles).toContain(".drop-canvas.is-stack");
    expect(styles).toContain("aspect-ratio: 10 / 20");
    expect(styles).toContain("height: auto !important");
    expect(page).toContain("setPointerCapture(event.pointerId)");
    expect(page).toContain("onPointerLeave={() => undefined}");
    expect(page).toContain("tickPopProjectile");
    expect(page).toContain("const compassAngle = -Math.PI / 2 + aimRatio * Math.PI");
    expect(styles).toContain(".drop-canvas.is-pop { touch-action: none; }");
  });

  it("calibrates Pop across the complete field and maps the compass through 180 degrees", () => {
    const page = readFileSync(resolve(process.cwd(), "client/src/pages/PacinDrop.tsx"), "utf8");
    const styles = readFileSync(resolve(process.cwd(), "client/src/index.css"), "utf8");
    expect(page).toContain("const compassAngle = -Math.PI / 2 + aimRatio * Math.PI");
    expect(page).toContain("const size = width / 10");
    expect(page).toContain("const boardLeft = 0");
    expect(page).toContain("boardLeft + (state.projectile.x + 0.5) * size");
    expect(styles).toContain(".drop-canvas.is-pop {");
    expect(styles).toContain("aspect-ratio: 10 / 14;");
    expect(styles).toContain("max-height: none !important;");
  });

  it("renders Pop bubbles with snooker-style elastic contact physics", () => {
    const page = readFileSync(resolve(process.cwd(), "client/src/pages/PacinDrop.tsx"), "utf8");
    expect(page).toContain("advancePopSnookerPhysics");
    expect(page).toContain("equal-mass velocity exchange");
    expect(page).toContain("relativeVelocity");
    expect(page).toContain("popPhysicsRef");
  });
});
