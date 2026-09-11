export const PACIN3_COLS = 8;
export const PACIN3_ROWS = 8;
export const PACIN3_GEM_TYPES = 5;

export type Pacin3Position = { x: number; y: number };
export type Pacin3Grid = number[][];

export type Pacin3State = {
  grid: Pacin3Grid;
  cursor: Pacin3Position;
  selected: Pacin3Position | null;
  score: number;
  isProcessing: boolean;
  lastMatches: Pacin3Position[];
  lastMoveAccepted: boolean | null;
};

export function clonePacin3Grid(grid: Pacin3Grid): Pacin3Grid {
  return grid.map((row) => [...row]);
}

export function randomGem(random = Math.random): number {
  return Math.floor(random() * PACIN3_GEM_TYPES) + 1;
}

export function findPacin3Matches(grid: Pacin3Grid): Pacin3Position[] {
  const matches = new Set<string>();
  for (let y = 0; y < PACIN3_ROWS; y += 1) {
    for (let x = 0; x < PACIN3_COLS - 2; x += 1) {
      const type = grid[y]?.[x] ?? 0;
      if (type === 0 || type !== grid[y]?.[x + 1] || type !== grid[y]?.[x + 2]) continue;
      let end = x + 3;
      while (end < PACIN3_COLS && grid[y]?.[end] === type) end += 1;
      for (let matchX = x; matchX < end; matchX += 1) matches.add(`${matchX},${y}`);
    }
  }
  for (let x = 0; x < PACIN3_COLS; x += 1) {
    for (let y = 0; y < PACIN3_ROWS - 2; y += 1) {
      const type = grid[y]?.[x] ?? 0;
      if (type === 0 || type !== grid[y + 1]?.[x] || type !== grid[y + 2]?.[x]) continue;
      let end = y + 3;
      while (end < PACIN3_ROWS && grid[end]?.[x] === type) end += 1;
      for (let matchY = y; matchY < end; matchY += 1) matches.add(`${x},${matchY}`);
    }
  }
  return Array.from(matches).map((value) => {
    const [x, y] = value.split(",").map(Number);
    return { x, y };
  });
}

export function createPacin3Grid(random = Math.random): Pacin3Grid {
  const grid: Pacin3Grid = [];
  for (let y = 0; y < PACIN3_ROWS; y += 1) {
    grid[y] = [];
    for (let x = 0; x < PACIN3_COLS; x += 1) {
      let gem = randomGem(random);
      let guard = 0;
      while (guard < 20 && ((x >= 2 && grid[y][x - 1] === gem && grid[y][x - 2] === gem) || (y >= 2 && grid[y - 1]?.[x] === gem && grid[y - 2]?.[x] === gem))) {
        gem = randomGem(random);
        guard += 1;
      }
      grid[y][x] = gem;
    }
  }
  return grid;
}

export function createPacin3State(random = Math.random): Pacin3State {
  return {
    grid: createPacin3Grid(random),
    cursor: { x: 3, y: 3 },
    selected: null,
    score: 0,
    isProcessing: false,
    lastMatches: [],
    lastMoveAccepted: null,
  };
}

export function movePacin3Cursor(state: Pacin3State, dx: number, dy: number): Pacin3State {
  if (state.isProcessing) return state;
  return {
    ...state,
    cursor: {
      x: (state.cursor.x + Math.sign(dx) + PACIN3_COLS) % PACIN3_COLS,
      y: (state.cursor.y + Math.sign(dy) + PACIN3_ROWS) % PACIN3_ROWS,
    },
  };
}

export function areAdjacentPacin3(a: Pacin3Position, b: Pacin3Position): boolean {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}

export function swapPacin3(grid: Pacin3Grid, a: Pacin3Position, b: Pacin3Position): Pacin3Grid {
  const next = clonePacin3Grid(grid);
  const temp = next[a.y][a.x];
  next[a.y][a.x] = next[b.y][b.x];
  next[b.y][b.x] = temp;
  return next;
}

export function resolvePacin3Cascade(grid: Pacin3Grid, random = Math.random): { grid: Pacin3Grid; matches: Pacin3Position[]; score: number; cascades: number } {
  let next = clonePacin3Grid(grid);
  const allMatches: Pacin3Position[] = [];
  let score = 0;
  let cascades = 0;
  let matches = findPacin3Matches(next);
  while (matches.length > 0 && cascades < 32) {
    cascades += 1;
    allMatches.push(...matches);
    score += matches.length * 10 * cascades;
    for (const match of matches) next[match.y][match.x] = 0;
    for (let x = 0; x < PACIN3_COLS; x += 1) {
      let empty = 0;
      for (let y = PACIN3_ROWS - 1; y >= 0; y -= 1) {
        if (next[y][x] === 0) empty += 1;
        else if (empty > 0) {
          next[y + empty][x] = next[y][x];
          next[y][x] = 0;
        }
      }
      for (let y = 0; y < empty; y += 1) next[y][x] = randomGem(random);
    }
    matches = findPacin3Matches(next);
  }
  return { grid: next, matches: allMatches, score, cascades };
}

export function selectPacin3(state: Pacin3State): Pacin3State {
  if (state.isProcessing) return state;
  if (!state.selected) return { ...state, selected: { ...state.cursor }, lastMoveAccepted: null };
  if (!areAdjacentPacin3(state.selected, state.cursor)) return { ...state, selected: { ...state.cursor }, lastMoveAccepted: null };
  const swapped = swapPacin3(state.grid, state.selected, state.cursor);
  const matches = findPacin3Matches(swapped);
  if (matches.length === 0) return { ...state, selected: null, lastMoveAccepted: false };
  const resolved = resolvePacin3Cascade(swapped);
  return { ...state, grid: resolved.grid, selected: null, score: state.score + resolved.score, isProcessing: false, lastMatches: resolved.matches, lastMoveAccepted: true };
}

export function resetPacin3(random = Math.random): Pacin3State {
  return createPacin3State(random);
}
