import { describe, expect, it } from "vitest";
import { BRISCOLA_VALUES, CANTINA_TRACKS, DECK_MATRICES, generateDeck } from "../client/src/pages/PacinCantina";
import { readFileSync } from "node:fs";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");
const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
const pageSource = readFileSync(new URL("../client/src/pages/PacinCantina.tsx", import.meta.url), "utf8");

describe("PacinCantina contracts", () => {
  it("generates a complete regional 40-card deck with unique cards", () => {
    for (const region of Object.keys(DECK_MATRICES) as Array<keyof typeof DECK_MATRICES>) {
      const deck = generateDeck(region, () => 0.5);
      expect(deck).toHaveLength(40);
      expect(new Set(deck.map(card => card.id)).size).toBe(40);
      expect(new Set(deck.map(card => card.suit)).size).toBe(4);
    }
  });

  it("preserves the Briscola point hierarchy", () => {
    expect(BRISCOLA_VALUES[1]).toBe(11);
    expect(BRISCOLA_VALUES[3]).toBe(10);
    expect(BRISCOLA_VALUES[10]).toBe(4);
    expect(BRISCOLA_VALUES[9]).toBe(3);
    expect(BRISCOLA_VALUES[8]).toBe(2);
    expect(BRISCOLA_VALUES[7]).toBe(0);
  });

  it("ships the selectable Napoletane Deck with four Italian suits and the supplied sprite artwork", () => {
    expect(DECK_MATRICES.napoletane.name).toBe("NAPOLETANE DECK");
    expect(DECK_MATRICES.napoletane.suits.map(suit => suit.id)).toEqual(["Denari", "Coppe", "Bastoni", "Spade"]);
    const deck = generateDeck("napoletane", () => 0.5);
    expect(deck).toHaveLength(40);
    expect(new Set(deck.map(card => card.suit))).toEqual(new Set(["Denari", "Coppe", "Bastoni", "Spade"]));
    expect(pageSource).toContain("NAPOLETANE_SHEET_ASSET");
    expect(pageSource).toContain("/manus-storage/109628_2268ab91.jpg");
    expect(pageSource).toContain("Settings · Card Deck");
    expect(pageSource).toContain("NAPOLETANE DECK");
  });

  it("provides three generated music tracks with playable note sequences", () => {
    expect(CANTINA_TRACKS).toHaveLength(3);
    expect(CANTINA_TRACKS.every(track => track.tempo > 0 && track.notes.length >= 4)).toBe(true);
    expect(pageSource).toContain("AudioContext");
    expect(pageSource).toContain("startMusic");
    expect(pageSource).toContain("stopMusic");
    expect(pageSource).toContain("Toggle cantina audio");
  });

  it("registers the route, logo, Card Table entry, and regional gameplay contracts", () => {
    expect(appSource).toContain('path={"/cantina"}');
    expect(hubSource).toContain('name: "PacinCantina"');
    expect(hubSource).toContain('route: "/cantina"');
    expect(hubSource).toContain("PACINCANTINA_LOGO");
    expect(constSource).toContain('PACINCANTINA_LOGO = "/manus-storage/102006_cf607d87_eb899b00.webp"');
    expect(pageSource).toContain("Deck Matrix Selection");
    expect(pageSource).toContain("BRISCOLA");
    expect(pageSource).toContain("SCOPONE");
    expect(pageSource).toContain("pacincantina_pin");
  });
});
