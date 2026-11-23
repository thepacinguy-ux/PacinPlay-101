import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("PacinPlay Universe application title", () => {
  it("exposes the configured title for the application shell", () => {
    const html = readFileSync(resolve(process.cwd(), "client/index.html"), "utf8");
    expect(html).toContain("<title>PacinPlay</title>");
    expect(html).toContain('name="application-name" content="PacinPlay"');
  });
});
