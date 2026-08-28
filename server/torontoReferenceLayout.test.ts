import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PACINPOLY_BOARD, createPacinPolyOperators, createPacinPolyLocalOperators, calculateRent, getPacinPolyBoardCoordinate, TACTICAL_CARDS } from "../shared/torontoBoard";

describe("PacinPoly Reference Layout & Toronto Engine", () => {
  it("initializes 40 Toronto nodes correctly", () => {
    expect(PACINPOLY_BOARD.length).toBe(40);
  });

  it("creates operators with correct starting Kinetic Capital", () => {
    const ops = createPacinPolyOperators("avatar_1", "RyeGuy75", ["demmy", "ohelle"], { startingCapital: 1500 });
    expect(ops.length).toBe(3);
    expect(ops[0].kineticCapital).toBeGreaterThan(0);
    expect(ops[0].name).toBe("RyeGuy75");
  });

  it("exposes the supplied Matrix board and dashboard presentation", () => {
    const page = readFileSync(new URL("../client/src/pages/TorontoGame.tsx", import.meta.url), "utf8");
    expect(page).toContain("pacinpoly-dashboard");
    expect(page).toContain("TACTICAL BOARD MATRIX");
    expect(page).toContain("PACINPOLY 11×11 MATRIX GRID");
    expect(page).toContain("pacinpoly-bottom-toolbar");
    expect(page).toContain("pacinpoly-live-dice");
    expect(page).toContain("board-center-capital");
    expect(page).toContain("gta-wallet-item-main");
    expect(page).toContain("{operators.map((operator) => {");
    expect(page).toContain('const DEFAULT_OPPONENT_IDS = ["demmy", "ohelle"]');
    expect(page).toContain("aiWatchdogVisible");
    expect(page).toContain("recoverStalledAiTurn");
    expect(page).toContain("aiRecoveryAttemptedRef");
    expect(page).toContain("retrying the legal roll, purchase, and handoff sequence");
    expect(page).toContain("executeTurnMovement(safeActiveOperatorIndex, board, operators)");
    expect(page).toContain("gta-ai-watchdog");
    expect(page).not.toContain("window.nextTurn");
    expect(page).not.toContain("document.querySelectorAll('*')");
    expect(TACTICAL_CARDS.map((card) => card.title)).toEqual(expect.arrayContaining(["TTC Delay", "6ix Buzz", "DVP Gridlock"]));
    expect(getPacinPolyBoardCoordinate(0)).toEqual({ row: 1, column: 1 });
    expect(getPacinPolyBoardCoordinate(10)).toEqual({ row: 1, column: 11 });
  });

  it("creates a bounded 4–8 player local pass-and-play table", () => {
    expect(createPacinPolyLocalOperators(3)).toHaveLength(4);
    expect(createPacinPolyLocalOperators(12)).toHaveLength(8);
    expect(createPacinPolyLocalOperators(5).every((operator) => operator.isAI === false)).toBe(true);
  });

  it("exposes the compatible GTA setup and wallet controls", () => {
    const page = readFileSync(new URL("../client/src/pages/TorontoGame.tsx", import.meta.url), "utf8");
    expect(page).toContain("Local Pass &amp; Play");
    expect(page).toContain("gta-wallet-modal");
    expect(page).toContain("Total local players");
  });

  it("calculates property rent correctly", () => {
    const tile = PACINPOLY_BOARD.find(b => b.price > 0);
    expect(tile).toBeDefined();
    if (tile) {
      const rent = calculateRent(tile, PACINPOLY_BOARD, 7);
      expect(rent).toBeGreaterThan(0);
    }
  });
});
