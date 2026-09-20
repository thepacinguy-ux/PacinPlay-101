import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  PACINPOLY_AI_ROSTER,
  PACINPOLY_AVATARS,
  createPacinPolyOperators,
  migratePacinPolyOperators,
} from "@shared/torontoBoard";

describe("PacinPoly operator roster and avatars", () => {
  it("keeps the upgraded 40-node board interaction contracts", () => {
    const page = readFileSync(new URL("../client/src/pages/TorontoGame.tsx", import.meta.url), "utf8");
    expect(page).toContain("PACINPOLY_BOARD");
    expect(page).toContain("isRollingDice");
    expect(page).toContain("calculateRent");
    expect(page).toContain("getPacinPolyBoardCoordinate");
    expect(page).toContain('vibrate("progress")');
    expect(page).toContain('vibrate("complete")');
    expect(page).toContain('vibrate("error")');
  });

  it("matches the ten-opponent PacingChess roster", () => {
    expect(PACINPOLY_AI_ROSTER.map((operator) => operator.name)).toEqual([
      "Demmy",
      "OhElle",
      "Rye Gee",
      "Kay Gee",
      "Jalisa Gee",
      "Aye Gee",
      "Onyx",
      "Electro Jen",
      "Daylynn",
      "Tee",
    ]);
  });

  it("creates one human and ten AI operators with distinct emoji tokens", () => {
    const operators = createPacinPolyOperators("maple");
    expect(operators).toHaveLength(11);
    expect(operators[0]).toMatchObject({ operatorID: "human", tokenEmoji: "🍁", isAI: false });
    expect(new Set(operators.map((operator) => operator.tokenEmoji)).size).toBeGreaterThanOrEqual(8);
    expect(PACINPOLY_AVATARS.length).toBeGreaterThanOrEqual(8);
  });

  it("migrates legacy saved operators into the expanded roster without losing state", () => {
    const migrated = migratePacinPolyOperators([
      { operatorID: "human", kineticCapital: 1250, currentPosition: 7, ownedAssets: [1], inMentalSludge: false, mentalSludgeTurns: 0 },
      { operatorID: "ai_1", kineticCapital: 980, currentPosition: 12, ownedAssets: [3], inMentalSludge: true, mentalSludgeTurns: 1 },
    ], "maple");
    expect(migrated).toHaveLength(11);
    expect(migrated[0]).toMatchObject({ operatorID: "human", tokenEmoji: "🍁", kineticCapital: 1250, currentPosition: 7 });
    expect(migrated[1]).toMatchObject({ operatorID: "demmy", kineticCapital: 980, currentPosition: 12, inMentalSludge: true });
    expect(migrated[10].operatorID).toBe("tee");
  });

  it("schedules AI movement after waiting state is committed", () => {
    const page = readFileSync(new URL("../client/src/pages/TorontoGame.tsx", import.meta.url), "utf8");
    expect(page).toContain('if (op?.isAI && turnState === "rolled") {');
    expect(page).toContain('if (!op?.isAI || turnState !== "waiting" || aiTimerRef.current !== null || simulationOver) return;');
    expect(page).toContain('aiTimerRef.current = window.setTimeout(() => {');
  });
});
