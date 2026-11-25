import { describe, expect, it } from "vitest";
import { centerCorrection, centerDelta, isCenteredWithin } from "./cursiveGeometry";

describe("Cursive Watch First geometry", () => {
  it("requires ghost and trace bbox centers to be within 4px", () => {
    const ghostBox = { x: 20.15, y: -129.9, width: 113.3, height: 132.3 };
    const traceBox = { x: 25.228, y: -126.244, width: 103, height: 122.0 };
    const delta = centerDelta(ghostBox, traceBox);

    expect(delta.x).toBeLessThan(4);
    expect(delta.y).toBeLessThan(4);
    expect(isCenteredWithin(ghostBox, traceBox)).toBe(true);
  });

  it("rejects the previously published offset", () => {
    const ghostBox = { x: 20.15, y: -129.9, width: 113.3, height: 132.3 };
    const oldTraceBox = { x: 22.828, y: -106.744, width: 103, height: 124.0 };

    expect(isCenteredWithin(ghostBox, oldTraceBox)).toBe(false);
    expect(centerDelta(ghostBox, oldTraceBox).y).toBeGreaterThan(4);
  });

  it("computes and removes a J-like 9px horizontal offset", () => {
    const ghostBox = { x: 40, y: 20, width: 80, height: 120 };
    const traceBox = { x: 31, y: 18, width: 80, height: 120 };
    const correction = centerCorrection(ghostBox, traceBox);

    expect(correction.dx).toBe(9);
    expect(correction.dy).toBe(2);
    expect(correction.residual.x).toBe(0);
    expect(correction.residual.y).toBe(0);
  });
});
