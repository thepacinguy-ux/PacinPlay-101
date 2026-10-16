import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);
const page = readFileSync(new URL("client/src/pages/PacinGari.tsx", root), "utf8");
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinGameHub.tsx", root), "utf8");
const constants = readFileSync(new URL("client/src/const.ts", root), "utf8");
const css = readFileSync(new URL("client/src/index.css", root), "utf8");

describe("PacinGari RyGan clock wall", () => {
  it("registers the supplied managed logo and routed Life & Wellness shortcut", () => {
    expect(constants).toContain('PACINGARI_LOGO = "/manus-storage/103475_b252f18a.jpg"');
    expect(app).toContain('path={"/gari"} component={PacinGari}');
    expect(hub).toContain('name: "PacinGari"');
    expect(hub).toContain('route: "/gari"');
  });

  it("includes the supplied RyGan themes, city clocks, and local controls", () => {
    expect(page).toContain('export const RYGAN_THEMES');
    expect(page).toContain('"Toronto"');
    expect(page).toContain('"Mumbai"');
    expect(page).toContain("PacinGari RyGan");
    expect(page).toContain("world clock wall");
    expect(page).toContain("Mmm...");
    expect(page).toContain("Let's go!");
    expect(page).toContain('alt="PacinGuy Productions- PcinGame Universe"');
  });

  it("has mobile-first clock-wall styling", () => {
    expect(css).toContain(".pacingari-clock-grid");
    expect(css).toContain("@media(max-width:520px)");
    expect(css).toContain(".pacingari-theme-buttons");
  });
});
