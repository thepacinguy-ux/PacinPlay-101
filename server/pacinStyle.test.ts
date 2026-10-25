import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../client/src/pages/PacinStyle.tsx", import.meta.url), "utf8");
const constants = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hub = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinStyle rotating logo module", () => {
  it("uses all four supplied managed logo assets", () => {
    expect(constants).toContain("PACINSTYLE_LOGOS");
    expect(constants).toContain("105156_82d77b3c.jpg");
    expect(constants).toContain("105144_b9ca0659.jpg");
    expect(constants).toContain("105158_af1ee3f6.jpg");
    expect(constants).toContain("105159_bc1c6c0a.jpg");
  });

  it("randomizes on load and during operation with a manual random action", () => {
    expect(page).toContain("useState(() => randomIndex())");
    expect(page).toContain("setInterval");
    expect(page).toContain("Random action");
    expect(page).toContain("Shuffle logo");
    expect(page).toContain("Changes on load and may rotate during operation.");
  });

  it("keeps the shared standardized artwork alt text and is routed from Home", () => {
    expect(page).toContain("PacinGuy Productions- PcinGame Universe");
    expect(app).toContain('style: "PacinStyle"');
    expect(app).toContain('path={"/style"}');
    expect(hub).toContain('name: "PacinStyle"');
    expect(hub).toContain('route: "/style"');
  });
});
