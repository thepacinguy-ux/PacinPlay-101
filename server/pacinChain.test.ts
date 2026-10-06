import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PACINCHAIN_ANIMATION_COUNT, PACINCHAIN_COLOR_COUNT, PACINCHAIN_EFFECT_COUNT, PACINCHAIN_FONT_COUNT, PACINCHAIN_RING_COUNT, PACINCHAIN_STICKER_COUNT, PACINCHAIN_TEMPLATE_COUNT, PACINCHAIN_TEXTURE_COUNT, PACINCHAIN_VERSION } from "../client/src/pages/PacinChain";
import { PACINARK_MISSION_CATALOGUE } from "../shared/pacinMasterRegistry";
import { getPacingOsModule } from "../shared/pacingOsModuleMap";

const root = new URL("../", import.meta.url);
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinGameHub.tsx", root), "utf8");
const ark = readFileSync(new URL("client/src/pages/PacinARK.tsx", root), "utf8");
const page = readFileSync(new URL("client/src/pages/PacinChain.tsx", root), "utf8");
const constants = readFileSync(new URL("client/src/const.ts", root), "utf8");
const header = readFileSync(new URL("client/src/components/PacingOsHeader.tsx", root), "utf8");


describe("PacinChain module 57", () => {
  it("registers the canonical mission, route, hub shortcut, tactical metadata, and managed logo", () => {
    expect(PACINARK_MISSION_CATALOGUE).toHaveLength(57);
    expect(PACINARK_MISSION_CATALOGUE.at(-1)).toMatchObject({ n: 57, title: "PacinChain", cat: "MIND & PUZZLE" });
    expect(app).toContain('path={"/chain"}');
    expect(hub).toContain('number: 57, name: "PacinChain"');
    expect(hub).toContain('route: "/chain"');
    expect(ark).toContain('PacinChain: "/chain"');
    expect(constants).toContain('PACINCHAIN_LOGO = "/manus-storage/101122_df2a1b41.jpg"');
    expect(getPacingOsModule("PacinChain")).toMatchObject({ k: "PacinChain", cat: "MIND & PUZZLE", sym: "⛓" });
  });

  it("keeps the supplied creation surface local-first and browser-native", () => {
    expect(PACINCHAIN_VERSION).toBe("5.1.0");
    expect(PACINCHAIN_TEMPLATE_COUNT).toBe(40);
    expect(PACINCHAIN_RING_COUNT).toBe(32);
    expect(PACINCHAIN_STICKER_COUNT).toBe(52);
    expect(PACINCHAIN_COLOR_COUNT).toBe(30);
    expect(PACINCHAIN_TEXTURE_COUNT).toBe(25);
    expect(PACINCHAIN_FONT_COUNT).toBe(25);
    expect(PACINCHAIN_EFFECT_COUNT).toBe(25);
    expect(PACINCHAIN_ANIMATION_COUNT).toBe(7);
    expect(page).toContain("PACINCHAIN // KEYCHAIN BUILDER · PRODUCTION LAB 5.1");
    expect(page).toContain("5.1 · one box · animated · JPEG export");
    expect(page).toContain("pacin-chain-51-toolbar");
    expect(page).toContain("ADD CHERRY BLOOM");
    expect(page).toContain("pacin-chain-one-box-header");
    expect(page).toContain("KEYCHAIN COMPONENTS · ONE BOX · COLLAPSIBLE CONTROLS");
    expect(page).toContain("pacin-chain-operator-section");
    expect(page).toContain("pacin-chain-add-text");
    expect(page).toContain("pacin-chain-preview");
    expect(page).toContain("pacin-chain-collapsible-controls");
    expect(page).toContain("pacin-chain-scroll-bed");
    expect(page).toContain("pacin-chain-control-header");
    expect(page).toContain("ANIMATE ·");
    expect(page).toContain("exportJpeg");
    expect(page).toContain("image/jpeg");
    expect(page).toContain("EXPORT JPEG");
    expect(page).toContain("navigator.share");
    expect(page).toContain("setPlaced((current) => current.slice(0, -1))");
    expect(page).toContain("OPERATOR TEXT INPUT");
    expect(page).toContain("SIZER · KEYCHAIN");
    expect(page).toContain("beginDrag");
    expect(page).toContain("resizeSelected");
    expect(header).toContain("logoSrc?: string");
    expect(page).not.toMatch(/Ghosty|Ghost/);
  });
});
