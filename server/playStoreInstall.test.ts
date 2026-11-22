import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);

describe("PacinPlay Universe Android distribution link", () => {
  it("exposes the official com.pacinguy.pacinplay Play Store listing from the install modal", () => {
    const modal = readFileSync(new URL("client/src/components/OfflineInstallModal.tsx", root), "utf8");
    expect(modal).toContain("https://play.google.com/store/apps/details?id=com.pacinguy.pacinplay");
    expect(modal).toContain("Get Android App from Google Play");
    expect(modal).toContain('target="_blank"');
    expect(modal).toContain('rel="noopener noreferrer"');
  });
});
