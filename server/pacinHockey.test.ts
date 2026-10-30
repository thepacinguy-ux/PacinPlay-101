import { describe, expect, it } from "vitest";
import { configureHockeyMatch, constrainPlayer, createHockeyState, hockeyNeedsRecovery, resetHockeyPuck, stepHockey } from "../client/src/game/pacinHockey";
import { clampHockeyDockPosition, getDefaultHockeyDockPosition } from "../client/src/game/pacinHockeyControls";
import { readFileSync } from "node:fs";

describe("PacinHockey engine", () => {
  it("creates the supplied table geometry and first-to-seven defaults", () => {
    const state = createHockeyState();
    expect(state.width).toBe(400); expect(state.height).toBe(800); expect(state.goalWidth).toBe(120);
    expect(state.score).toEqual({ player: 0, ai: 0 }); expect(state.winner).toBeNull();
  });
  it("keeps the operator paddle in the lower half and inside walls", () => {
    const state = createHockeyState(); constrainPlayer(state, -100, -100);
    expect(state.player.x).toBe(state.player.radius); expect(state.player.y).toBe(state.height / 2 + state.player.radius);
    constrainPlayer(state, 900, 900); expect(state.player.x).toBe(state.width - state.player.radius); expect(state.player.y).toBe(state.height - state.player.radius);
  });
  it("configures local versus play and Mini MyMy scaling without changing board geometry", () => {
    const state = createHockeyState(); configureHockeyMatch(state, "local", "minimymy", "neon");
    expect(state.mode).toBe("local"); expect(state.difficulty).toBe("minimymy"); expect(state.theme).toBe("neon"); expect(state.ai.speed).toBe(9.5);
    state.running = true; state.puck.vy = -8; state.puck.vx = 3; const beforeX = state.ai.x; stepHockey(state); expect(state.ai.x).toBe(beforeX);
  });
  it("serves and scores safely, then declares the first player to seven winner", () => {
    const state = createHockeyState(); state.running = true; resetHockeyPuck(state, 1);
    expect(state.puck.y).toBe(state.height / 2); expect(state.puck.vy).toBe(5);
    state.score.player = 6; state.puck.x = state.width / 2; state.puck.y = state.puck.radius - 1; state.puck.vy = -5;
    const result = stepHockey(state); expect(result.goal).toBe("player"); expect(state.score.player).toBe(7); expect(state.winner).toBe("player"); expect(state.running).toBe(false);
  });
  it("uses the supplied orange mascot badge and mascot branding", () => {
    const constants = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
    const page = readFileSync(new URL("../client/src/pages/PacinHockey.tsx", import.meta.url), "utf8");
    expect(constants).toContain("101909_8f059489.jpg");
    expect(constants).toContain("pacin-hockey-mascot_abc973dd.jpg");
    expect(page).toContain("PACINHOCKEY_MASCOT");
    expect(page).toContain("PacinGuy Productions- PcinGame Universe");
  });
  it("detects a low-speed puck or AI corner pin and ignores healthy play", () => {
    const state = createHockeyState();
    expect(hockeyNeedsRecovery({ aiIdleMs: 1200, puckIdleMs: 0, puckSpeed: 0.2, puck: { x: 5, y: 200 }, state })).toBe(true);
    expect(hockeyNeedsRecovery({ aiIdleMs: 0, puckIdleMs: 1400, puckSpeed: 0.2, puck: { x: 200, y: 400 }, state })).toBe(false);
    expect(hockeyNeedsRecovery({ aiIdleMs: 0, puckIdleMs: 0, puckSpeed: 4, puck: { x: 5, y: 200 }, state })).toBe(false);
  });
  it("keeps the operator dock reachable and starts it near the upper-right safe area", () => {
    const viewport = { width: 390, height: 844 };
    expect(getDefaultHockeyDockPosition(viewport)).toEqual({ x: 104, y: 132 });
    expect(clampHockeyDockPosition({ x: -200, y: 9999 }, viewport)).toEqual({ x: 8, y: 778 });
    expect(clampHockeyDockPosition({ x: 9999, y: -40 }, viewport)).toEqual({ x: 112, y: 8 });
  });
  it("keeps the full Hockey screen vertically scrollable on touch devices", () => {
    const styles = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(styles).toContain(".hockey-page{min-height:100dvh");
    expect(styles).toContain("overflow-y:auto");
    expect(styles).toContain("-webkit-overflow-scrolling:touch");
  });
});
