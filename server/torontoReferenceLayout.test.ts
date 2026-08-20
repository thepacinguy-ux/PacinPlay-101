import { describe, expect, it } from "vitest";
import { PACINPOLY_BOARD, createPacinPolyOperators, calculateRent } from "../shared/torontoBoard";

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

  it("calculates property rent correctly", () => {
    const tile = PACINPOLY_BOARD.find(b => b.price > 0);
    expect(tile).toBeDefined();
    if (tile) {
      const rent = calculateRent(tile, PACINPOLY_BOARD, 7);
      expect(rent).toBeGreaterThan(0);
    }
  });
});
