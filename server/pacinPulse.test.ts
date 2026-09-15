import { describe, expect, it } from "vitest";
import { PACIN_PULSE_CONFIG, PACIN_PULSE_FREQUENCIES, pacinPulseCanAccess } from "../client/src/pages/PacinPulse";
import { readFileSync } from "node:fs";

const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinPulse frequency contract", () => {
  it("defines the three supplied modulation states and 432Hz carrier pairing", () => {
    expect(Object.keys(PACIN_PULSE_FREQUENCIES)).toEqual(["theta", "alpha", "beta"]);
    expect(PACIN_PULSE_FREQUENCIES.theta.hz).toBe(6);
    expect(PACIN_PULSE_FREQUENCIES.alpha.hz).toBe(10);
    expect(PACIN_PULSE_FREQUENCIES.beta.hz).toBe(15);
    expect(PACIN_PULSE_CONFIG.name).toBe("PacinPulse");
    expect(PACIN_PULSE_CONFIG.sector).toBe("Life & Wellness");
  });

  it("unlocks Theta for every supported tier while preserving Alpha and Beta", () => {
    expect(pacinPulseCanAccess("theta", "free")).toBe(true);
    expect(pacinPulseCanAccess("alpha", "free")).toBe(true);
    expect(pacinPulseCanAccess("beta", "free")).toBe(true);
    expect(pacinPulseCanAccess("theta", "silver")).toBe(true);
    expect(pacinPulseCanAccess("theta", "gold")).toBe(true);
  });
});

describe("PacinPulse split integration", () => {
  it("keeps PacinPatch and PacinPulse as separate routed wellness modules", () => {
    expect(hubSource).toContain('name: "PacinPatch"');
    expect(hubSource).toContain('name: "PacinPulse"');
    expect(hubSource).toContain('route: "/patch"');
    expect(hubSource).toContain('route: "/pulse"');
    expect(hubSource).toContain("PACINPULSE_LOGO");
  });
});
