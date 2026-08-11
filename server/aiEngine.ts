import { Chess, type Move } from "chess.js";

export type OpponentId = "demmy" | "whistlekid" | "ryegee" | "jalissagee" | "jaygee" | "raygee" | "petra";

export const OPPONENTS = {
  demmy: {
    name: "Demmy",
    subtitle: "The Baseline Arbitrator",
    description: "Demmy plays a ruthlessly balanced, mathematically sound game without overextending or panicking. This AI simply holds the line, waits for you to lose focus, and capitalizes on your mistakes. If your fundamentals are weak, Demmy will slowly and methodically dismantle your position.",
    difficulty: 3,
  },
  whistlekid: {
    name: "WhistleKid",
    subtitle: "The Kinetic Striker",
    description: "WhistleKid deploys pure aggression with relentless tactical pressure in the opening and middlegame. This opponent wants to breach your defenses in the first twenty moves with high-voltage attacks. You play WhistleKid to test your ability to stay calm under heavy fire.",
    difficulty: 2,
  },
  ryegee: {
    name: "Rye Gee",
    subtitle: "The Iron Perimeter",
    description: "Rye Gee builds an unbreakable defensive grid and invites you to overextend and waste your resources. The moment your momentum stalls, Rye executes a ruthless counter-strike to capitalize on your weakness. You play Rye Gee to test your patience and discipline.",
    difficulty: 3,
  },
  jalissagee: {
    name: "Jalisa Gee",
    subtitle: "The Cognitive Saboteur",
    description: "Jalisa thrives on psychological friction, deploying bait tactics and unorthodox traps to exploit your overconfidence. She intentionally leaves her position looking vulnerable to lure you into rushed mistakes. You play Jalisa to audit your impulse control and resist cheap illusions.",
    difficulty: 4,
  },
  jaygee: {
    name: "Jay Gee",
    subtitle: "The Macro Architect",
    description: "Jay Gee plays the long game with supreme positional control, slowly constricting your operational space. This AI connects distant tactical dots to build an inescapable positional matrix without relying on cheap tricks. You must use lateral thinking and deep calculation to survive.",
    difficulty: 5,
  },
  raygee: {
    name: "Ray Gee",
    subtitle: "The Friction Gambler",
    description: "Ray Gee thrives on breaking traditional rules by aggressively sacrificing pieces to rip open your structure. This AI drags you into complicated, messy skirmishes where standard logic fails. You play Ray Gee to build mental calluses against unpredictable, high-risk chaos.",
    difficulty: 2,
  },
  petra: {
    name: "Petra Praise",
    subtitle: "The Sovereign Apex",
    description: "Petra synthesizes kinetic aggression, supreme positional control, and flawless balance into one undeniable system. This AI combines the best traits of all opponents with no exploitable weaknesses. Petra is the ultimate challenge.",
    difficulty: 5,
  },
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

function selectDefensiveMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  const optimal = getOptimalMoves(board, 2);
  return optimal[Math.floor(Math.random() * optimal.length)];
}

function selectTrapMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  
  // Score moves based on trap potential
  const trapMoves = moves.map((move) => {
    let score = 0;
    board.move(move);
    
    // Detect if opponent can capture our piece (trap bait)
    const opponentMoves = board.moves({ verbose: true });
    const captureMoves = opponentMoves.filter((m) => m.captured);
    if (captureMoves.length > 0) score += 10; // Good bait
    
    // Check if we have a follow-up check or checkmate
    const checks = opponentMoves.filter((m) => {
      board.move(m);
      const isCheck = board.isCheck();
      board.undo();
      return isCheck;
    });
    if (checks.length === 0) score += 20; // Opponent has no checks
    
    // Prefer moves that don't lose material immediately
    const ourMaterial = evaluateMaterial(board);
    board.undo();
    const prevMaterial = evaluateMaterial(board);
    if (ourMaterial >= prevMaterial - 1) score += 5; // Doesn't lose much
    
    return { move, score };
  });
  
  // Sort by score and pick top move
  trapMoves.sort((a, b) => b.score - a.score);
  return trapMoves[0]?.move || moves[Math.floor(Math.random() * moves.length)];
}

function selectDefensiveCounterMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  const checks = moves.filter((m) => {
    board.move(m);
    const isCheck = board.isCheck();
    board.undo();
    return isCheck;
  });
  if (checks.length > 0) return checks[Math.floor(Math.random() * checks.length)];
  const optimal = getOptimalMoves(board, 2);
  return optimal[Math.floor(Math.random() * optimal.length)];
}

function selectPositionalMove(board: Chess): Move {
  const optimal = getOptimalMoves(board, 3);
  return optimal[Math.floor(Math.random() * optimal.length)];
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

  if (opponentId === "ryegee") {
    return selectDefensiveCounterMove(board);
  }

  if (opponentId === "jalissagee") {
    return selectTrapMove(board);
  }

  if (opponentId === "jaygee") {
    return selectPositionalMove(board);
  }

  if (opponentId === "raygee") {
    return selectRiskyMove(board);
  }

  if (opponentId === "petra") {
    const optimal = getOptimalMoves(board, 4);
    return optimal[0];
  }

  return selectRandomMove(board);
}
