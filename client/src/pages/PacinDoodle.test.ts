import { describe, expect, it } from "vitest";
import { pathForShape } from "./PacinDoodle";

describe("PacinDoodle Paint shape tools", () => {
  const start = { x: 100, y: 80 };
  const end = { x: 300, y: 240 };

  it("creates geometric paths for line, rectangle, circle, arrow, star, and triangle", () => {
    for (const tool of ["line", "rect", "circle", "arrow", "star", "triangle"] as const) {
      const path = pathForShape(tool, start, end);
      expect(path).toMatch(/^M/);
      expect(path.length).toBeGreaterThan(10);
    }
    expect(pathForShape("rect", start, end)).toContain("Z");
    expect(pathForShape("circle", start, end)).toContain("A");
    expect(pathForShape("arrow", start, end)).toContain("M300 240");
  });

  it("normalizes reverse-drag rectangles and triangles", () => {
    expect(pathForShape("rect", end, start)).toBe("M100 80 H300 V240 H100 Z");
    expect(pathForShape("triangle", end, start)).toBe("M200 80 L300 240 L100 240 Z");
  });
});
