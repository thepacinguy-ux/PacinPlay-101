import { describe, expect, it } from "vitest";
import { BOARD_TILES, CHANCE_CARDS, COMMUNITY_CHEST_CARDS, TOKENS, mergeSavedTorontoProperties, getPacinPolyBoardCoordinate } from "../shared/torontoBoard";

describe("Toronto Trade board data", () => {
  it("contains the requested Toronto landmarks, utilities, and GO stations", () => {
    const names = new Set(BOARD_TILES.map((tile) => tile.name));
    expect([...names]).toEqual(expect.arrayContaining([
      "CN Tower",
      "Toronto Eaton Centre",
      "Rogers Centre",
      "Yonge-Dundas Square",
      "Financial District",
      "Kensington Market",
      "The Annex",
      "Yorkville",
      "Queen West",
      "Distillery District",
      "Mississauga Square One",
      "Brampton Heart Lake",
      "Markham Pacific Mall",
      "Richmond Green Park",
      "Vaughan Mills",
      "High Park",
      "Toronto Islands",
      "Rouge National Park",
      "Edwards Gardens",
      "Scarborough Bluffs",
      "Toronto Hydro",
      "Toronto Water",
      "Union Station GO",
      "Square One GO Station",
      "Goreway Station GO",
      "Markham GO Station",
    ]));
  });

  it("merges new board tiles into older saved games without losing ownership", () => {
    const legacy = BOARD_TILES.filter((tile) => tile.id !== "rr_markham").map((tile) => ({ ...tile, owner: tile.id === "kensington" ? "you" : null }));
    const merged = mergeSavedTorontoProperties(legacy);
    expect(merged.some((tile) => tile.name === "Markham GO Station")).toBe(true);
    expect(merged.find((tile) => tile.id === "kensington")?.owner).toBe("you");
  });

  it("provides five distinct Toronto tokens", () => {
    expect(TOKENS).toHaveLength(5);
    expect(new Set(TOKENS.map((token) => token.id)).size).toBe(5);
  });

  it("provides both supplied event-card decks with Toronto-specific copy", () => {
    expect(CHANCE_CARDS.length).toBeGreaterThanOrEqual(3);
    expect(COMMUNITY_CHEST_CARDS.length).toBeGreaterThanOrEqual(3);
    expect(CHANCE_CARDS.some((card) => card.text.includes("traffic"))).toBe(true);
    expect(COMMUNITY_CHEST_CARDS.some((card) => card.text.includes("tax refund"))).toBe(true);
  });

  it("maps every live node to the 2D board perimeter", () => {
    expect(getPacinPolyBoardCoordinate(0)).toEqual({ row: 1, column: 1 });
    expect(getPacinPolyBoardCoordinate(10)).toEqual({ row: 1, column: 11 });
    expect(getPacinPolyBoardCoordinate(20)).toEqual({ row: 11, column: 11 });
    expect(getPacinPolyBoardCoordinate(30)).toEqual({ row: 11, column: 1 });
    expect(getPacinPolyBoardCoordinate(39)).toEqual({ row: 2, column: 1 });
  });
});
