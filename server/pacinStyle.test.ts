import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../client/src/pages/PacinStyle.tsx", import.meta.url), "utf8");
const constants = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hub = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinStyle rotating logo module", () => {
  it("uses all four supplied managed logo assets", () => {
    expect(constants).toContain("PACINSTYLE_LOGOS");
    expect(constants).toContain("105156_82d77b3c.jpg");
    expect(constants).toContain("105144_b9ca0659.jpg");
    expect(constants).toContain("105158_af1ee3f6.jpg");
    expect(constants).toContain("105159_bc1c6c0a.jpg");
  });

  it("randomizes on load and during operation with a manual random action", () => {
    expect(page).toContain("useState(() => logoIndex())");
    expect(page).toContain("setInterval");
    expect(page).toContain("Random logo");
    expect(page).toContain("Randomize doll");
    expect(page).toContain("Random logo actions:");
  });

  it("keeps the shared standardized artwork alt text and is routed from Home", () => {
    expect(page).toContain("PacinGuy Productions- PcinGame Universe");
    expect(app).toContain('style: "PacinStyle"');
    expect(app).toContain('path={"/style"}');
    expect(hub).toContain('name: "PacinStyle"');
    expect(hub).toContain('route: "/style"');
  });

  it("provides proximity hotspots with contextual face, body, and accessory controls", () => {
    expect(page).toContain("ProximityZone");
    expect(page).toContain("pacin-style-hotspot");
    expect(page).toContain("FACE / MAKEUP");
    expect(page).toContain("BODY / FIT");
    expect(page).toContain("ACCESSORIES / OPS");
    expect(page).toContain("Tap a body part to edit nearby");
  });

  it("includes the human-shape corrective layer, collapsed defaults, and live mini preview", () => {
    expect(page).toContain("pacin-style-human-line-art");
    expect(page).toContain("miniPreviewVisible");
    expect(page).toContain("pacin-style-mini-preview");
    expect(page).toContain("collapseAllDetails");
    expect(page).not.toContain("<details open>");
  });

  it("adds the blank-template cluster customizer", () => {
    expect(page).toContain("StyleCluster");
    expect(page).toContain("CLUSTER OVERVIEW");
    expect(page).toContain("NAILS");
    expect(page).toContain("SHOES");
    expect(page).toContain("Blank template");
    expect(page).toContain("BLANK TEMPLATE READY");
    expect(page).toContain("nailStyle");
    expect(page).toContain("shoeStyle");
  });
});
