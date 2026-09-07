export type GroundsPiece = 0 | 1 | 2 | 3 | 4;
export type GroundsPlayer = 1 | 2;
export type GroundsAIProfile = "sludge" | "jalissagee" | "demmy" | "apexprime" | "tee" | "qi";

export type GroundsMove = { from: [number, number]; to: [number, number]; capture?: [number, number] };
export type GroundsBoard = GroundsPiece[][];

export const GROUNDS_AI_PROFILES: ReadonlyArray<{ id: GroundsAIProfile; name: string; subtitle: string; depth: number; description: string }> = [
  { id: "sludge", name: "The Sludge", subtitle: "Pure Chaos", depth: 1, description: "Random-feeling valid movement with zero macro vision." },
  { id: "jalissagee", name: "Jalisa Gee", subtitle: "The Aggressive Gambit", depth: 2, description: "Always hunts a jump, even when the landing is risky." },
  { id: "demmy", name: "Demmy", subtitle: "The Fundamentalist", depth: 4, description: "Values material, forward progress, and stable structure." },
  { id: "apexprime", name: "Apex Prime", subtitle: "The Deep Calculator", depth: 6, description: "Calculates exchanges and prioritizes baseline control." },
  { id: "tee", name: "Tee", subtitle: "The Sovereign", depth: 8, description: "Uses the strongest available line with no wasted momentum." },
  { id: "qi", name: "Mini MyMy", subtitle: "The Chess Character", depth: 7, description: "Reads the whole matrix with calm positional pressure and precise counters." },
];

const DIRECTIONS: Record<GroundsPlayer, [number, number]> = { 1: [-1, -1], 2: [1, 1] };

export function initializeGrounds(): GroundsBoard {
  const board: GroundsBoard = Array.from({ length: 8 }, () => Array<GroundsPiece>(8).fill(0));
  for (let row = 0; row < 8; row += 1) for (let col = 0; col < 8; col += 1) {
    if ((row + col) % 2 === 0) continue;
    if (row < 3) board[row][col] = 2;
    if (row > 4) board[row][col] = 1;
  }
  return board;
}

export function cloneGrounds(board: GroundsBoard): GroundsBoard { return board.map((row) => [...row]); }
function inBounds(row: number, col: number) { return row >= 0 && row < 8 && col >= 0 && col < 8; }
function owner(piece: GroundsPiece): GroundsPlayer | null { return piece === 1 || piece === 3 ? 1 : piece === 2 || piece === 4 ? 2 : null; }
function isSovereign(piece: GroundsPiece) { return piece === 3 || piece === 4; }

export function encodeGrounds(board: GroundsBoard): string { return board.flat().join(""); }
export function decodeGrounds(encoded: string): GroundsBoard {
  if (!/^[0-4]{64}$/.test(encoded)) return initializeGrounds();
  return Array.from({ length: 8 }, (_, row) => Array.from({ length: 8 }, (_, col) => Number(encoded[row * 8 + col]) as GroundsPiece));
}

export function getGroundsMoves(board: GroundsBoard, player: GroundsPlayer): GroundsMove[] {
  const jumps: GroundsMove[] = [];
  const steps: GroundsMove[] = [];
  for (let row = 0; row < 8; row += 1) for (let col = 0; col < 8; col += 1) {
    const piece = board[row][col];
    if (owner(piece) !== player) continue;
    const directions: [number, number][] = isSovereign(piece) ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : [DIRECTIONS[player], [DIRECTIONS[player][0], -DIRECTIONS[player][1]]];
    for (const [dr, dc] of directions) {
      const stepRow = row + dr; const stepCol = col + dc;
      const jumpRow = row + dr * 2; const jumpCol = col + dc * 2;
      if (inBounds(jumpRow, jumpCol) && owner(board[stepRow][stepCol]) === (player === 1 ? 2 : 1) && board[jumpRow][jumpCol] === 0) jumps.push({ from: [row, col], to: [jumpRow, jumpCol], capture: [stepRow, stepCol] });
      else if (inBounds(stepRow, stepCol) && board[stepRow][stepCol] === 0) steps.push({ from: [row, col], to: [stepRow, stepCol] });
    }
  }
  return jumps.length > 0 ? jumps : steps;
}

export function getGroundsContinuationMoves(board: GroundsBoard, player: GroundsPlayer, position: [number, number]): GroundsMove[] {
  const [row, col] = position;
  const piece = board[row]?.[col];
  if (owner(piece) !== player) return [];
  const directions: [number, number][] = isSovereign(piece)
    ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    : [[DIRECTIONS[player][0], -1], [DIRECTIONS[player][0], 1]];
  return directions.flatMap(([dr, dc]) => {
    const middleRow = row + dr;
    const middleCol = col + dc;
    const landingRow = row + dr * 2;
    const landingCol = col + dc * 2;
    if (!inBounds(landingRow, landingCol) || owner(board[middleRow]?.[middleCol]) !== (player === 1 ? 2 : 1) || board[landingRow][landingCol] !== 0) return [];
    return [{ from: [row, col] as [number, number], to: [landingRow, landingCol] as [number, number], capture: [middleRow, middleCol] as [number, number] }];
  });
}

export function applyGroundsMove(board: GroundsBoard, move: GroundsMove): GroundsBoard {
  const next = cloneGrounds(board);
  const [fromRow, fromCol] = move.from; const [toRow, toCol] = move.to;
  let piece = next[fromRow][fromCol];
  next[fromRow][fromCol] = 0;
  if (move.capture) next[move.capture[0]][move.capture[1]] = 0;
  if (piece === 1 && toRow === 0) piece = 3;
  if (piece === 2 && toRow === 7) piece = 4;
  next[toRow][toCol] = piece;
  return next;
}

export function nextGroundsPlayer(player: GroundsPlayer): GroundsPlayer { return player === 1 ? 2 : 1; }
export function countGroundsPieces(board: GroundsBoard, player: GroundsPlayer): number { return board.flat().filter((piece) => owner(piece) === player).length; }
export function getGroundsWinner(board: GroundsBoard, currentPlayer: GroundsPlayer): GroundsPlayer | null {
  const other: GroundsPlayer = nextGroundsPlayer(currentPlayer);
  if (countGroundsPieces(board, other) === 0 || getGroundsMoves(board, other).length === 0) return currentPlayer;
  if (countGroundsPieces(board, currentPlayer) === 0 || getGroundsMoves(board, currentPlayer).length === 0) return other;
  return null;
}

function evaluateGrounds(board: GroundsBoard): number {
  let score = 0;
  for (let row = 0; row < 8; row += 1) for (let col = 0; col < 8; col += 1) {
    const piece = board[row][col];
    if (piece === 2) score += 100 + row * 3;
    if (piece === 4) score += 300;
    if (piece === 1) score -= 100 + (7 - row) * 3;
    if (piece === 3) score -= 300;
  }
  return score;
}

function moveScore(board: GroundsBoard, move: GroundsMove, player: GroundsPlayer): number {
  const next = applyGroundsMove(board, move);
  const [row] = move.to;
  const captured = move.capture ? 120 : 0;
  const promotion = (player === 1 && row === 0) || (player === 2 && row === 7) ? 260 : 0;
  return (player === 2 ? evaluateGrounds(next) : -evaluateGrounds(next)) + captured + promotion;
}

function minimax(board: GroundsBoard, player: GroundsPlayer, depth: number, alpha: number, beta: number, budget: { nodes: number }): number {
  if (depth <= 0 || budget.nodes++ > 6000) return evaluateGrounds(board);
  const moves = getGroundsMoves(board, player);
  if (moves.length === 0) return player === 2 ? -10000 : 10000;
  if (player === 2) {
    let best = -Infinity;
    for (const move of moves) { best = Math.max(best, minimax(applyGroundsMove(board, move), 1, depth - 1, alpha, beta, budget)); alpha = Math.max(alpha, best); if (beta <= alpha) break; }
    return best;
  }
  let best = Infinity;
  for (const move of moves) { best = Math.min(best, minimax(applyGroundsMove(board, move), 2, depth - 1, alpha, beta, budget)); beta = Math.min(beta, best); if (beta <= alpha) break; }
  return best;
}

export function getGroundsAIMove(board: GroundsBoard, profile: GroundsAIProfile): GroundsMove | null {
  const moves = getGroundsMoves(board, 2);
  if (moves.length === 0) return null;
  if (profile === "sludge") return moves[0];
  if (profile === "jalissagee") return [...moves].sort((a, b) => moveScore(board, b, 2) - moveScore(board, a, 2))[0];
  const depth = profile === "demmy" ? 3 : profile === "apexprime" ? 4 : profile === "qi" ? 6 : 5;
  const budget = { nodes: 0 };
  let bestMove = moves[0]; let bestScore = -Infinity;
  for (const move of moves) {
    const score = minimax(applyGroundsMove(board, move), 1, depth - 1, -Infinity, Infinity, budget);
    if (score > bestScore) { bestScore = score; bestMove = move; }
  }
  return bestMove;
}
