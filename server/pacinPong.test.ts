import { describe, expect, it } from "vitest";
import { advancePong, createPongState, getPongAITargetCenter, hasPongWinner, movePaddle, PONG_DIFFICULTIES, resetPuck, type PongDifficulty, type PongOpponentId } from "@shared/pacinPong";
import { readFileSync } from "node:fs";

const pageSource = readFileSync(new URL("../client/src/pages/PacinPong.tsx", import.meta.url), "utf8");

describe("PacinPong physics", () => {
  it("keeps paddles inside the playfield", () => {
    const paddle = { x: 40, width: 100 };
    expect(movePaddle(paddle, -20, 320).x).toBe(0);
    expect(movePaddle(paddle, 500, 320).x).toBe(220);
  });

  it("bounces from the bottom paddle and increases speed", () => {
    const state = createPongState(320, 640);
    const next = advancePong({ ...state, puck: { ...state.puck, x: 160, y: 620, vx: 0, vy: 7, speed: 7.2 } }, 1);
    expect(next.puck.vy).toBeLessThan(0);
    expect(next.puck.speed).toBeGreaterThan(7.2);
  });

  it("awards a point when the puck clears the top baseline", () => {
    const state = createPongState(320, 640);
    const next = advancePong({ ...state, puck: { ...state.puck, x: 18, y: -20, vy: -6 } }, 1);
    expect(next.bottomScore).toBe(1);
    expect(next.puck.y).toBe(320);
  });

  it("supports five deterministic AI pressure levels", () => {
    expect(PONG_DIFFICULTIES.map((item) => item.level)).toEqual([1, 2, 3, 4, 5]);
    const state = { ...createPongState(320, 640), puck: { ...createPongState(320, 640).puck, x: 250, y: 360, vx: 4.8, vy: -5.4 } };
    const opponents: PongOpponentId[] = ["demmy", "ohelle", "ryegee", "kaygee", "jalissagee", "ayegee", "onyx", "electrojen"];
    for (const opponent of opponents) {
      const targets = ([1, 2, 3, 4, 5] as PongDifficulty[]).map((level) => getPongAITargetCenter(state, level, opponent));
      expect(targets.every((target) => Number.isFinite(target) && target >= 0 && target <= state.width)).toBe(true);
      expect(getPongAITargetCenter(state, 3, opponent)).toBe(getPongAITargetCenter(state, 3, opponent));
    }
  });

  it("resets toward the scoring player and detects the score limit", () => {
    const state = createPongState(320, 640);
    const reset = resetPuck({ ...state, topScore: 7 }, "top");
    expect(reset.puck.vy).toBeLessThan(0);
    expect(hasPongWinner(reset)).toBe("top");
  });

  it("exposes the operator-grade Versus and Squash controls", () => {
    expect(pageSource).toContain("PacinPong v2");
    expect(pageSource).toContain("operatorMode");
    expect(pageSource).toContain("targetCount");
    expect(pageSource).toContain("Ball speed");
    expect(pageSource).toContain("wallBounce");
    expect(pageSource).toContain("rallyGoal");
    expect(pageSource).toContain("paddleSize");
    expect(pageSource).toContain("SQUASH WALL");
    expect(pageSource).toContain("hitTargets");
    expect(pageSource).toContain("pong-operator-panel");
  });
});
