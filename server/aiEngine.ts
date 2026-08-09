import { Chess, type Move } from "chess.js";

export type OpponentId = "demmy" | "whistlekid" | "ryegee" | "jalissagee" | "jaygee" | "raygee" | "petra";

export const OPPONENTS = {
  demmy: {
    name: "Demmy",
    subtitle: "The Baseline Arbitrator",
    description: "The ultimate test of your operational stability. Demmy does not overextend, panic, or take wild gambles. This AI plays a ruthlessly balanced, mathematically sound game. It simply holds the line, waits for you to bleed focus, and capitalizes on your mental sludge. If your fundamentals are weak, Demmy will slowly and methodically dismantle your perimeter.",
    difficulty: 3,
  },
  whistlekid: {
    name: "WhistleKid",
    subtitle: "The Kinetic Striker",
    description: "Pure, unadulterated aggression. WhistleKid does not care about a slow endgame; it wants to violently breach your defenses in the first twenty moves. This opponent deploys relentless tactical pressure and high-voltage attacks to force immediate errors. You boot up this opponent specifically to test your fight-or-flight response under heavy fire.",
    difficulty: 2,
  },
  ryegee: {
    name: "Rye Gee",
    subtitle: "The Iron Perimeter",
    description: "Rye Gee does not initiate the chaos; he absorbs it. This AI builds an unbreakable defensive grid, inviting you to overextend, rush your attack, and burn your cognitive capital. The exact second your kinetic momentum stalls, Rye executes a ruthless, frictionless counter-strike. You play Rye Gee to test your patience and discipline against a psychological wall.",
    difficulty: 3,
  },
  jalissagee: {
    name: "Jalissa Gee",
    subtitle: "The Cognitive Saboteur",
    description: "Jalissa does not play the board; she plays your mental sludge. This AI thrives on psychological friction, deploying bait tactics, phantom weaknesses, and unorthodox traps. She intentionally leaves her perimeter looking vulnerable to force you into a rushed, arrogant mistake. You play Jalissa to audit your impulse control and stop yourself from falling for cheap illusions.",
    difficulty: 4,
  },
  jaygee: {
    name: "Jay Gee",
    subtitle: "The Macro Architect",
    description: "The highest-IQ positional operator on the board. Jay Gee does not rely on cheap tricks or immediate strikes. This AI plays the long simulation, controlling the macro structure of the board and slowly constricting your operational space. It connects distant tactical dots to build an inescapable positional matrix. You must use lateral thinking to survive.",
    difficulty: 5,
  },
  raygee: {
    name: "Ray Gee",
    subtitle: "The Friction Gambler",
    description: "The absolute agent of chaos. Ray Gee thrives on breaking the traditional rules of engagement. This AI will aggressively sacrifice high-value pieces just to rip open your structure and drag you into complicated, messy skirmishes. You play Ray Gee to build heavy mental calluses against unpredictable, high-risk friction where standard logic fails.",
    difficulty: 2,
  },
  petra: {
    name: "Petra Praise",
    subtitle: "The Sovereign Apex",
    description: "The ultimate truth on the 64 squares. Petra synthesizes the kinetic aggression of WhistleKid, the macro architecture of Jay Gee, and the flawless balance of Demmy into a single, undeniable operating system. There are no biological weaknesses. This is the final boss.",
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
  const nonCaptures = moves.filter((m) => !m.captured);
  if (nonCaptures.length > 0) return nonCaptures[Math.floor(Math.random() * nonCaptures.length)];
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

  if (opponentId === "ryegee") {
    return selectDefensiveMove(board);
  }

  if (opponentId === "jalissagee") {
    return selectTrapMove(board);
  }

  if (opponentId === "jaygee") {
    const optimal = getOptimalMoves(board, 3);
    return optimal[0];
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
