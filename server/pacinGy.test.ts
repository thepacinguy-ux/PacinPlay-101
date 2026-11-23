import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinPlayHub.tsx", root), "utf8");
const page = readFileSync(new URL("client/src/pages/PacinGy.tsx", root), "utf8");
const constants = readFileSync(new URL("client/src/const.ts", root), "utf8");

describe("PacinGy gyro balance lab", () => {
  it("registers the route and home shortcut", () => {
    expect(app).toContain('const PacinGy = lazy(() => import("./pages/PacinGy"))');
    expect(app).toContain('<Route path={"/gy"} component={PacinGy} />');
    expect(hub).toContain("PacinGy · Gyro balance lab");
    expect(hub).toContain('route: "/gy"');
  });

  it("uses the supplied managed logo and browser sensor adaptation", () => {
    expect(constants).toContain("PACINGY_LOGO");
    expect(page).toContain("PACINGY_LOGO");
    expect(page).toContain("deviceorientation");
    expect(page).toContain("requestPermission");
    expect(page).toContain("manual preview");
  });

  it("provides the supplied flat/perpendicular, collapsible guide, proportional feedback, and reports", () => {
    expect(page).toContain("FLAT");
    expect(page).toContain("PERPENDICULAR");
    expect(page).toContain("OPERATOR GUIDE");
    expect(page).toContain("proportional haptic feedback");
    expect(page).toContain("REPORT");
    expect(page).toContain("All readings stay local");
    expect(page).not.toMatch(/Ghosty|Ghost/);
  });
});
