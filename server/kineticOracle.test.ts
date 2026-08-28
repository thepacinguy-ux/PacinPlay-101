import { describe, expect, it } from "vitest";
import { calculateOracleTelemetry } from "@shared/kineticOracle";
import { readFileSync } from "node:fs";

describe("Kinetic Oracle Telemetry Engine", () => {
  it("calculates session telemetry and Pace Factor correctly", () => {
    const data = calculateOracleTelemetry(12345);
    expect(data.sessionMinutes).toBeGreaterThanOrEqual(15);
    expect(data.sessionMinutes).toBeLessThan(60);
    expect(data.caloriesBurned).toBeGreaterThan(0);
    expect(data.synapticNodesBoosted).toBeGreaterThan(0);
    expect(data.paceFactor).toBeGreaterThan(100);
    expect(typeof data.affirmation).toBe("string");
    expect(data.affirmation.length).toBeGreaterThan(0);
    expect(["YES", "NO", "MAYBE"]).toContain(data.response);
  });

  it("cycles Yes, No, and Maybe outcomes frequently and deterministically", () => {
    const responses = Array.from({ length: 6 }, (_, seed) => calculateOracleTelemetry(seed).response);
    expect(responses).toEqual(["YES", "MAYBE", "NO", "MAYBE", "YES", "NO"]);
    expect(new Set(responses)).toEqual(new Set(["YES", "NO", "MAYBE"]));
  });

  it("keeps optional interaction and result sound cues in the Oracle UI", () => {
    const source = readFileSync(new URL("../client/src/pages/KineticOracle.tsx", import.meta.url), "utf8");
    expect(source).toContain("playCue(360");
    expect(source).toContain("responseFrequency");
    expect(source).toContain("Enable Oracle sound");
  });
});
