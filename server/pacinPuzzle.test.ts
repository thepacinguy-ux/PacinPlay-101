import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { VIRTUAL_OPPONENT_HELP_QUOTES, ASSEMBLY_PUZZLES, CAPITAL_SCAVENGE_WORDS, CROSSWORD_CLUES, CROSSWORD_NUMBERING, MASTER_FLASHCARDS, createAssemblyOrder, createAssemblyTileOrder, createCapitalScavenge, createFlashcardReport, createFlashcardTracker, createScatteredWordSearch, createThemedWordSearch, createWordSearch, flashcardCategories, flashcardDeck, generateFlashcard, getAssemblyDimensions, getAssemblyReward, getPuzzleModeLabel, getStraightPath, getWordSearchLine, getWordSearchValue, isAssemblySolved, isCrosswordSolved, recordFlashcardAnswer, swapAssemblyPieces, toggleWordSearchCell } from "@shared/pacinPuzzle";

describe("PacinPuzzle Cognitive Puzzle Matrix engine", () => {
  it("creates deterministic crossword and word-search data", () => {
    expect(createWordSearch(11)).toEqual(createWordSearch(11));
    expect(createWordSearch(11)).toHaveLength(64);
    expect(getPuzzleModeLabel("crossword")).toBe("Crossword Matrix");
    expect(VIRTUAL_OPPONENT_HELP_QUOTES.length).toBeGreaterThanOrEqual(4);
    expect(CROSSWORD_CLUES.length).toBeGreaterThanOrEqual(3);
    const capital = createCapitalScavenge(7);
    expect(capital.words).toEqual(CAPITAL_SCAVENGE_WORDS);
    expect(capital.letters).toHaveLength(64);
    expect(getStraightPath(capital.paths.CAT[0], capital.paths.CAT.at(-1) ?? 0)).toEqual(capital.paths.CAT);
  });

  it("generates grade-aware cards and reports answers", () => {
    const card = generateFlashcard(10, 4);
    expect(card.grade).toBe(10);
    expect(card.options).toContain(card.correctAnswer);
    const gtaCard = generateFlashcard(4, 0, "Geography");
    expect(gtaCard.question).toContain("neighborhood");
    expect(gtaCard.category).toBe("Geography");
    expect(flashcardCategories(4)).toEqual(["Math", "Geography", "Trivia"]);
    expect(flashcardDeck(4, "Math")).toHaveLength(75);
    let tracker = createFlashcardTracker();
    tracker = recordFlashcardAnswer(tracker, 10, true);
    tracker = recordFlashcardAnswer(tracker, 10, false);
    expect(createFlashcardReport(tracker)).toContain("Overall Accuracy: 50%");
    expect(createFlashcardReport(tracker)).toContain("Grade 10: 50% (1/2)");
  });

  it("provides the supplied Assembly Action catalog and safe difficulty rules", () => {
    expect(ASSEMBLY_PUZZLES).toHaveLength(9);
    expect(ASSEMBLY_PUZZLES.map((puzzle) => puzzle.name)).toContain("CN Tower");
    expect(getAssemblyDimensions("easy")).toEqual({ columns: 3, rows: 3 });
    expect(getAssemblyDimensions("medium")).toEqual({ columns: 6, rows: 3 });
    expect(getAssemblyDimensions("hard")).toEqual({ columns: 6, rows: 6 });
    expect(getAssemblyReward("easy")).toBe(50);
    expect(getAssemblyReward("hard")).toBe(200);
    expect(createAssemblyTileOrder("hard", 4)).toHaveLength(36);
    expect(createAssemblyTileOrder("medium", 4)).toEqual(createAssemblyTileOrder("medium", 4));
    expect(isAssemblySolved([0, 1, 2])).toBe(true);
    expect(isAssemblySolved([1, 0, 2])).toBe(false);
  });

  it("supports the supplied master-engine content contracts", () => {
    expect(MASTER_FLASHCARDS).toHaveLength(150);
    expect(new Set(MASTER_FLASHCARDS.map((card) => card.cat))).toEqual(new Set(["Math", "Science", "Language", "Canada"]));
    expect(CROSSWORD_NUMBERING.flat().filter(Boolean).length).toBeGreaterThan(4);
    expect(isCrosswordSolved(["R", "I", "P", "O", "S"])).toBe(true);
    expect(isCrosswordSolved(["R", "I", "P", "X", "S"])).toBe(false);
    const themed = createThemedWordSearch("tech", 11);
    expect(themed.words).toContain("KINETIC");
    expect(themed.letters.slice(0, 7).join("")).toBe("KINETIC");
  });

  it("toggles word-search cells without duplicates", () => {
    expect(toggleWordSearchCell([], 4)).toEqual([4]);
    expect(toggleWordSearchCell([4], 4)).toEqual([]);
    expect(toggleWordSearchCell([9], 4)).toEqual([4, 9]);
  });

  it("creates deterministic scattered eight-direction placements with jumbled clues", () => {
    const first = createScatteredWordSearch("tech", 11, 8);
    const second = createScatteredWordSearch("tech", 11, 8);
    expect(first).toEqual(second);
    expect(first.letters).toHaveLength(64);
    expect(first.placements).toHaveLength(4);
    expect(first.placements.every((placement) => placement.cells.length === placement.word.length)).toBe(true);
    const placement = first.placements[0];
    expect(getWordSearchValue(first.letters, placement.cells)).toBe(placement.word);
    expect(getWordSearchValue(first.letters, [...placement.cells].reverse())).toBe(placement.word.split("").reverse().join(""));
    expect(getWordSearchLine(0, 18, 8)).toEqual([0, 9, 18]);
    expect(first.placements.some((item) => item.jumbled !== item.word)).toBe(true);
  });

  it("swaps assembly fragments safely", () => {
    const order = createAssemblyOrder();
    expect(order).toHaveLength(9);
    expect(swapAssemblyPieces(order, 0, 1)).toEqual([order[1], order[0], ...order.slice(2)]);
    expect(swapAssemblyPieces(order, 0, 0)).toEqual(order);
    expect(swapAssemblyPieces(order, -1, 1)).toEqual(order);
  });

  it("registers the separate offline route and supplied artwork", () => {
    const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
    const page = readFileSync(new URL("../client/src/pages/PacinPuzzle.tsx", import.meta.url), "utf8");
    const hub = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");
    const styles = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(app).toContain('path={"/puzzle"}');
    expect(page).toContain("PACINPUZZLE_LOGO");
    expect(page).toContain("getPuzzleModeLabel(item)");
    expect(page).toContain('"crossword", "wordsearch", "assembly", "flashcards"');
    expect(page).not.toContain('mode === "capital"');
    expect(page).toContain("pacinpuzzle-crossword");
    expect(page).toContain("CROSSWORD_CLUES");
    expect(page).toContain("CLUES");
    expect(page).toContain("pacinpuzzle-word-grid");
    expect(page).toContain("createScatteredWordSearch");
    expect(page).toContain("8-DIRECTION PROTOCOL");
    expect(page).toContain("beginWordSelection");
    expect(page).not.toContain("CAPITAL SCAVENGE");
    expect(page).not.toContain("Straight lines only");
    expect(page).toContain("DynamicJoystick");
    expect(page).toContain("Earth Protocol dynamic joystick");
    expect(page).toContain("pacinpuzzle-assembly-grid");
    expect(page).toContain("pacinpuzzle-assembly-selector");
    expect(page).toContain("EASY 3×3");
    expect(page).toContain("Hint · 2 sec");
    expect(page).toContain("ASSET RECONSTRUCTED");
    expect(page).toContain("cool cool cool");
    expect(page).toContain("Reset assembly");
    expect(page).toContain("resetPuzzle");
    expect(page).toContain("Flashcard Matrix");
    expect(page).toContain("pacinpuzzle-grade-bar");
    expect(page).toContain("pacinpuzzle-category-bar");
    expect(page).toContain("pacinpuzzle-answer-grid");
    expect(page).toContain("pacinpuzzle-flash-root");
    expect(page).toContain("pacinpuzzle-flashcard");
    expect(page).toContain("clearFlashcardResponse");
    expect(styles).toContain("max-height: calc(100dvh - 330px)");
    expect(page).toContain("GRADE {item}");
    expect(page).toContain("Not quite.");
    expect(page).toContain("Array.from({ length: 10 }");
    expect(hub).toContain("PacinPuzzle");
    expect(page).toContain("COGNITIVE PUZZLE MATRIX");
    expect(page).toContain("4 SUB-MODULES");
    expect(page).toContain("Virtual Opponent");
  });
});
