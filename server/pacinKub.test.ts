import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);

function readProjectFile(path: string) {
  return readFileSync(new URL(path, root), "utf8");
}

describe("PacinKub table layout", () => {
  it("keeps PacinKub on its canonical /kub route and card-table catalogue entry", () => {
    const app = readProjectFile("client/src/App.tsx");
    const catalogue = readProjectFile("client/src/data/pacinPlayShellCatalogue.ts");

    expect(app).toContain('const PacinKub = lazy(() => import("./pages/PacinKub"))');
    expect(app).toContain('<Route path={"/kub"} component={PacinKub} />');
    expect(catalogue).toContain('row("pacin-kub", "PacinKub", "card-table", "/kub"');
  });

  it("contains the supplied table, setup, opponent, and rack interactions", () => {
    const source = readProjectFile("client/src/pages/PacinKub.tsx");

    expect(source).toContain("Rummikub-style");
    expect(source).toContain("PACINKUB • TILE TABLE");
    expect(source).toContain("Customize Opponents");
    expect(source).toContain("Scores ▶");
    expect(source).toContain("▶️ Start Game");
    expect(source).toContain("▶️ Play Set");
    expect(source).toContain("🃏 Draw 1 Tile From Pool");
    expect(source).toContain("End Turn →");
    expect(source).toContain("Same number, different colors");
    expect(source).toContain("Same color, in order");
  });
});
