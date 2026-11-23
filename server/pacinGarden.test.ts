import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PACIN_GARDEN_SEEDS } from "../client/src/pages/PacinGarden";

const root = new URL("../", import.meta.url);
const appSource = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hubSource = readFileSync(new URL("client/src/pages/PacinPlayHub.tsx", root), "utf8");
const constSource = readFileSync(new URL("client/src/const.ts", root), "utf8");
const pageSource = readFileSync(new URL("client/src/pages/PacinGarden.tsx", root), "utf8");

describe("PacinGarden module", () => {
  it("keeps the supplied grow-loop seed roster and location modes", () => {
    expect(PACIN_GARDEN_SEEDS).toHaveLength(8);
    expect(PACIN_GARDEN_SEEDS.map((seed) => seed.id)).toContain("tomato");
    expect(pageSource).toContain("Wonderland");
    expect(pageSource).toContain("raised bed");
    expect(pageSource).toContain("NEXT DAY");
  });

  it("registers the route, logo, and Life & Wellness catalogue entry", () => {
    expect(appSource).toContain('path={"/garden"}');
    expect(hubSource).toContain('name: "PacinGarden"');
    expect(hubSource).toContain('route: "/garden"');
    expect(constSource).toContain('PACINGARDEN_LOGO = "/manus-storage/102069_51ab46f1_39597583.webp"');
  });
});
