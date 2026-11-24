import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ALL_LETTERS, analyzeScribeStroke, PACIN_SCRIBE_COLORS, PACIN_SCRIBE_FEATURES, PACIN_SCRIBE_LETTERS, PACIN_SCRIBE_SIZES } from "../client/src/pages/PacinScribe";
import { CURSIVE_ALPHABET, getCursiveChar } from "../client/src/data/cursiveAlphabet";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");
const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
const pageSource = readFileSync(new URL("../client/src/pages/PacinScribe.tsx", import.meta.url), "utf8");

describe("PacinScribe module", () => {
  it("registers the route, managed logo, and Mind & Puzzle catalogue entry", () => {
    expect(appSource).toContain('path={"/scribe"}');
    expect(hubSource).toContain('name: "PacinScribe"');
    expect(hubSource).toContain('route: "/scribe"');
    expect(hubSource).toContain("PACINSCRIBE_LOGO");
    expect(constSource).toContain("101996_141f2c84");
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

  it("provides Print strokes and a local Playwrite font source for the full alphabet and digits", () => {
    expect(Object.keys(ALL_LETTERS)).toHaveLength(36);
    for (const [key, data] of Object.entries(ALL_LETTERS)) {
      expect(data.printUpper.length, `${key} Print upper`).toBeGreaterThan(0);
      expect(data.printLower.length, `${key} Print lower`).toBeGreaterThan(0);
    }
    expect(Object.keys(CURSIVE_ALPHABET)).toHaveLength(62);
    for (const key of Object.keys(CURSIVE_ALPHABET)) {
      expect(getCursiveChar(key), `${key} Cursive`).toBe(key);
    }
    expect(pageSource).toContain('@fontsource-variable/playwrite-us-trad');
    expect(pageSource).toContain("Playwrite US Trad Variable");
    expect(pageSource).toContain("function CursiveFontCanvas");
    expect(pageSource).toContain("CursivePlayLetter letter={displayLabel}");
    expect(pageSource).toContain("CursiveLetter letter={displayLabel}");
    expect(pageSource).not.toContain("CursiveStrokeCanvas");
    expect(pageSource).not.toContain("cursiveStrokes} strokeIdx");
    expect(pageSource).toContain("Playwrite cursive word");
    expect(pageSource).not.toContain("word-stroke-");
    expect(pageSource).not.toContain("word-guide-");
    expect(pageSource).not.toContain("Caveat");
    expect(pageSource).not.toContain("cursive-letter-animated");
    expect(pageSource).not.toContain(".match(");
    expect(pageSource).not.toContain("cursiveUpper");
    expect(pageSource).not.toContain("Cursive reference — numbered strokes");
    expect(pageSource).not.toContain("111516_5c9ec9f8.jpg");
    expect(pageSource).toContain("ScribeLetterErrorBoundary");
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

  it("keeps custom words as plain Playwrite text metadata", () => {
    expect(pageSource).toContain("aria-label={`Playwrite cursive word ${geometry.word}`}");
    expect(pageSource).toContain("fontFamily: \"'Playwrite US Trad Variable', cursive\"");
    expect(pageSource).toContain("Array.from(customWord)");
  });
});
