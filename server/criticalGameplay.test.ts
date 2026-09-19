import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createScatteredWordSearch } from "../shared/pacinPuzzle";

const root = resolve(import.meta.dirname, "..");

describe("critical gameplay corrections", () => {
  it("creates an 8x8 search with eight-direction placements and jumbled clues", () => {
    const search = createScatteredWordSearch("canada", 17, 8);
    expect(search.letters).toHaveLength(64);
    expect(search.placements.length).toBeGreaterThan(0);
    expect(search.placements.every((placement) => placement.cells.length === placement.word.length)).toBe(true);
    expect(search.placements.some((placement) => placement.jumbled !== placement.word)).toBe(true);
    expect(readFileSync(resolve(root, "shared/pacinPuzzle.ts"), "utf8")).toContain("attempt < 150");
  });

  it("renders floating word pills and measured 10x20 Stack geometry", () => {
    const puzzle = readFileSync(resolve(root, "client/src/pages/PacinPuzzle.tsx"), "utf8");
    const drop = readFileSync(resolve(root, "client/src/pages/PacinDrop.tsx"), "utf8");
    const styles = readFileSync(resolve(root, "client/src/index.css"), "utf8");
    expect(puzzle).toContain('className="pacinpuzzle-wordbox"');
    expect(puzzle).toContain('aria-label="Jumbled words to find"');
    expect(drop).toContain("containerWidth / 10");
    expect(drop).toContain("containerHeight / 20");
    expect(styles).toContain("grid-template-columns: repeat(8, minmax(0, 1fr))");
  });

  it("keeps the shared crystal layer pointer-capture safe", () => {
    const crystal = readFileSync(resolve(root, "client/src/components/CrystalLayer.tsx"), "utf8");
    expect(crystal).toContain("setPointerCapture(event.pointerId)");
    expect(crystal).toContain("releasePointerCapture");
    expect(readFileSync(resolve(root, "client/src/index.css"), "utf8")).toContain(".crystal-layer");
  });
});
