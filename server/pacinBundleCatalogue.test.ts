import { describe, expect, it } from "vitest";
import { PACIN_BUNDLE_COUNT, PACIN_BUNDLES_SORTED, ALL_58_MODULES } from "../shared/pacinBundleCatalogue";
import { PACIN_MODULES } from "../shared/pacinOperatorCatalogue";
import { readFileSync } from "node:fs";

const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");

describe("Pacin ten-bundle operator catalogue", () => {
  it("exposes ten bundles with the supplied labels and ages", () => {
    expect(PACIN_BUNDLE_COUNT).toBe(10);
    expect(PACIN_BUNDLES_SORTED.PacinKids.label).toBe("BIG BUTTONS, SIMPLE");
    expect(PACIN_BUNDLES_SORTED.PacinSports.label).toBe("HOCKEY, PONG, RACING");
    expect(PACIN_BUNDLES_SORTED.PacinCreate.modules).toContain("PacinGari");
  });

  it("covers every current operator module and sorts each bundle A-Z", () => {
    expect(ALL_58_MODULES).toHaveLength(PACIN_MODULES.length);
    const bundled = new Set(Object.values(PACIN_BUNDLES_SORTED).flatMap((bundle) => bundle.modules));
    expect(ALL_58_MODULES.every((module) => bundled.has(module))).toBe(true);
    for (const bundle of Object.values(PACIN_BUNDLES_SORTED)) {
      expect(bundle.modules).toEqual([...bundle.modules].sort());
    }
  });

  it("registers the three supplied sports logos", () => {
    expect(constSource).toContain("PACINFOOT_LOGO");
    expect(constSource).toContain("PACINSLAM_LOGO");
    expect(constSource).toContain("PACINPUTT_LOGO");
    expect(constSource).toContain("103938_4de70770.jpg");
    expect(constSource).toContain("103937_30a6d85f.jpg");
    expect(constSource).toContain("103936_9a955705.jpg");
  });
});
