import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PACIN_MODULES_FULL } from "@shared/pacinMasterRegistry";
import { PACIN_MODULES } from "@shared/pacinToolsRegistry";

const pageSource = readFileSync(new URL("../client/src/pages/PacinTrio.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const cssSource = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");

describe("PacinTrio one-box module hub", () => {
  it("keeps the canonical PacinTrio route and metadata aligned", () => {
    expect(PACIN_MODULES_FULL.PacinTrio.desc).toContain("PacinLeap");
    expect(PACIN_MODULES_FULL.PacinTrio.desc).toContain("PacinPerimeter");
    expect(PACIN_MODULES_FULL.PacinTrio.desc).toContain("PacinChess");
    expect(PACIN_MODULES.find((module) => module.id === "pacinTrio")?.tagline).toContain("Three-Tool");
    expect(hubSource).toContain('name: "PacinTrio"');
    expect(hubSource).toContain('route: "/trio"');
  });

  it("contains the four supplied tabs and artwork shortcuts", () => {
    expect(pageSource).toContain('type TrioTab = "flow" | "leap" | "perimeter" | "chess"');
    expect(pageSource).toContain("PacinFlow");
    expect(pageSource).toContain("PACINFLOW_LOGO");
    expect(pageSource).toContain("PacinLeap");
    expect(pageSource).toContain("PacinPerimeter");
    expect(pageSource).toContain("PacinChess");
    expect(pageSource).toContain("PACINLEAP_LOGO");
    expect(pageSource).toContain("PACINPERIMETER_LOGO");
    expect(pageSource).toContain("PACICHESS_LOGO");
    expect(pageSource).toContain("PacinGuy Productions- PcinGame Universe");
    expect(pageSource).toContain("aria-label=\"Pacin Trio module shortcuts\"");
  });

  it("adapts the RyGon v4.1 Flow stage with drills, tones, haptics, and a local timer", () => {
    expect(pageSource).toContain("FLOW_DRILLS");
    expect(pageSource).toContain("FLOW_SOUNDS");
    expect(pageSource).toContain("pacin-trio-flow-core");
    expect(pageSource).toContain("pacin-trio-flow-ring");
    expect(pageSource).toContain("playTone");
    expect(pageSource).toContain("pulseDevice");
    expect(pageSource).toContain("Start Flow");
  });

  it("adapts the supplied gameplay controls to local React interactions", () => {
    expect(pageSource).toContain("const jump");
    expect(pageSource).toContain("reset");
    expect(pageSource).toContain("claim");
    expect(pageSource).toContain("clear");
    expect(pageSource).toContain("solve");
    expect(pageSource).toContain("requestAnimationFrame");
    expect(pageSource).toContain("navigator.vibrate");
    expect(pageSource).toContain("role=\"grid\"");
    expect(pageSource).toContain("Open full module");
  });

  it("has responsive, touch-friendly one-box styling", () => {
    expect(cssSource).toContain(".pacin-trio-shell");
    expect(cssSource).toContain(".pacin-trio-tabs");
    expect(cssSource).toContain(".pacin-trio-canvas");
    expect(cssSource).toContain("touch-action:manipulation");
    expect(cssSource).toContain("@media(max-width:560px)");
    expect(cssSource).toContain("prefers-reduced-motion");
  });
});
