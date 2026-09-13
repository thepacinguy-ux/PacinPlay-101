export type PacinGraphDifficulty = "easy" | "medium" | "hard";
export type PacinGraphSize = 4 | 6 | 9;

export type PacinGraphPuzzle = {
  size: PacinGraphSize;
  solution: number[];
  current: number[];
  fixed: boolean[];
  difficulty: PacinGraphDifficulty;
};

export type PacinGraphMoveResult = { puzzle: PacinGraphPuzzle; accepted: boolean };

const REMOVALS: Record<PacinGraphSize, Record<PacinGraphDifficulty, number>> = {
  4: { easy: 4, medium: 6, hard: 8 },
  6: { easy: 10, medium: 15, hard: 20 },
  9: { easy: 30, medium: 45, hard: 58 },
};

function geometry(size: PacinGraphSize) { return size === 4 ? { rows: 2, columns: 2 } : size === 6 ? { rows: 2, columns: 3 } : { rows: 3, columns: 3 }; }
function shuffled(values: number[], random: () => number): number[] { const next = [...values]; for (let index = next.length - 1; index > 0; index -= 1) { const swap = Math.floor(random() * (index + 1)); [next[index], next[swap]] = [next[swap], next[index]]; } return next; }

export function createPacinGraphPuzzle(difficulty: PacinGraphDifficulty = "medium", random = Math.random, size: PacinGraphSize = 9): PacinGraphPuzzle {
  const { rows, columns } = geometry(size);
  const symbols = shuffled(Array.from({ length: size }, (_, index) => index + 1), random);
  const solution = Array.from({ length: size * size }, (_, index) => {
    const row = Math.floor(index / size); const column = index % size;
    return symbols[(column + row * columns + Math.floor(row / rows)) % size];
  });
  const current = [...solution];
  shuffled(Array.from({ length: size * size }, (_, index) => index), random).slice(0, REMOVALS[size][difficulty]).forEach((index) => { current[index] = 0; });
  return { size, solution, current, fixed: current.map((value) => value !== 0), difficulty };
}

export function setPacinGraphValue(puzzle: PacinGraphPuzzle, index: number, value: number): PacinGraphMoveResult { if (index < 0 || index >= puzzle.current.length || puzzle.fixed[index] || value < 0 || value > puzzle.size) return { puzzle, accepted: false }; const current = [...puzzle.current]; current[index] = value; return { puzzle: { ...puzzle, current }, accepted: true }; }

export function findPacinGraphConflicts(values: number[], size: PacinGraphSize = values.length === 16 ? 4 : values.length === 36 ? 6 : 9): Set<number> {
  const conflicts = new Set<number>(); const { rows: boxRows, columns: boxColumns } = geometry(size);
  const markGroup = (group: number[]) => { const seen = new Map<number, number[]>(); group.forEach((index) => { const value = values[index]; if (value) seen.set(value, [...(seen.get(value) ?? []), index]); }); seen.forEach((indexes) => { if (indexes.length > 1) indexes.forEach((index) => conflicts.add(index)); }); };
  for (let row = 0; row < size; row += 1) markGroup(Array.from({ length: size }, (_, column) => row * size + column));
  for (let column = 0; column < size; column += 1) markGroup(Array.from({ length: size }, (_, row) => row * size + column));
  for (let boxRow = 0; boxRow < size / boxRows; boxRow += 1) for (let boxColumn = 0; boxColumn < size / boxColumns; boxColumn += 1) markGroup(Array.from({ length: boxRows * boxColumns }, (_, offset) => (boxRow * boxRows + Math.floor(offset / boxColumns)) * size + boxColumn * boxColumns + offset % boxColumns));
  return conflicts;
}

export function isPacinGraphSolved(puzzle: PacinGraphPuzzle): boolean { return puzzle.current.every((value, index) => value !== 0 && value === puzzle.solution[index]) && findPacinGraphConflicts(puzzle.current, puzzle.size).size === 0; }
export function getPacinGraphHint(puzzle: PacinGraphPuzzle): { index: number; value: number } | null { const index = puzzle.current.findIndex((value, cellIndex) => value === 0 && !puzzle.fixed[cellIndex]); return index < 0 ? null : { index, value: puzzle.solution[index] }; }
export const PACINGRAPH_REMOVALS = REMOVALS[9];
export const PACINGRAPH_SIZE_REMOVALS = REMOVALS;
