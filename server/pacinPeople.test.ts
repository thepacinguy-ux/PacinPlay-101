import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../client/src/pages/PacinPeople.tsx", import.meta.url), "utf8");
const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hub = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const catalogue = readFileSync(new URL("../shared/pacinOperatorCatalogue.ts", import.meta.url), "utf8");

 describe("PacinPeople Life & Wellness module", () => {
  it("is visible from the Life & Wellness sector and has its own route", () => {
    expect(hub).toContain('name: "PacinPeople"');
    expect(hub).toContain('route: "/people"');
    expect(hub).toContain("PACINPEOPLE_LOGO");
    expect(app).toContain('path={"/people"} component={PacinPeople}');
  });

  it("is catalogued under Life & Wellness", () => {
    expect(catalogue).toContain('{ id: 59, key: "PacinPeople", name: "PacinPeople", category: "LIFE AND WELLNESS"');
  });

  it("preserves the supplied logo and keeps the avatar matrix self-contained", () => {
    expect(page).toContain("PACINPEOPLE_LOGO");
    expect(page).toContain("PacinPeople");
    expect(page).toContain('href="/people"');
    expect(page).toContain('alt="PacinGuy Productions- PcinGame Universe"');
  });
});
