import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);

describe("PacinGuy Universe Android distribution link", () => {
  it("exposes the official com.pacinguy.universe Play Store listing from the install modal", () => {
    const modal = readFileSync(new URL("client/src/components/OfflineInstallModal.tsx", root), "utf8");
    expect(modal).toContain("https://play.google.com/store/apps/details?id=com.pacinguy.universe");
    expect(modal).toContain("Get Android App from Google Play");
    expect(modal).toContain('target="_blank"');
    expect(modal).toContain('rel="noopener noreferrer"');
  });
});
