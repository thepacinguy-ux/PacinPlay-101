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

  // 1. Check for immediate Virtual Opponent win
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

export class PacepointAIEngine {
  rows: number;
  cols: number;
  operator: PacePointToken;
  saboteur: PacePointToken;

  constructor(rows = 6, cols = 7) {
    this.rows = rows;
    this.cols = cols;
    this.operator = "Operator";
    this.saboteur = "Saboteur";
  }

  executeAIOperation(grid: Array<Array<PacePointToken | null>>, opponentId: string): number {
    let depth = 4;
    let persona = "standard";

    if (opponentId === "apex_prime" || opponentId === "sovereign_x") {
      depth = 6; // Safe deep minimax without UI timeout
      persona = "apex";
    } else if (opponentId === "demmy") {
      depth = 3;
      persona = "demmy";
    } else if (opponentId === "aye_gee" || opponentId === "whistlekid") {
      depth = 2;
      persona = "aggressive";
    } else if (opponentId === "tee" || opponentId === "daylynn") {
      depth = 4;
      persona = "tactical";
    }

    if (persona === "aggressive") {
      const valid = this.getValidLocations(grid);
      if (valid.length === 0) return -1;
      // Prefer center columns
      valid.sort((a, b) => Math.abs(3 - a) - Math.abs(3 - b));
      return valid[0];
    }

    const best = this.minimax(grid, depth, -Infinity, Infinity, true);
    return best.column !== null ? best.column : this.getValidLocations(grid)[0] ?? -1;
  }

  getValidLocations(grid: Array<Array<PacePointToken | null>>): number[] {
    const valid: number[] = [];
    for (let c = 0; c < this.cols; c++) {
      if (!grid[0][c]) valid.push(c);
    }
    return valid;
  }

  simulateDrop(grid: Array<Array<PacePointToken | null>>, col: number, token: PacePointToken): { grid: Array<Array<PacePointToken | null>>; row: number } | null {
    return dropPacePointToken(grid, col, token);
  }

  scoreWindow(window: Array<PacePointToken | null>, piece: PacePointToken): number {
    let score = 0;
    const opponent = piece === this.saboteur ? this.operator : this.saboteur;

    const pieceCount = window.filter((c) => c === piece).length;
    const emptyCount = window.filter((c) => c === null).length;
    const oppCount = window.filter((c) => c === opponent).length;

    if (pieceCount === 4) score += 10000;
    else if (pieceCount === 3 && emptyCount === 1) score += 100;
    else if (pieceCount === 2 && emptyCount === 2) score += 10;

    if (oppCount === 3 && emptyCount === 1) score -= 80;

    return score;
  }

  scoreGrid(grid: Array<Array<PacePointToken | null>>, piece: PacePointToken): number {
    let score = 0;

    // Center preference
    let centerCount = 0;
    const midCol = Math.floor(this.cols / 2);
    for (let r = 0; r < this.rows; r++) {
      if (grid[r][midCol] === piece) centerCount++;
    }
    score += centerCount * 25;

    // Horizontal windows
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c <= this.cols - 4; c++) {
        const window = [grid[r][c], grid[r][c+1], grid[r][c+2], grid[r][c+3]];
        score += this.scoreWindow(window, piece);
      }
    }

    // Vertical windows
    for (let r = 0; r <= this.rows - 4; r++) {
      for (let c = 0; c < this.cols; c++) {
        const window = [grid[r][c], grid[r+1][c], grid[r+2][c], grid[r+3][c]];
        score += this.scoreWindow(window, piece);
      }
    }

    // Positive diagonal
    for (let r = 3; r < this.rows; r++) {
      for (let c = 0; c <= this.cols - 4; c++) {
        const window = [grid[r][c], grid[r-1][c+1], grid[r-2][c+2], grid[r-3][c+3]];
        score += this.scoreWindow(window, piece);
      }
    }

    // Negative diagonal
    for (let r = 0; r <= this.rows - 4; r++) {
      for (let c = 0; c <= this.cols - 4; c++) {
        const window = [grid[r][c], grid[r+1][c+1], grid[r+2][c+2], grid[r+3][c+3]];
        score += this.scoreWindow(window, piece);
      }
    }

    return score;
  }

  checkWin(grid: Array<Array<PacePointToken | null>>, piece: PacePointToken): boolean {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (grid[r][c] === piece && hasPacePointFour(grid, r, c, piece)) return true;
      }
    }
    return false;
  }

  isTerminal(grid: Array<Array<PacePointToken | null>>): boolean {
    return this.checkWin(grid, this.operator) || this.checkWin(grid, this.saboteur) || this.getValidLocations(grid).length === 0;
  }

  minimax(grid: Array<Array<PacePointToken | null>>, depth: number, alpha: number, beta: number, maximizing: boolean): { column: number | null; score: number } {
    const validLocations = this.getValidLocations(grid);
    const terminal = this.isTerminal(grid);

    if (depth === 0 || terminal) {
      if (terminal) {
        if (this.checkWin(grid, this.saboteur)) return { column: null, score: 1000000 };
        if (this.checkWin(grid, this.operator)) return { column: null, score: -1000000 };
        return { column: null, score: 0 };
      }
      return { column: null, score: this.scoreGrid(grid, this.saboteur) };
    }

    if (maximizing) {
      let value = -Infinity;
      let bestCol = validLocations[0] ?? -1;
      for (const col of validLocations) {
        const res = this.simulateDrop(grid, col, this.saboteur);
        if (!res) continue;
        const score = this.minimax(res.grid, depth - 1, alpha, beta, false).score;
        if (score > value) {
          value = score;
          bestCol = col;
        }
        alpha = Math.max(alpha, value);
        if (alpha >= beta) break;
      }
      return { column: bestCol, score: value };
    } else {
      let value = Infinity;
      let bestCol = validLocations[0] ?? -1;
      for (const col of validLocations) {
        const res = this.simulateDrop(grid, col, this.operator);
        if (!res) continue;
        const score = this.minimax(res.grid, depth - 1, alpha, beta, true).score;
        if (score < value) {
          value = score;
          bestCol = col;
        }
        beta = Math.min(beta, value);
        if (alpha >= beta) break;
      }
      return { column: bestCol, score: value };
    }
  }
}

export function findPacePointBestMoveAdvanced(grid: Array<Array<PacePointToken | null>>, opponentId: string): number {
  const engine = new PacepointAIEngine(PACEPOINT_ROWS, PACEPOINT_COLS);
  return engine.executeAIOperation(grid, opponentId);
}

export class PacinGridAI {
  operator: GridMark;
  saboteur: GridMark;
  empty: null;

  constructor() {
    this.operator = "X";
    this.saboteur = "O";
    this.empty = null;
  }

  executeAIOperation(grid: Array<GridMark | null>, profileName: string): number {
    switch (profileName) {
      case "Jalisa Gee":
        return this.getJalisaMove(grid);
      case "Demmy":
        return this.getDemmyMove(grid);
      case "Tee":
        return this.getTeeMove(grid);
      case "Aye Gee":
        return this.getAyeGeeMove(grid);
      default:
        return this.getDemmyMove(grid);
    }
  }

  getAyeGeeMove(grid: Array<GridMark | null>): number {
    // Aye Gee is the highest-level romantic/aggressive attacker: combines minimax with aggressive center/corner tactical weighting
    const available = this.getAvailableNodes(grid);
    if (available.length === 0) return -1;
    if (available.length === 9) return 4;

    // Check immediate win or immediate block first with maximum priority
    const winMove = this.findImmediateThreat(grid, this.saboteur);
    if (winMove !== null) return winMove;
    const blockMove = this.findImmediateThreat(grid, this.operator);
    if (blockMove !== null) return blockMove;

    // Otherwise run rigorous minimax to ensure unbreakable elite play
    let bestScore = -Infinity;
    let move: number | null = null;

    for (let i = 0; i < grid.length; i++) {
      if (grid[i] === this.empty) {
        grid[i] = this.saboteur;
        const score = this.minimax(grid, 0, false);
        grid[i] = this.empty;
        // Aye Gee prefers center or corners for psychological pressure
        let bonus = 0;
        if (i === 4) bonus = 0.5;
        else if ([0, 2, 6, 8].includes(i)) bonus = 0.2;

        if (score + bonus > bestScore) {
          bestScore = score + bonus;
          move = i;
        }
      }
    }
    return move !== null ? move : available[0]!;
  }

  getAvailableNodes(grid: Array<GridMark | null>): number[] {
    const nodes: number[] = [];
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] === this.empty) nodes.push(i);
    }
    return nodes;
  }

  findImmediateThreat(grid: Array<GridMark | null>, playerPiece: GridMark): number | null {
    for (const [a, b, c] of GRID_WIN_LINES) {
      const line = [grid[a], grid[b], grid[c]];
      if (line.filter((cell) => cell === playerPiece).length === 2 && line.includes(this.empty)) {
        if (grid[a] === this.empty) return a;
        if (grid[b] === this.empty) return b;
        if (grid[c] === this.empty) return c;
      }
    }
    return null;
  }

  checkGridLock(grid: Array<GridMark | null>): GridMark | "Gridlock" | null {
    for (const [a, b, c] of GRID_WIN_LINES) {
      if (grid[a] !== this.empty && grid[a] === grid[b] && grid[a] === grid[c]) {
        return grid[a];
      }
    }
    if (!grid.includes(this.empty)) return "Gridlock";
    return null;
  }

  getJalisaMove(grid: Array<GridMark | null>): number {
    const available = this.getAvailableNodes(grid);
    if (available.length === 0) return -1;
    if (Math.random() > 0.7) {
      const block = this.findImmediateThreat(grid, this.operator);
      if (block !== null) return block;
    }
    if (grid[4] === this.empty) return 4;
    return available[Math.floor(Math.random() * available.length)]!;
  }

  getDemmyMove(grid: Array<GridMark | null>): number {
    const available = this.getAvailableNodes(grid);
    if (available.length === 0) return -1;

    const winMove = this.findImmediateThreat(grid, this.saboteur);
    if (winMove !== null) return winMove;

    const blockMove = this.findImmediateThreat(grid, this.operator);
    if (blockMove !== null) return blockMove;

    if (grid[4] === this.empty) return 4;

    const corners = [0, 2, 6, 8].filter((i) => grid[i] === this.empty);
    if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)]!;

    return available[Math.floor(Math.random() * available.length)]!;
  }

  getTeeMove(grid: Array<GridMark | null>): number {
    const available = this.getAvailableNodes(grid);
    if (available.length === 0) return -1;
    if (available.length === 9) return 4;

    let bestScore = -Infinity;
    let move: number | null = null;

    for (let i = 0; i < grid.length; i++) {
      if (grid[i] === this.empty) {
        grid[i] = this.saboteur;
        const score = this.minimax(grid, 0, false);
        grid[i] = this.empty;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move !== null ? move : available[0]!;
  }

  minimax(grid: Array<GridMark | null>, depth: number, isMaximizing: boolean): number {
    const res = this.checkGridLock(grid);
    if (res !== null) {
      if (res === this.saboteur) return 10 - depth;
      if (res === this.operator) return depth - 10;
      return 0;
    }

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < grid.length; i++) {
        if (grid[i] === this.empty) {
          grid[i] = this.saboteur;
          const score = this.minimax(grid, depth + 1, false);
          grid[i] = this.empty;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < grid.length; i++) {
        if (grid[i] === this.empty) {
          grid[i] = this.operator;
          const score = this.minimax(grid, depth + 1, true);
          grid[i] = this.empty;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }
}
