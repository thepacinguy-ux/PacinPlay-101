import { describe, expect, it } from "vitest";
import { PACIN_CATEGORIES, PACIN_MODULES, PACIN_MODULES_SORTED, PACIN_OPERATOR_MODULE_COUNT, getOperatorModulesByCategory, sortModulesAZ } from "../shared/pacinOperatorCatalogue";
import { readFileSync } from "node:fs";

const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("Pacin operator catalogue", () => {
  it("keeps the supplied five categories and 59-module sequence", () => {
    expect(PACIN_CATEGORIES).toEqual(["ARCADE", "BOARD ROOM", "MIND AND PUZZLE", "CARD TABLE", "LIFE AND WELLNESS"]);
    expect(PACIN_OPERATOR_MODULE_COUNT).toBe(59);
    expect(PACIN_MODULES[0]).toMatchObject({ id: 1, key: "PacinDrop", category: "ARCADE" });
    expect(PACIN_MODULES.at(-1)).toMatchObject({ id: 59, key: "PacinPeople", category: "LIFE AND WELLNESS" });
  });

  it("has the expected category distribution", () => {
    expect(PACIN_CATEGORIES.map((category) => getOperatorModulesByCategory(category).length)).toEqual([18, 9, 9, 6, 17]);
  });

  it("sorts each category alphabetically while retaining the five-category order", () => {
    expect(PACIN_MODULES_SORTED).toEqual(sortModulesAZ(PACIN_MODULES));
    for (const category of PACIN_CATEGORIES) {
      const keys = getOperatorModulesByCategory(category).map((module) => module.key);
      expect(keys).toEqual([...keys].sort((a, b) => a.localeCompare(b)));
    }
    expect(PACIN_MODULES_SORTED[0].key).toBe("PacinBounce");
    expect(PACIN_MODULES_SORTED.at(-1)?.key).toBe("PacinYard");
  });

  it("exposes the five-category presentation on the expandable Missions panel", () => {
    expect(hubSource).toContain("PACIN_OPERATOR_MODULE_COUNT");
    expect(hubSource).toContain("operator-category-strip");
    expect(hubSource).toContain("5 CATEGORIES");
  });
});
