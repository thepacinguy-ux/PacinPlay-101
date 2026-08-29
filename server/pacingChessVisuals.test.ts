import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BOARD_THEMES, PIECE_STYLES } from "../shared/pieceStyles";

describe("PacingChess visual design contract", () => {
  it("exposes four piece designs and four board themes", () => {
    expect(Object.keys(PIECE_STYLES)).toEqual(["solid", "classic", "bold", "staunton", "futuristic", "steel", "ceramic", "holo", "marble", "wood3", "wire"]);
    expect(Object.keys(BOARD_THEMES)).toEqual(["traditional", "futuristic", "optimal", "dark", "steel", "concrete", "glass", "jam", "can", "guy", "por", "ant", "sco", "nig", "bra", "gha", "usa"]);
    expect(PIECE_STYLES.staunton.name).toContain("House of Staunton");
    expect(BOARD_THEMES.futuristic.name).toContain("Futuristic Blue");
    expect(BOARD_THEMES.optimal.name).toContain("Optimal Parchment");
  });

  it("keeps the supplied visual controls React-owned and persisted", () => {
    const controls = readFileSync(new URL("../client/src/components/ChessVisualControls.tsx", import.meta.url), "utf8");
    const board = readFileSync(new URL("../client/src/components/ChessBoard.tsx", import.meta.url), "utf8");
    const offline = readFileSync(new URL("../client/src/pages/OfflineGame.tsx", import.meta.url), "utf8");
    const floating = readFileSync(new URL("../client/src/components/ChessFloatingControls.tsx", import.meta.url), "utf8");
    const online = readFileSync(new URL("../client/src/pages/Game.tsx", import.meta.url), "utf8");
    const ai = readFileSync(new URL("../client/src/pages/AIGame.tsx", import.meta.url), "utf8");
    expect(controls).toContain("aria-pressed");
    expect(controls).toContain("BOARD_THEMES");
    expect(board).toContain("boardTheme");
    expect(offline).toContain('writePacingStorage(window.localStorage, "board:theme", boardTheme)');
    expect(controls).not.toContain("onclick");
    expect(controls).not.toContain("document.querySelector");
    expect(floating).toContain("startDrag");
    expect(floating).toContain("localStorage.setItem(STORAGE_KEY");
    expect(floating).toContain("PIECE_STYLES");
    expect(floating).toContain("BOARD_THEMES");
    expect(online).toContain("ChessFloatingControls");
    expect(ai).toContain("ChessFloatingControls");
  });

  it("includes supplied board palette classes and neon piece styling", () => {
    const css = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    const piece = readFileSync(new URL("../client/src/components/ChessPiece.tsx", import.meta.url), "utf8");
    expect(css).toContain(".board-traditional.square-light");
    expect(css).toContain(".board-optimal.square-dark");
    expect(css).toContain(".board-dark.square-light");
    expect(css).toContain(".board-jam.square-light");
    expect(css).toContain(".board-can.square-dark");
    expect(css).toContain(".board-guy.square-target");
    expect(piece).toContain('pieceStyle === "staunton"');
    expect(piece).toContain('pieceStyle === "steel"');
    expect(piece).toContain('pieceStyle === "ceramic"');
    expect(piece).toContain('pieceStyle === "holo"');
    expect(piece).toContain('pieceStyle === "marble"');
    expect(piece).toContain('pieceStyle === "wood3"');
    expect(piece).toContain('pieceStyle === "wire"');
    expect(piece).toContain('pieceStyle === "futuristic"');
  });
});
