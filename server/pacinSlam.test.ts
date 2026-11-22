import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("PacinSlam", () => {
  const page = readFileSync(new URL("../client/src/pages/PacinSlam.tsx", import.meta.url), "utf8");
  const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
  const hub = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");

  it("implements the supplied RyGan 01 basketball hero", () => {
    expect(page).toContain("8-frame");
    expect(page).toContain("hangSeconds: 0.4");
    expect(page).toContain("rimBendDegrees: 15");
    expect(page).toContain("FIRE HOOP ON");
    expect(page).toContain("pointerdown");
    expect(page).toContain("threepoint");
    expect(page).toContain("PacinSlam");
  });

  it("is registered as a dedicated route and hub shortcut", () => {
    expect(app).toContain('path={"/slam"} component={PacinSlam}');
    expect(app).toContain('slam: "PacinSlam"');
    expect(hub).toContain('name: "PacinSlam", route: "/slam"');
    expect(hub).toContain("PACINSLAM_LOGO");
  });
});
