import { describe, expect, it } from "vitest";
import { PERIMETER_ASSETS, beginPerimeterBattle, canPlacePerimeterAsset, clearPerimeterDeployment, createPerimeterState, executePerimeterAiStrike, getPerimeterPlacementCells, isPerimeterSetupComplete, perimeterAssetAt, placePerimeterAsset, removePerimeterAsset, selectPerimeterAsset, strikePerimeterTarget, togglePerimeterOrientation } from "@shared/pacinPerimeter";

describe("PacinPerimeter tactical strike engine", () => {
  it("starts with a 10x10 dual matrix and five unplaced assets", () => {
    const state = createPerimeterState();
    expect(state.operatorGrid).toHaveLength(10);
    expect(state.operatorGrid.every((row) => row.length === 10)).toBe(true);
    expect(state.operatorAssets).toHaveLength(5);
    expect(state.operatorAssets.every((asset) => !asset.placed)).toBe(true);
    expect(state.operatorGrid.flat()).toHaveLength(100);
  });

  it("rejects deployments that run out of bounds or overlap", () => {
    const state = createPerimeterState();
    expect(canPlacePerimeterAsset(state.operatorGrid, 0, 8, 3, "horizontal")).toBe(false);
    expect(canPlacePerimeterAsset(state.operatorGrid, 0, 0, 3, "horizontal")).toBe(true);
    const placed = placePerimeterAsset(state, 0, 0);
    expect(canPlacePerimeterAsset(placed.operatorGrid, 0, 1, 2, "horizontal")).toBe(false);
  });

  it("places all five assets and only then starts the kinetic phase", () => {
    let state = createPerimeterState();
    const placements = [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0]] as const;
    for (let index = 0; index < placements.length; index += 1) {
      state = selectPerimeterAsset(state, PERIMETER_ASSETS[index].key);
      state = placePerimeterAsset(state, placements[index][0], placements[index][1]);
    }
    expect(isPerimeterSetupComplete(state)).toBe(true);
    expect(state.operatorGrid.flat().filter((cell) => cell === 1)).toHaveLength(17);
    expect(beginPerimeterBattle(state).phase).toBe("battle");
  });

  it("supports placement preview, targeted removal, and clearing the operator grid", () => {
    const selected = selectPerimeterAsset(createPerimeterState(), "T");
    expect(getPerimeterPlacementCells(selected, 2, 3)).toEqual([[2, 3], [2, 4]]);
    const placed = placePerimeterAsset(selected, 2, 3);
    expect(perimeterAssetAt(placed, 2, 3)).toBe("T");
    const removed = removePerimeterAsset(placed, "T");
    expect(perimeterAssetAt(removed, 2, 3)).toBeNull();
    expect(removed.operatorAssets.find((asset) => asset.key === "T")?.placed).toBe(false);
    const cleared = clearPerimeterDeployment(placed);
    expect(cleared.operatorGrid.flat().every((cell) => cell === 0)).toBe(true);
    expect(cleared.operatorAssets.every((asset) => !asset.placed)).toBe(true);
  });

  it("supports orientation changes during setup", () => {
    const state = createPerimeterState();
    expect(togglePerimeterOrientation(state).orientation).toBe("vertical");
  });

  it("marks target strikes as hits or misses and hands the turn to the AI", () => {
    let state = createPerimeterState();
    const placements = [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0]] as const;
    for (let index = 0; index < placements.length; index += 1) { state = selectPerimeterAsset(state, PERIMETER_ASSETS[index].key); state = placePerimeterAsset(state, placements[index][0], placements[index][1]); }
    state = beginPerimeterBattle(state);
    state = strikePerimeterTarget(state, 1, 1);
    expect(state.saboteurGrid[1][1]).toBe(3);
    expect(state.turn).toBe("saboteur");
    const ai = executePerimeterAiStrike(state, () => 0);
    expect(ai.turn).toBe("operator");
    expect(ai.operatorGrid.flat().some((cell) => cell === 2 || cell === 3)).toBe(true);
  });

  it("ignores duplicate target strikes and reaches operator victory after all 17 hits", () => {
    let state = createPerimeterState();
    const placements = [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0]] as const;
    for (let index = 0; index < placements.length; index += 1) { state = selectPerimeterAsset(state, PERIMETER_ASSETS[index].key); state = placePerimeterAsset(state, placements[index][0], placements[index][1]); }
    state = beginPerimeterBattle(state);
    const targetCells: Array<[number, number]> = [[1,1],[1,2],[1,3],[1,4],[1,5],[3,7],[4,7],[5,7],[6,7],[6,2],[6,3],[6,4],[8,6],[8,7],[8,8],[5,9],[6,9]];
    for (const [row, col] of targetCells) state = strikePerimeterTarget(state, row, col);
    expect(state.hits).toBe(17);
    expect(state.phase).toBe("operator_win");
    expect(strikePerimeterTarget(state, 0, 0)).toBe(state);
  });
});
