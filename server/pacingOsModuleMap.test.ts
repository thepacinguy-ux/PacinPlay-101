import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getPacingOsModule, PACING_OS_MODULE_MAP } from "@shared/pacingOsModuleMap";

const root = new URL("../", import.meta.url);
const header = readFileSync(new URL("client/src/components/PacingOsHeader.tsx", root), "utf8");
const gy = readFileSync(new URL("client/src/pages/PacinGy.tsx", root), "utf8");

describe("PacingOS tactical module map", () => {
  it("derives exactly 57 entries from the canonical catalogue", () => {
    expect(PACING_OS_MODULE_MAP).toHaveLength(57);
    expect(getPacingOsModule("PacinDrop")).toMatchObject({ k: "PacinDrop", cat: "ARCADE", let: "DRP" });
    expect(getPacingOsModule("PacinARK")).toMatchObject({ k: "PacinARK", cat: "MARKET HUSTLE", let: "ARK" });
  });

  it("keeps PacinGy in Life & Wellness and uses tactical visual metadata", () => {
    expect(getPacingOsModule("PacinGy")).toMatchObject({ k: "PacinGy", cat: "LIFE & WELLNESS", sym: "◐", let: "GY" });
    expect(getPacingOsModule("PacinGy").col).toBe("#00FF88");
  });

  it("mounts the reusable header on PacinGy without legacy terminology", () => {
    expect(header).toContain("getPacingOsModule");
    expect(header).toContain("PACINGUY OS · TACTICAL MODULE · v1.4.2 · SECURE");
    expect(gy).toContain('import PacingOsHeader from "@/components/PacingOsHeader"');
    expect(gy).toContain('<PacingOsHeader moduleKey="PacinGy"');
    expect(header).not.toMatch(/Ghosty|Ghost/);
  });
});
