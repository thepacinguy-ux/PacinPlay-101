import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { analyzeScribeStroke, PACIN_SCRIBE_COLORS, PACIN_SCRIBE_FEATURES, PACIN_SCRIBE_LETTERS, PACIN_SCRIBE_SIZES } from "../client/src/pages/PacinScribe";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
const pageSource = readFileSync(new URL("../client/src/pages/PacinScribe.tsx", import.meta.url), "utf8");

describe("PacinScribe module", () => {
  it("registers the route, managed logo, and Brain & Puzzle catalogue entry", () => {
    expect(appSource).toContain('path={"/scribe"}');
    expect(hubSource).toContain('name: "PacinScribe"');
    expect(hubSource).toContain('route: "/scribe"');
    expect(hubSource).toContain("PACINSCRIBE_LOGO");
    expect(constSource).toContain("PacinScribe_846af495.jpg");
  });

  it("keeps the supplied sticky-note and cursive practice contracts", () => {
    expect(PACIN_SCRIBE_COLORS).toHaveLength(6);
    expect(PACIN_SCRIBE_LETTERS.map((item) => item.letter)).toEqual(["a", "b", "c", "e", "l", "o"]);
    expect(pageSource).toContain("pacinscribe_notes");
    expect(pageSource).toContain("setPointerCapture");
    expect(pageSource).toContain("Sticky · Cursive · Motor Lab");
  });

  it("supports three note sizes, type-and-draw actions, pinning, and local Vault save", () => {
    expect(PACIN_SCRIBE_SIZES.map((size) => size.id)).toEqual(["S", "M", "L"]);
    expect(PACIN_SCRIBE_FEATURES).toEqual(expect.arrayContaining(["Type text", "Finger draw", "Color dot", "Pin to grid", "Save to Vault"]));
    expect(pageSource).toContain("pacinvault_scribe_notes");
    expect(pageSource).toContain("PIN TO GRID");
    expect(pageSource).toContain("SAVE TO VAULT");
    expect(pageSource).toContain("size: ScribeSize");
  });

  it("returns light motor metrics instead of personality diagnoses", () => {
    const result = analyzeScribeStroke([
      { x: 0, y: 0, p: 0.4, t: 0 },
      { x: 20, y: 10, p: 0.6, t: 100 },
      { x: 40, y: 16, p: 0.8, t: 200 },
    ]);
    expect(result).not.toBeNull();
    expect(result?.velocity).toBeGreaterThan(0);
    expect(result?.pressure).toBeGreaterThan(0);
    expect(result?.disclaimer).toContain("not personality analysis");
  });
});
