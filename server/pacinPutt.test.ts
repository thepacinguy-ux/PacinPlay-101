import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("PacinPutt", () => {
  const page = readFileSync(new URL("../client/src/pages/PacinPutt.tsx", import.meta.url), "utf8");
  const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
  const hub = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

  it("implements the supplied production golf module", () => {
    expect(page).toContain("COURSE_17");
    expect(page).toContain("Spirit Alley");
    expect(page).toContain("14 CLUBS MAX");
    expect(page).toContain("Complete hole");
    expect(page).toContain("Swipe up to drive");
    expect(page).toContain("onPointerDown");
    expect(page).toContain("WIND");
    expect(page).toContain("SCORECARD · STROKES PER HOLE");
  });

  it("is registered as a dedicated route and hub shortcut", () => {
    expect(app).toContain('path={"/putt"} component={PacinPutt}');
    expect(app).toContain('putt: "PacinPutt"');
    expect(hub).toContain('name: "PacinPutt", route: "/putt"');
    expect(hub).toContain("PACINPUTT_LOGO");
  });
});
