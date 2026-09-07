import { describe, expect, it } from "vitest";
import { applyGroundsMove, decodeGrounds, encodeGrounds, getGroundsAIMove, getGroundsContinuationMoves, getGroundsMoves, getGroundsWinner, GROUNDS_AI_PROFILES, initializeGrounds, nextGroundsPlayer, type GroundsBoard } from "@shared/pacinGrounds";
import { PROFILE_AVATARS, getUserAvatar } from "@shared/userProfile";
import { readFileSync } from "node:fs";

const emptyBoard = (): GroundsBoard => Array.from({ length: 8 }, () => Array(8).fill(0));

describe("PacinGrounds leap engine", () => {
  it("initializes and round-trips the 8x8 state string", () => {
    const board = initializeGrounds();
    expect(board).toHaveLength(8);
    expect(board.flat()).toHaveLength(64);
    expect(decodeGrounds(encodeGrounds(board))).toEqual(board);
  });

  it("forces a capture when a jump is available", () => {
    const board = emptyBoard();
    board[5][0] = 1;
    board[4][1] = 2;
    board[5][2] = 1;
    const moves = getGroundsMoves(board, 1);
    expect(moves).toHaveLength(2);
    expect(moves).toContainEqual({ from: [5, 0], to: [3, 2], capture: [4, 1] });
  });

  it("requires a second capture when a double jump is available", () => {
    const board = emptyBoard();
    board[5][0] = 1;
    board[4][1] = 2;
    board[2][3] = 2;
    const first = getGroundsMoves(board, 1).find((move) => move.from[0] === 5 && move.from[1] === 0);
    expect(first).toEqual({ from: [5, 0], to: [3, 2], capture: [4, 1] });
    const afterFirst = applyGroundsMove(board, first!);
    expect(getGroundsContinuationMoves(afterFirst, 1, [3, 2])).toContainEqual({ from: [3, 2], to: [1, 4], capture: [2, 3] });
  });

  it("promotes an operator to a sovereign on the far baseline", () => {
    const board = emptyBoard();
    board[1][2] = 1;
    const next = applyGroundsMove(board, { from: [1, 2], to: [0, 1] });
    expect(next[0][1]).toBe(3);
  });

  it("returns legal deterministic moves for all six adversary tiers", () => {
    const board = initializeGrounds();
    for (const profile of GROUNDS_AI_PROFILES) {
      const move = getGroundsAIMove(board, profile.id);
      expect(move).toBeDefined();
      expect(getGroundsMoves(board, 2)).toContainEqual(move);
    }
  });

  it("includes Mini MyMy as a selectable chess character opponent", () => {
    expect(GROUNDS_AI_PROFILES.find((profile) => profile.id === "qi")).toMatchObject({ name: "Mini MyMy", depth: 7 });
  });

  it("alternates pass-and-play initiative without mutable board coupling", () => {
    expect(nextGroundsPlayer(1)).toBe(2);
    expect(nextGroundsPlayer(2)).toBe(1);
    const board = initializeGrounds();
    const afterMove = applyGroundsMove(board, { from: [5, 0], to: [4, 1] });
    expect(board[5][0]).toBe(1);
    expect(afterMove[5][0]).toBe(0);
    expect(afterMove[4][1]).toBe(1);
  });

  it("reuses the standard emoji avatar set for local identities", () => {
    expect(PROFILE_AVATARS.length).toBeGreaterThanOrEqual(10);
    expect(getUserAvatar("fox").emoji).toBe("🦊");
    expect(getUserAvatar("robot").emoji).toBe("🤖");
  });

  it("exposes the React-owned level HUD and next-level progression without global handlers", () => {
    const page = readFileSync(new URL("../client/src/pages/PacinGrounds.tsx", import.meta.url), "utf8");
    expect(page).toContain('id="levelHUD"');
    expect(page).toContain('id="nextLevelScreen"');
    expect(page).toContain("startNextLevel");
    expect(page).toContain("readUnifiedKc");
    expect(page).toContain("applyUnifiedKcDelta");
    expect(page).toContain("DOUBLE JUMP REQUIRED");
    expect(page).toContain("repeated three times");
    expect(page).toContain("levelActionLock");
    expect(page).toContain("onPointerUp");
    expect(page).not.toContain("window.startNextLevel");
    expect(page).not.toContain("document.getElementById('nextLevelScreen')");
  });

  it("detects a blocked or eliminated side as the winner", () => {
    const board = emptyBoard();
    board[7][0] = 2;
    expect(getGroundsWinner(board, 1)).toBe(1);
  });
});
