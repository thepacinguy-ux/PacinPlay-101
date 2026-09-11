import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinGame hub module counters", () => {
it("keeps one accessible counter for every module in the 21-module map", () => {
    const counters = [...hubSource.matchAll(/aria-label="Module (\d+) of 21"/g)].map((match) => Number(match[1]));
    expect(counters).toHaveLength(21);
    expect([...new Set(counters)].sort((a, b) => a - b)).toEqual(Array.from({ length: 21 }, (_, index) => index + 1));
    expect(hubSource).not.toContain('className="oracle-card"');
    expect(hubSource).not.toContain('className="progress-hub-card"');
    expect(hubSource).toContain('title="Open The Kinetic Oracle"');
    expect(hubSource).toContain('title="Open Kinetic Progress Report"');
    expect(hubSource).toContain("PacinPuzzle: Cognitive Crypt");
    expect(hubSource).toContain('navigate("/puzzle")');
    expect(hubSource).toContain('navigate("/pacin3")');
    expect(hubSource).toContain("Pacin3");
  });
});
