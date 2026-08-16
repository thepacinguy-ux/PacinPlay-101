export type GridMark = "X" | "O";
export const GRID_WIN_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]] as const;

export function evaluatePacinGrid(board: Array<GridMark | null>): GridMark | "Gridlock" | null {
  for (const [a, b, c] of GRID_WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? "Gridlock" : null;
}

export function findPacinGridTacticalMove(board: Array<GridMark | null>, mark: GridMark) {
  for (let index = 0; index < board.length; index += 1) {
    if (!board[index]) {
      const next = [...board];
      next[index] = mark;
      if (evaluatePacinGrid(next) === mark) return index;
    }
  }
  return -1;
}

export const PACEPOINT_ROWS = 6;
export const PACEPOINT_COLS = 7;
export type PacePointToken = "Operator" | "Saboteur";

export function dropPacePointToken(grid: Array<Array<PacePointToken | null>>, col: number, token: PacePointToken) {
  const next = grid.map((row) => [...row]);
  for (let row = PACEPOINT_ROWS - 1; row >= 0; row -= 1) {
    if (!next[row][col]) { next[row][col] = token; return { grid: next, row }; }
  }
  return null;
}

function countDirection(grid: Array<Array<PacePointToken | null>>, row: number, col: number, dr: number, dc: number, token: PacePointToken) {
  let count = 0;
  let r = row + dr;
  let c = col + dc;
  while (r >= 0 && r < PACEPOINT_ROWS && c >= 0 && c < PACEPOINT_COLS && grid[r][c] === token) { count += 1; r += dr; c += dc; }
  return count;
}

export function hasPacePointFour(grid: Array<Array<PacePointToken | null>>, row: number, col: number, token: PacePointToken) {
  return [[0, 1], [1, 0], [1, 1], [1, -1]].some(([dr, dc]) => 1 + countDirection(grid, row, col, dr, dc, token) + countDirection(grid, row, col, -dr, -dc, token) >= 4);
}

export const PERIMETER_HARDWARE_PLACEMENTS = [
  { row: 1, col: 1, size: 5, horizontal: true },
  { row: 3, col: 7, size: 4, horizontal: false },
  { row: 6, col: 2, size: 3, horizontal: true },
  { row: 8, col: 6, size: 3, horizontal: true },
  { row: 5, col: 9, size: 2, horizontal: false },
] as const;

export function getPerimeterHardwareCells() {
  const cells = new Set<number>();
  PERIMETER_HARDWARE_PLACEMENTS.forEach(({ row, col, size, horizontal }) => {
    for (let step = 0; step < size; step += 1) cells.add((row + (horizontal ? 0 : step)) * 10 + col + (horizontal ? step : 0));
  });
  return cells;
}

export function findPacePointBestMove(grid: Array<Array<PacePointToken | null>>, opponentId: string) {
  const validCols = Array.from({ length: PACEPOINT_COLS }, (_, col) => col).filter((col) => !grid[0][col]);
  if (validCols.length === 0) return -1;

  // 1. Check for immediate AI win
  for (const col of validCols) {
    const res = dropPacePointToken(grid, col, "Saboteur");
    if (res && hasPacePointFour(res.grid, res.row, col, "Saboteur")) return col;
  }

  // 2. Check for immediate block of player win
  for (const col of validCols) {
    const res = dropPacePointToken(grid, col, "Operator");
    if (res && hasPacePointFour(res.grid, res.row, col, "Operator")) return col;
  }

  // 3. Prevent giving opponent an immediate winning drop on the row right above
  const safeCols = validCols.filter((col) => {
    const res = dropPacePointToken(grid, col, "Saboteur");
    if (!res) return false;
    // Check if dropping here gives the player a winning move right on top
    const aboveRow = res.row - 1;
    if (aboveRow >= 0) {
      const testGrid = res.grid.map((r) => [...r]);
      testGrid[aboveRow][col] = "Operator";
      if (hasPacePointFour(testGrid, aboveRow, col, "Operator")) return false;
    }
    return true;
  });

  const targetPool = safeCols.length > 0 ? safeCols : validCols;

  // 4. Elite / Aggressive / Balanced opponent preference
  if (opponentId === "apex_prime" || opponentId === "sovereign_x") {
    // Minimax / 2-step lookahead for elite opponents
    for (const col of targetPool) {
      const res = dropPacePointToken(grid, col, "Saboteur");
      if (!res) continue;
      // Check if this move creates a double threat or forces a win
      const nextValid = Array.from({ length: PACEPOINT_COLS }, (_, c) => c).filter((c) => !res.grid[0][c]);
      let allowsPlayerWin = false;
      for (const nc of nextValid) {
        const pRes = dropPacePointToken(res.grid, nc, "Operator");
        if (pRes && hasPacePointFour(pRes.grid, pRes.row, nc, "Operator")) {
          allowsPlayerWin = true;
          break;
        }
      }
      if (!allowsPlayerWin) return col;
    }
  }

  // Center column preference (column 3 is center of 0..6)
  const sortedByCenter = [...targetPool].sort((a, b) => Math.abs(3 - a) - Math.abs(3 - b));
  return sortedByCenter[0] ?? targetPool[0] ?? validCols[0];
}
