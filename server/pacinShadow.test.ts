import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REAL_CATALOG, SHADOWS } from "../client/src/pages/PacinShadow";

const root = new URL("../", import.meta.url);
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinGameHub.tsx", root), "utf8");
const constants = readFileSync(new URL("client/src/const.ts", root), "utf8");

describe("PacinShadow grayscale guessing arcade", () => {
  it("registers route, catalogue entry, and managed logo", () => {
    expect(app).toContain('path={"/shadow"}');
    expect(hub).toContain('name: "PacinShadow"');
    expect(hub).toContain('route: "/shadow"');
    expect(constants).toContain("PACINSHADOW_LOGO");
  });
  it("provides a broad object set with three-choice aliases", () => {
    expect(SHADOWS.length).toBe(475);
    expect(SHADOWS.every((shadow) => shadow.choices.length >= 3)).toBe(true);
    expect(REAL_CATALOG.length).toBe(29);
    expect(REAL_CATALOG.every((item) => item.shape.length > 0)).toBe(true);
  });

  it("uses real catalog categories and SVG silhouettes instead of fictional objects", () => {
    const page = readFileSync(new URL("client/src/pages/PacinShadow.tsx", root), "utf8");
    expect(page).toContain("REAL_CATALOG");
    expect(page).toContain("pacin-shadow-svg");
    expect(page).toContain("REAL SILHOUETTES ONLY");
    expect(page).toContain("MATCHED OVERLAY");
    expect(page).toContain('strokeOpacity=".28"');
    expect(page).not.toContain("MYSTERY");
    expect(page).not.toContain("T-SHIRT");
  });
});
