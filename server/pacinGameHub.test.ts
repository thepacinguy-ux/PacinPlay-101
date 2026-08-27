import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinGame hub module counters", () => {
  it("keeps one accessible counter for every module in the 18-module suite", () => {
    const counters = [...hubSource.matchAll(/aria-label=\"Module (\d+) of 18\"/g)].map((match) => Number(match[1]));
    expect(counters).toHaveLength(18);
    expect([...new Set(counters)].sort((a, b) => a - b)).toEqual(Array.from({ length: 18 }, (_, index) => index + 1));
  });
});
