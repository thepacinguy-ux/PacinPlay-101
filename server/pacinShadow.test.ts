import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SHADOWS } from "../client/src/pages/PacinShadow";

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
    expect(SHADOWS.length).toBeGreaterThanOrEqual(40);
    expect(SHADOWS.every((shadow) => shadow.aliases.length >= 3)).toBe(true);
  });
});
