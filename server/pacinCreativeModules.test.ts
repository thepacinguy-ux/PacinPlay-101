import { describe, expect, it } from "vitest";
import { createPopGrid, PACIN_POP_BUBBLE_COUNT } from "../client/src/pages/PacinPop";
import { PACIN_DOODLE_COLORS } from "../client/src/pages/PacinDoodle";
import { PACIN_SORT_ITEMS, scoreSortDecision } from "../client/src/pages/PacinSort";
import { readFileSync } from "node:fs";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
const popSource = readFileSync(new URL("../client/src/pages/PacinPop.tsx", import.meta.url), "utf8");

describe("PacinPop, PacinDoodle, and PacinSort contracts", () => {
  it("creates a 40-bubble pop grid and keeps every bubble initially active", () => {
    const grid = createPopGrid();
    expect(PACIN_POP_BUBBLE_COUNT).toBe(40);
    expect(grid).toHaveLength(40);
    expect(grid.every(value => value === false)).toBe(true);
  });

  it("preserves sort scoring and doodle palette contracts", () => {
    expect(PACIN_SORT_ITEMS).toHaveLength(175);
    expect(PACIN_SORT_ITEMS.some((item) => item.text.startsWith("Love Letter"))).toBe(true);
    expect(new Set(PACIN_SORT_ITEMS.map((item) => item.bin))).toEqual(new Set(["PAPER", "PLASTIC", "ORGANIC", "METAL", "GLASS", "LOVE"]));
    expect(scoreSortDecision(PACIN_SORT_ITEMS[0], "PAPER")).toBe(10);
    expect(scoreSortDecision(PACIN_SORT_ITEMS[0], "PLASTIC")).toBe(-5);
    expect(PACIN_DOODLE_COLORS).toHaveLength(6);
  });

  it("integrates the animated combo pop interaction without a network audio dependency", () => {
    expect(popSource).toContain("pacin-pop-wobble");
    expect(popSource).toContain("pacin-pop-squash");
    expect(popSource).toContain("pacin-pop-burst");
    expect(popSource).toContain("combo");
    expect(popSource).toContain("playPopSound");
    expect(popSource).not.toContain("cdn.pixabay.com");
    expect(popSource).toContain("useSound");
  });

  it("registers routes, logos, and catalogue entries for all three modules", () => {
    expect(appSource).toContain('path={"/pop"}');
    expect(appSource).toContain('path={"/doodle"}');
    expect(appSource).toContain('path={"/sort"}');
    expect(hubSource).toContain('name: "PacinPop"');
    expect(hubSource).toContain('name: "PacinDoodle"');
    expect(hubSource).toContain('name: "PacinSort"');
    expect(hubSource).toContain('route: "/pop"');
    expect(hubSource).toContain('route: "/doodle"');
    expect(hubSource).toContain('route: "/sort"');
    expect(constSource).toContain('PACINPOP_LOGO = "/manus-storage/PacinPop_69e9834d.jpg"');
    expect(constSource).toContain('PACINDOODLE_LOGO = "/manus-storage/PacinDoodle_eec22ea1.jpg"');
    expect(constSource).toContain('PACINSORT_LOGO = "/manus-storage/PacinSort_a72b8b8f.jpg"');
  });
});
