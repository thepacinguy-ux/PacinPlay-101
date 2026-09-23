import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GROUPS, PARTS } from "../client/src/pages/PacinRC";

const root = new URL("../", import.meta.url);
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinGameHub.tsx", root), "utf8");
const constants = readFileSync(new URL("client/src/const.ts", root), "utf8");

describe("PacinRC arcade module", () => {
  it("registers the route and Arcade catalogue entry", () => {
    expect(app).toContain('path={"/rc"}');
    expect(hub).toContain('name: "PacinRC"');
    expect(hub).toContain('route: "/rc"');
  });
  it("uses managed artwork and includes all upgrade groups", () => {
    expect(constants).toContain("PACINRC_LOGO");
    expect(GROUPS).toHaveLength(7);
    expect(PARTS.motors).toHaveLength(3);
    expect(PARTS.batteries[2].price).toBe(1100);
  });
});
