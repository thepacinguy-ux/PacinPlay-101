import { describe, expect, it } from "vitest";
import { advancePong, createPongState, hasPongWinner, movePaddle, resetPuck } from "@shared/pacinPong";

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

  it("resets toward the scoring player and detects the score limit", () => {
    const state = createPongState(320, 640);
    const reset = resetPuck({ ...state, topScore: 7 }, "top");
    expect(reset.puck.vy).toBeLessThan(0);
    expect(hasPongWinner(reset)).toBe("top");
  });
});
