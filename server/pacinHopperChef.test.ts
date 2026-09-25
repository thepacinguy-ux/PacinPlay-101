import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinGameHub.tsx", root), "utf8");
const constants = readFileSync(new URL("client/src/const.ts", root), "utf8");
const chef = readFileSync(new URL("client/src/pages/PacinChef.tsx", root), "utf8");

describe("PacinHopper and PacinChef arcade modules", () => {
  it("registers routes and Arcade entries", () => {
    expect(app).toContain('path={"/hopper"}');
    expect(app).toContain('path={"/chef"}');
    expect(hub).toContain('name: "PacinHopper"');
    expect(hub).toContain('name: "PacinChef"');
  });
  it("uses managed logos and gameplay labels", () => {
    expect(constants).toContain("PACINHOPPER_LOGO");
    expect(constants).toContain("PACINCHEF_LOGO");
    expect(hub).toContain('route: "/hopper"');
    expect(hub).toContain('route: "/chef"');
  });
  it("uses staged food-specific cooking windows and a safe flip window", () => {
    expect(chef).toContain("COOK_WINDOWS");
    expect(chef).toContain("cookingStage");
    expect(chef).toContain("stage: 0");
    expect(chef).toContain("FLIP ME · 75–90%");
    expect(chef).toContain("STAGE {cookGame.stage}/3");
  });
});
