import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dropPacePointToken, hasPacePointFour, type PacePointToken } from "@shared/miniGames";

describe("PacePoint Local PvP & Customization Engine", () => {
  it("renames the elite PacePoint opponent to Mini MyMy without changing compatibility ID", () => {
    const page = readFileSync(new URL("../client/src/pages/PacePoint.tsx", import.meta.url), "utf8");
    expect(page).toContain('id: "sovereign_x", name: "Mini MyMy"');
    expect(page).not.toContain('name: "Sovereign X"');
  });

  it("drops tokens for Player 1 and Player 2 correctly in sequence", () => {
    const grid = Array.from({ length: 6 }, () => Array<PacePointToken | null>(7).fill(null));
    const r1 = dropPacePointToken(grid, 3, "Operator");
    expect(r1).not.toBeNull();
    if (!r1) return;
    expect(r1.grid[r1.row][3]).toBe("Operator");

    const r2 = dropPacePointToken(r1.grid, 3, "Saboteur");
    expect(r2).not.toBeNull();
    if (!r2) return;
    expect(r2.grid[r2.row][3]).toBe("Saboteur");
  });

  it("detects four-point vertical lock for custom tokens", () => {
    let grid = Array.from({ length: 6 }, () => Array<PacePointToken | null>(7).fill(null));
    let row = 0;
    for (let i = 0; i < 4; i++) {
      const res = dropPacePointToken(grid, 2, "Operator");
      if (res) {
        grid = res.grid;
        row = res.row;
      }
    }
    const won = hasPacePointFour(grid, row, 2, "Operator");
    expect(won).toBe(true);
  });
});
