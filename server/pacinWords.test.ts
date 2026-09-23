import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinGameHub.tsx", root), "utf8");
const constants = readFileSync(new URL("client/src/const.ts", root), "utf8");
const page = readFileSync(new URL("client/src/pages/PacinWords.tsx", root), "utf8");

describe("PacinWords premium word arcade", () => {
  it("registers its route, catalogue entry, and managed artwork", () => {
    expect(app).toContain('path={"/words"}');
    expect(hub).toContain('name: "PacinWords"');
    expect(hub).toContain('route: "/words"');
    expect(constants).toContain("PACINWORDS_LOGO");
  });
  it("contains the core board and scoring controls", () => {
    expect(page).toContain("15");
    expect(page).toContain("PLAY WORD");
    expect(page).toContain("BINGO");
    expect(page).toContain("STAR");
    expect(page).toContain("exchange");
    expect(page).toContain("WHATSAPP TURN");
    expect(page).toContain("#pw=");
    expect(page).toContain("chosen");
  });
});
