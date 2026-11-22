import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("PacinFoot", () => {
  const page = readFileSync(new URL("../client/src/pages/PacinFoot.tsx", import.meta.url), "utf8");
  const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
  const hub = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");

  it("implements the supplied four-mode RyGan Ref sports hero", () => {
    expect(page).toContain('soccer:');
    expect(page).toContain('hockey:');
    expect(page).toContain('rugby:');
    expect(page).toContain('field:');
    expect(page).toContain("GOAL! RYGAN REF APPROVES");
    expect(page).toContain("SAVED! Goalie read the shot");
    expect(page).toContain("ROUND ${round}/5");
    expect(page).toContain("pointerdown");
  });

  it("is registered as a dedicated route and hub shortcut", () => {
    expect(app).toContain('path={"/foot"} component={PacinFoot}');
    expect(app).toContain('foot: "PacinFoot"');
    expect(hub).toContain('name: "PacinFoot", route: "/foot"');
    expect(hub).toContain("PACINFOOT_LOGO");
  });
});
