import { Chess, type Move } from "chess.js";

export type OpponentId = "demmy" | "whistlekid" | "jaygee" | "raygee" | "praised";

export const OPPONENTS = {
  demmy: { name: "Demmy", description: "The most balanced", difficulty: 3 },
  whistlekid: { name: "WhistleKid", description: "The most aggressive", difficulty: 2 },
  jaygee: { name: "Jay Gee", description: "The most intelligent", difficulty: 5 },
  raygee: { name: "Ray Gee", description: "The risk taker", difficulty: 2 },
  praised: { name: "Praised", description: "The best", difficulty: 5 },
};

type MoveScore = { move: Move; score: number };

function evaluateMaterial(board: Chess): number {
  const values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  let score = 0;
  for (const piece of Object.values(board.board()).flat()) {
    if (!piece) continue;
    const val = values[piece.type as keyof typeof values] || 0;
    score += piece.color === "w" ? val : -val;
  }
  return score;
}

function evaluatePosition(board: Chess, depth: number): number {
  if (board.isCheckmate()) return board.turn() === "w" ? -1000 - depth : 1000 + depth;
  if (board.isStalemate() || board.isDraw()) return 0;
  return evaluateMaterial(board);
}

function minimax(board: Chess, depth: number, maxDepth: number, isMaximizing: boolean): number {
  if (depth === maxDepth || board.isCheckmate() || board.isStalemate() || board.isDraw()) {
    return evaluatePosition(board, depth);
  }
  const moves = board.moves({ verbose: true });
  if (isMaximizing) {
    let best = -Infinity;
    for (const move of moves) {
      board.move(move);
      best = Math.max(best, minimax(board, depth + 1, maxDepth, board.turn() === "b"));
      board.undo();
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      board.move(move);
      best = Math.min(best, minimax(board, depth + 1, maxDepth, board.turn() === "b"));
      board.undo();
    }
    return best;
  }
}

function getOptimalMoves(board: Chess, depth: number): Move[] {
  const moves = board.moves({ verbose: true });
  const scored: MoveScore[] = moves.map((move) => {
    board.move(move);
    const score = minimax(board, 0, depth - 1, board.turn() === "w");
    board.undo();
    return { move, score };
  });
  const best = Math.max(...scored.map((m) => m.score));
  return scored.filter((m) => m.score === best).map((m) => m.move);
}

function selectRandomMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  return moves[Math.floor(Math.random() * moves.length)];
}

function selectAggressiveMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  const captures = moves.filter((m) => m.captured);
  if (captures.length > 0) return captures[Math.floor(Math.random() * captures.length)];
  return moves[Math.floor(Math.random() * moves.length)];
}

function selectRiskyMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  const risky = moves.filter((m) => m.flags.includes("c") || m.flags.includes("e"));
  if (risky.length > 0) return risky[Math.floor(Math.random() * risky.length)];
  return moves[Math.floor(Math.random() * moves.length)];
}

export function getAIMove(board: Chess, opponentId: OpponentId): Move {
  const opponent = OPPONENTS[opponentId];
  if (!opponent) throw new Error(`Unknown opponent: ${opponentId}`);

  if (opponentId === "demmy") {
    const optimal = getOptimalMoves(board, 2);
    return optimal[Math.floor(Math.random() * optimal.length)];
  }

  if (opponentId === "whistlekid") {
    return selectAggressiveMove(board);
  }

  if (opponentId === "jaygee") {
    const optimal = getOptimalMoves(board, 3);
    return optimal[0];
  }

  if (opponentId === "raygee") {
    return selectRiskyMove(board);
  }

  if (opponentId === "praised") {
    const optimal = getOptimalMoves(board, 4);
    return optimal[0];
  }

  return selectRandomMove(board);
}
