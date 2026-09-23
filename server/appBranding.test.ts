import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);

describe("PacinGuy Universe branding", () => {
  it("uses the canonical PWA document title", () => {
    const html = readFileSync(new URL("client/index.html", root), "utf8");
    expect(html).toContain("<title>PacinGuy Universe</title>");
    expect(html).not.toContain("Turn-Based Chess Game for WhatsApp");
  });
});
