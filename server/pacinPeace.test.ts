import { describe, expect, it } from "vitest";
import { PACINPEACE_CONFIG, PACINPEACE_STARTER_COUNT } from "../client/src/pages/PacinPeace";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const pageSource = readFileSync(new URL("client/src/pages/PacinPeace.tsx", root), "utf8");
const appSource = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hubSource = readFileSync(new URL("client/src/pages/PacinPlayHub.tsx", root), "utf8");
const constSource = readFileSync(new URL("client/src/const.ts", root), "utf8");

describe("PacinPeace Mind module", () => {
  it("ships the all-ages starter deck and wellness configuration", () => {
    expect(PACINPEACE_STARTER_COUNT).toBe(60);
    expect(PACINPEACE_CONFIG.name).toBe("PacinPeace");
    expect(PACINPEACE_CONFIG.sector).toBe("Life & Wellness");
  });
  it("registers the route, logo, starter content, and local-first controls", () => {
    expect(appSource).toContain('path={"/peace"}');
    expect(hubSource).toContain('name: "PacinPeace"');
    expect(hubSource).toContain('route: "/peace"');
    expect(constSource).toContain('PACINPEACE_LOGO = "/manus-storage/102071_f9edb2da_d2dc7955.webp"');
    expect(pageSource).toContain("PacinPeace × Mind");
    expect(pageSource).toContain("TAP FOR PEACE");
    expect(pageSource).toContain("Would You Rather");
    expect(pageSource).toContain("Tongue Twisters");
    expect(pageSource).toContain("pacinpeace_content_v1");
    expect(pageSource).toContain("pacinpeace_favorites_v1");
    expect(pageSource).toContain("pacinpeace_pool_v1");
    expect(pageSource).not.toContain("LOCAL CONTENT BOX");
    expect(pageSource).not.toContain("loadJson");
    expect(pageSource).not.toContain("pacinpeace-content.json");
    expect(pageSource).toContain("toggleWake");
  });
});
