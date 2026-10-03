import { describe, expect, it } from "vitest";
import { PACIN_BUNDLES, PACIN_FINAL_BUNDLES, PACIN_MODULE_COUNT, PACIN_MODULES, PACIN_ONE_BOX_VERSION } from "../shared/pacinToolsRegistry";

describe("PacinTools one-box v3.2 registry", () => {
  it("preserves the supplied version, offline module records, and bundle metadata", () => {
    expect(PACIN_ONE_BOX_VERSION).toBe("3.2.0");
    expect(PACIN_MODULE_COUNT).toBe(55);
    expect(PACIN_MODULES).toHaveLength(57);
    expect(PACIN_MODULES.every((module) => module.offline)).toBe(true);
    expect(PACIN_MODULES.some((module) => module.isManager)).toBe(true);
    expect(PACIN_BUNDLES).toHaveLength(12);
    expect(PACIN_BUNDLES.reduce((total, bundle) => total + bundle.count, 0)).toBe(57);
  });

  it("keeps the supplied neutral bundle names and manager record", () => {
    expect(PACIN_MODULES.find((module) => module.id === "pacinArk")?.name).toBe("PacinARK");
    expect(PACIN_BUNDLES.map((bundle) => bundle.id)).toContain("PacinTools");
    expect(PACIN_BUNDLES.map((bundle) => bundle.id)).toContain("System");
  });

  it("preserves the supplied final cross-bundle memberships", () => {
    expect(Object.keys(PACIN_FINAL_BUNDLES)).toHaveLength(10);
    expect(PACIN_FINAL_BUNDLES.PacinKids).toContain("PacinChef");
    expect(PACIN_FINAL_BUNDLES.PacinKids).not.toContain("PacinARK");
    expect(PACIN_FINAL_BUNDLES.PacinParty).toContain("PacinPoint");
    expect(PACIN_FINAL_BUNDLES.PacinArcade).toContain("PacinTruck");
  });
});
