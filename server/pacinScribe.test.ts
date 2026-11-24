import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ALL_LETTERS, analyzeScribeStroke, PACIN_SCRIBE_COLORS, PACIN_SCRIBE_FEATURES, PACIN_SCRIBE_LETTERS, PACIN_SCRIBE_SIZES } from "../client/src/pages/PacinScribe";
import { CURSIVE_ALPHABET, getCursiveChar } from "../client/src/data/cursiveAlphabet";
import { SCHOOL_CURSIVE_STROKES, getSchoolCursiveStrokes } from "../client/src/data/schoolCursiveStrokes";
import { ZANER_BLOUSER_CURSIVE, ZANER_BLOUSER_GUIDES, getZanerBloserCursive, getZanerBloserWordGeometry } from "../client/src/data/zanerBloserCursive";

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
    expect(Object.keys(SCHOOL_CURSIVE_STROKES)).toHaveLength(62);
    for (const key of Object.keys(CURSIVE_ALPHABET)) {
      expect(getCursiveChar(key), `${key} Cursive`).toBe(key);
      expect(getSchoolCursiveStrokes(key).length, `${key} school-cursive strokes`).toBeGreaterThan(0);
    }
    expect(pageSource).toContain('@fontsource-variable/playwrite-us-trad');
    expect(pageSource).toContain("Playwrite US Trad Variable");
    expect(pageSource).toContain("function CursiveFontCanvas");
    expect(pageSource).toContain("CursivePlayLetter letter={displayLabel}");
    expect(pageSource).toContain("CursiveLetter letter={displayLabel}");
    expect(pageSource).not.toContain("CursiveStrokeCanvas");
    expect(pageSource).not.toContain("cursiveStrokes} strokeIdx");
    expect(pageSource).not.toContain("Caveat");
    expect(pageSource).not.toContain("cursive-letter-animated");
    expect(pageSource).not.toContain(".match(");
    expect(pageSource).not.toContain("cursiveUpper");
    expect(pageSource).not.toContain("Cursive reference — numbered strokes");
    expect(pageSource).not.toContain("111516_5c9ec9f8.jpg");
    expect(pageSource).toContain("ScribeLetterErrorBoundary");
    expect(getSchoolCursiveStrokes("R")[0]).toContain("M 22 52 C 10 34 30 16 56 18");
    expect(getSchoolCursiveStrokes("R")).toHaveLength(4);
    for (const key of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz") {
      expect(getSchoolCursiveStrokes(key).length, `${key} true cursive`).toBeGreaterThan(0);
    }
  });

  it("keeps Zaner-Bloser geometry and stroke metadata separate from the UI", () => {
    expect(Object.keys(ZANER_BLOUSER_CURSIVE)).toHaveLength(62);
    expect(ZANER_BLOUSER_GUIDES).toMatchObject({ headline: 20, xHeight: 80, baseline: 140, descender: 180 });
    for (const key of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz") {
      const geometry = getZanerBloserCursive(key);
      expect(geometry.curriculum).toContain("Zaner-Bloser");
      expect(geometry.strokes.length).toBeGreaterThan(0);
      expect(geometry.strokes[0]).toMatchObject({ order: 1, start: expect.any(Object), end: expect.any(Object), direction: expect.any(String) });
      expect(geometry.bounds.maxX).toBeGreaterThan(geometry.bounds.minX);
      expect(geometry.connections.begin.entry).toBe("entry-swoop");
    }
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

  it("generates connected vector guides for custom words", () => {
    const geometry = getZanerBloserWordGeometry("Rat");
    expect(geometry.word).toBe("Rat");
    expect(geometry.letters).toEqual(["R", "a", "t"]);
    expect(geometry.joinCount).toBe(2);
    expect(geometry.segments.filter(segment => segment.kind === "join")).toHaveLength(2);
    expect(geometry.width).toBeGreaterThan(200);
    expect(geometry.segments.every(segment => segment.path.startsWith("M "))).toBe(true);
  });
});
