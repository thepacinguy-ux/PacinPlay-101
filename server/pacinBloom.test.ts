import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PACING_OS_MODULE_MAP, PACING_OS_SPECIAL_MODULES, getPacingOsModule } from "@shared/pacingOsModuleMap";

const root = new URL("../", import.meta.url);
const bloom = readFileSync(new URL("client/src/components/PacinBloomBox.tsx", root), "utf8");

describe("PacinPlay Bloom Edition", () => {
  it("keeps the canonical 57-module core and adds only the routed PacinGy wellness extension", () => {
    expect(PACING_OS_MODULE_MAP).toHaveLength(57);
    expect(PACING_OS_SPECIAL_MODULES.PacinGy).toMatchObject({ cat: "LIFE & WELLNESS", col: "#00FF88", bloom: "✿" });
    expect(getPacingOsModule("PacinDrop")).toMatchObject({ bloom: "🌿", bg: "#0A2516" });
  });

  it("includes the supplied Bloom Edition interaction model", () => {
    expect(bloom).toContain("PACINGUY BLOOM OS");
    expect(bloom).toContain("GREEN PROTOCOL");
    expect(bloom).toContain("MIND & PUZZLE");
    expect(bloom).toContain("aria-selected={filter === item}");
    expect(bloom).toContain("onOpen(module)");
    expect(bloom).toContain("routes[module.k] ? \"OPEN\" : \"GUIDE\"");
  });
});
