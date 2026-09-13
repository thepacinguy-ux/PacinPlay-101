export type PacinGraphDifficulty = "easy" | "medium" | "hard";

export type PacinGraphPuzzle = {
  solution: number[];
  current: number[];
  fixed: boolean[];
  difficulty: PacinGraphDifficulty;
};

export type PacinGraphMoveResult = { puzzle: PacinGraphPuzzle; accepted: boolean };

const BASE_GRID = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

const REMOVALS: Record<PacinGraphDifficulty, number> = { easy: 30, medium: 45, hard: 58 };

function shuffled(values: number[], random: () => number): number[] {
  const next = [...values];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  return next;
}

export function createPacinGraphPuzzle(difficulty: PacinGraphDifficulty = "medium", random = Math.random): PacinGraphPuzzle {
  const symbolMap = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9], random);
  const solution = BASE_GRID.flat().map((value) => symbolMap[value - 1]);
  const current = [...solution];
  shuffled(Array.from({ length: 81 }, (_, index) => index), random).slice(0, REMOVALS[difficulty]).forEach((index) => { current[index] = 0; });
  return { solution, current, fixed: current.map((value) => value !== 0), difficulty };
}

export function setPacinGraphValue(puzzle: PacinGraphPuzzle, index: number, value: number): PacinGraphMoveResult {
  if (index < 0 || index >= 81 || puzzle.fixed[index] || value < 0 || value > 9) return { puzzle, accepted: false };
  const current = [...puzzle.current];
  current[index] = value;
  return { puzzle: { ...puzzle, current }, accepted: true };
}

export function findPacinGraphConflicts(values: number[]): Set<number> {
  const conflicts = new Set<number>();
  const markGroup = (group: number[]) => {
    const seen = new Map<number, number[]>();
    group.forEach((index) => { const value = values[index]; if (value) seen.set(value, [...(seen.get(value) ?? []), index]); });
    seen.forEach((indexes) => { if (indexes.length > 1) indexes.forEach((index) => conflicts.add(index)); });
  };
  for (let row = 0; row < 9; row += 1) markGroup(Array.from({ length: 9 }, (_, column) => row * 9 + column));
  for (let column = 0; column < 9; column += 1) markGroup(Array.from({ length: 9 }, (_, row) => row * 9 + column));
  for (let boxRow = 0; boxRow < 3; boxRow += 1) for (let boxColumn = 0; boxColumn < 3; boxColumn += 1) markGroup(Array.from({ length: 9 }, (_, offset) => (boxRow * 3 + Math.floor(offset / 3)) * 9 + boxColumn * 3 + offset % 3));
  return conflicts;
}

export function isPacinGraphSolved(puzzle: PacinGraphPuzzle): boolean {
  return puzzle.current.every((value, index) => value !== 0 && value === puzzle.solution[index]) && findPacinGraphConflicts(puzzle.current).size === 0;
}

export function getPacinGraphHint(puzzle: PacinGraphPuzzle): { index: number; value: number } | null {
  const index = puzzle.current.findIndex((value, cellIndex) => value === 0 && !puzzle.fixed[cellIndex]);
  return index < 0 ? null : { index, value: puzzle.solution[index] };
}

export const PACINGRAPH_REMOVALS = REMOVALS;
