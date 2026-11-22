import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);

describe("PacinPlay branding", () => {
  it("uses the requested PWA document title", () => {
    const html = readFileSync(new URL("client/index.html", root), "utf8");
    expect(html).toContain("<title>PacinPlay</title>");
    expect(html).not.toContain("Turn-Based Chess Game for WhatsApp");
  });
});
