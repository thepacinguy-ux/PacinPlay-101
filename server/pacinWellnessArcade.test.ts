import { describe, expect, it } from "vitest";
import { clampBounceBumper, PACIN_BOUNCE_MAX_BUMPERS } from "../client/src/pages/PacinBounce";
import { BREATHE_PHASE_MS } from "../client/src/pages/PacinBreathe";
import { nextDrumPattern, PACIN_DRUMS } from "../client/src/pages/PacinDrum";
import { readFileSync } from "node:fs";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");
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
    expect(constSource).toContain('PACINBOUNCE_LOGO = "/manus-storage/101950_9a448c7f_add9682f.webp"');
    expect(constSource).toContain('PACINBREATHE_LOGO = "/manus-storage/102065_b4320fd2_b8672500.webp"');
    expect(constSource).toContain('PACINDRUM_LOGO = "/manus-storage/102000_1da51589_e3645c45.webp"');
  });
});
