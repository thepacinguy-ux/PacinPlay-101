import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const page = readFileSync(new URL("client/src/pages/AboutUs.tsx", root), "utf8");
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinGameHub.tsx", root), "utf8");

describe("About Us disclosure page", () => {
  it("is routed and linked from the main hub", () => {
    expect(app).toContain('path={"/about"} component={AboutUs}');
    expect(hub).toContain('href="/about"');
  });

  it("documents the avatar engine and local-first storage", () => {
    expect(page).toContain("WHAT IS PACINSTYLE?");
    expect(page).toContain("Y-up coordinates");
    expect(page).toContain("pacin_active_character");
    expect(page).toContain("pacin_avatar_registry");
  });

  it("uses the project terminology and accessibility contract", () => {
    expect(page).toContain("assisted generation tools");
    expect(page).not.toMatch(/Artificial Intelligence|\bAI\b|Ghost/i);
    expect(page).toContain('alt="PacinGuy Productions- PcinGame Universe"');
  });
});
