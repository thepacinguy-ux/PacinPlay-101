import { describe, expect, it } from "vitest";
import { LETTER_DATA, getCursiveLetterData } from "./cursiveLetterData";

const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"];

function pathBounds(d: string) {
  const values = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  const xs = values.filter((_, i) => i % 2 === 0);
  const ys = values.filter((_, i) => i % 2 === 1);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

describe("Cursive LETTER_DATA catalogue", () => {
  it("contains a distinct generated entry for every upper/lowercase letter", () => {
    expect(Object.keys(LETTER_DATA).sort()).toEqual([...LETTERS].sort());
    for (const letter of LETTERS) {
      const data = getCursiveLetterData(letter);
      expect(data.key).toBe(letter);
      expect(data.ghostKey).toBe(letter);
      expect(data.centerline.startsWith("M ")).toBe(true);
      expect(data.centerline.length).toBeGreaterThan(20);
      expect(data.strokes).toBe(1);
    }
  });

  it("does not alias J, R, P, B, D, or G to another letter's centerline", () => {
    const focus = ["J", "R", "P", "B", "D", "G"];
    const paths = focus.map(letter => getCursiveLetterData(letter).centerline);
    expect(new Set(paths).size).toBe(focus.length);
    expect(getCursiveLetterData("J").key).toBe("J");
    expect(getCursiveLetterData("J").centerline).not.toBe(getCursiveLetterData("R").centerline);
  });

  it("keeps every generated trace bounded and non-empty", () => {
    for (const letter of LETTERS) {
      const b = pathBounds(getCursiveLetterData(letter).centerline);
      expect(b.minX).toBeLessThan(b.maxX);
      expect(b.minY).toBeLessThan(b.maxY);
      expect(b.minX).toBeGreaterThan(-200);
      expect(b.maxX).toBeLessThan(250);
    }
  });

  it("uses dense smooth cubic routes with left-to-right endpoints for R and J", () => {
    for (const letter of ["R", "J"]) {
      const d = getCursiveLetterData(letter).centerline;
      expect(d).not.toMatch(/\sL\s/);
      expect((d.match(/\sC\s/g) ?? []).length).toBeGreaterThan(20);
      const values = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
      expect(values[0]).toBeLessThan(values[values.length - 2]);
    }
  });
});
