import { describe, expect, it } from "vitest";
import { clampBounceBumper, PACIN_BOUNCE_MAX_BUMPERS } from "../client/src/pages/PacinBounce";
import { BREATHE_PHASE_MS } from "../client/src/pages/PacinBreathe";
import { nextDrumPattern, PACIN_DRUMS } from "../client/src/pages/PacinDrum";
import { readFileSync } from "node:fs";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");

describe("PacinBounce, PacinBreathe, and PacinDrum", () => {
  it("clamps bumper placement and enforces the six-bumper field limit", () => {
    expect(PACIN_BOUNCE_MAX_BUMPERS).toBe(6);
    expect(clampBounceBumper({ x: -30, y: 999 }, 320, 420)).toEqual({ x: 22, y: 398 });
  });

  it("uses the supplied breath timing and a four-pad drum palette", () => {
    expect(BREATHE_PHASE_MS).toEqual({ INHALE: 4000, HOLD: 1000, EXHALE: 4000 });
    expect(PACIN_DRUMS).toHaveLength(4);
    expect(nextDrumPattern([0, 1], 3)).toEqual([0, 1, 3]);
  });

  it("registers routes, logos, and catalogue entries", () => {
    for (const route of ["/bounce", "/breathe", "/drum"]) expect(appSource).toContain(`path={\"${route}\"}`);
    for (const name of ["PacinBounce", "PacinBreathe", "PacinDrum"]) expect(hubSource).toContain(`name: \"${name}\"`);
    expect(constSource).toContain('PACINBOUNCE_LOGO = "/manus-storage/PacinBounce_d3f4ab4e.jpg"');
    expect(constSource).toContain('PACINBREATHE_LOGO = "/manus-storage/PacinBreathe_5d2eb931.jpg"');
    expect(constSource).toContain('PACINDRUM_LOGO = "/manus-storage/PacinDrum_eb5f3121.jpg"');
  });
});
