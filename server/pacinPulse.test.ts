import { describe, expect, it } from "vitest";
import { PACIN_PULSE_CONFIG, PACIN_PULSE_FREQUENCIES, PACIN_PULSE_RESONANCE, PACIN_PULSE_PHOTOBIOMODULATION, SIGNATURE_PULSES, formatPulseTime, pacinPulseCanAccess } from "../client/src/pages/PacinPulse";
import { readFileSync } from "node:fs";

const hubSource = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");

describe("PacinPulse frequency contract", () => {
  it("defines the three supplied modulation states and 432Hz carrier pairing", () => {
    expect(Object.keys(PACIN_PULSE_FREQUENCIES)).toEqual(["theta", "alpha", "beta"]);
    expect(PACIN_PULSE_FREQUENCIES.theta.hz).toBe(6);
    expect(PACIN_PULSE_FREQUENCIES.alpha.hz).toBe(10);
    expect(PACIN_PULSE_FREQUENCIES.beta.hz).toBe(18);
    expect(PACIN_PULSE_CONFIG.name).toBe("PacinPulse");
    expect(PACIN_PULSE_CONFIG.sector).toBe("Life & Wellness");
    expect(PACIN_PULSE_RESONANCE.theta.carrier).toBe(216);
    expect(PACIN_PULSE_RESONANCE.theta.wave).toBe("sine");
    expect(PACIN_PULSE_RESONANCE.theta.timbre).toBe("bowl");
    expect(PACIN_PULSE_RESONANCE.theta.filter).toBe("lowpass");
    expect(PACIN_PULSE_RESONANCE.alpha.carrier).toBe(432);
    expect(PACIN_PULSE_RESONANCE.alpha.wave).toBe("triangle");
    expect(PACIN_PULSE_RESONANCE.alpha.timbre).toBe("water");
    expect(PACIN_PULSE_RESONANCE.beta.carrier).toBe(528);
    expect(PACIN_PULSE_RESONANCE.beta.wave).toBe("sawtooth");
    expect(PACIN_PULSE_RESONANCE.beta.timbre).toBe("splash");
  });

  it("unlocks Theta for every supported tier while preserving Alpha and Beta", () => {
    expect(pacinPulseCanAccess("theta", "free")).toBe(true);
    expect(pacinPulseCanAccess("alpha", "free")).toBe(true);
    expect(pacinPulseCanAccess("beta", "free")).toBe(true);
    expect(pacinPulseCanAccess("theta", "silver")).toBe(true);
    expect(pacinPulseCanAccess("theta", "gold")).toBe(true);
  });

  it("defines the four supplied signature protocols and stable timer formatting", () => {
    expect(SIGNATURE_PULSES.map((pulse) => pulse.name)).toEqual(["GROUND", "ARROW", "UNWIND", "CLEAR"]);
    expect(SIGNATURE_PULSES.map((pulse) => pulse.duration)).toEqual([420, 180, 900, 300]);
    expect(formatPulseTime(185)).toBe("3:05");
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

  it("integrates the shared PIN and PacinTrack wellness log contract", () => {
    const pageSource = readFileSync(new URL("../client/src/pages/PacinPulse.tsx", import.meta.url), "utf8");
    expect(pageSource).toContain("pacintrack_pin");
    expect(pageSource).toContain("pacintrack_data");
    expect(pageSource).toContain("PacinPulse — ${pulse.name}");
    expect(pageSource).toContain("WebAudio generators");
    expect(pageSource).toContain("Sound is off globally");
    expect(pageSource).toContain("startFrequency");
    expect(pageSource).toContain("setActiveMode(mode); startPulse");
    expect(pageSource).toContain("frequency_${mode}");
    expect(pageSource).toContain("pacin-pulse-marquee");
    expect(pageSource).toContain("breathPhase");
    expect(pageSource).toContain("intensity");
    expect(pageSource).toContain("scheduleSplash");
    expect(pageSource).toContain("pacin-pulse-frequency-${mode}");
    expect(pageSource).toContain('frequency.timbre');
  });

  it("adds the optional 670nm photobiomodulation companion with stills and videos", () => {
    expect(PACIN_PULSE_PHOTOBIOMODULATION.wavelength).toBe("670 nm");
    expect(PACIN_PULSE_PHOTOBIOMODULATION.videos).toHaveLength(2);
    expect(PACIN_PULSE_PHOTOBIOMODULATION.videos.every((item) => item.src.endsWith(".mp4"))).toBe(true);
    const pageSource = readFileSync(new URL("../client/src/pages/PacinPulse.tsx", import.meta.url), "utf8");
    const cssSource = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(pageSource).toContain("pacin-pulse-redlight");
    expect(pageSource).toContain("redLightOpen");
    expect(pageSource).toContain("670 nm · Photobiomodulation");
    expect(cssSource).toContain(".pacin-pulse-redlight-stage");
  });

  it("wires the shared RedBoxCompanion into all four wellness routes", () => {
    const root = new URL("../client/src/pages/", import.meta.url);
    const componentSource = readFileSync(new URL("../client/src/components/RedBoxCompanion.tsx", import.meta.url), "utf8");
    expect(componentSource).toContain("670nm");
    expect(componentSource).toContain("pacin_redbox_history");
    expect(componentSource).toContain("VISUAL ONLY, NOT MEDICAL");
    for (const [file, module] of [["PacinPulse.tsx", 'module="pulse"'], ["PacinFlow.tsx", 'module="flow"'], ["PacinBreathe.tsx", 'module="breathe"'], ["PacinPatch.tsx", 'module="patch"']] as const) {
      expect(readFileSync(new URL(file, root), "utf8")).toContain("RedBoxCompanion");
      expect(readFileSync(new URL(file, root), "utf8")).toContain(module);
    }
  });
});
