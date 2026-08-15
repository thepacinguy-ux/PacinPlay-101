import { Chess, type Move } from "chess.js";

export type OpponentId = "demmy" | "ohelle" | "ryegee" | "kaygee" | "jalissagee" | "ayegee" | "onyx" | "electrojen" | "daylynn" | "tee";

export const OPPONENTS = {
  demmy: {
    name: "Demmy",
    subtitle: "The Solid Profiler",
    description: "Demmy plays universally sound, principal chess. Focuses on development, center control, and exploiting blunders. A classic fundamentalist.",
    difficulty: 3,
  },
  ohelle: {
    name: "OhElle",
    subtitle: "The Tactical Attacker",
    description: "Plays sharp, highly tactical lines. Seeks early initiative, open files, and direct mating nets against the uncastled King. Thrives in dynamic, unbalanced positions.",
    difficulty: 4,
  },
  ryegee: {
    name: "Rye Gee",
    subtitle: "The Prophylactic Defender",
    description: "Employs prophylactic thinking. Focuses on over-defending key squares, maintaining pawn structure, and denying counterplay. A positional grinder.",
    difficulty: 4,
  },
  kaygee: {
    name: "Kay Gee",
    subtitle: "The Positional Master",
    description: "Plays quiet, maneuvering chess. Focuses on minor piece activity, creating pawn weaknesses (isolated/doubled pawns), and squeezing the opponent out of active squares.",
    difficulty: 5,
  },
  jalissagee: {
    name: "Jalisa Gee",
    subtitle: "The Gambit Player",
    description: "Specializes in sharp, theoretical traps and tricky opening lines. Plays \"Hope Chess\"—banking on the opponent falling for tactical blunders in unfamiliar, murky positions.",
    difficulty: 4,
  },
  ayegee: {
    name: "Aye Gee",
    subtitle: "The Romantic Attacker",
    description: "A highly speculative, aggressive player in the style of Mikhail Tal. Will sacrifice material for development leads, king exposure, and absolute chaos on the board.",
    difficulty: 4,
  },
  onyx: {
    name: "Onyx",
    subtitle: "The Endgame Technician",
    description: "Forces simplifications. Excels at converting minute advantages (like a single passed pawn or a better king position) in drawn-out endgame scenarios.",
    difficulty: 5,
  },
  electrojen: {
    name: "Electro Jen",
    subtitle: "The Initiative Player",
    description: "Focuses strictly on tempo and forcing moves (checks, captures, threats). Prevents the opponent from executing their own plans by constantly forcing them to respond to immediate threats.",
    difficulty: 4,
  },
  daylynn: {
    name: "Daylynn",
    subtitle: "The Frequency Disruptor",
    description: "Daylynn brings dominant podcast energy straight to the 64 squares. She thrives on creating massive, chaotic complications in the center and overloading your mental bandwidth.",
    difficulty: 5,
  },
  tee: {
    name: "Tee",
    subtitle: "The Kinetic Sniper",
    description: "Tee represents lethal, high-IQ aggression with zero margin for error. She launches flawless tactical strikes and forces immediate checks and captures.",
    difficulty: 5,
  },
};

const LEGACY_OPPONENT_IDS: Record<string, OpponentId> = {
  whistlekid: "ohelle",
  vex: "electrojen",
  electojen: "electrojen",
};

export function resolveOpponentId(opponentId: string): OpponentId {
  if (opponentId in OPPONENTS) return opponentId as OpponentId;
  const legacyId = LEGACY_OPPONENT_IDS[opponentId.toLowerCase()];
  if (legacyId) return legacyId;
  throw new Error(`Unknown opponent: ${opponentId}`);
}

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
  const optimal = getOptimalMoves(board, 2);
  return optimal[Math.floor(Math.random() * optimal.length)];
}

function selectDevelopmentMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  // Demmy: Focus on development & center control
  const centerMoves = moves.filter((m) => ["d4", "d5", "e4", "e5", "c4", "c5", "Nf3", "Nc3", "Nf6", "Nc6"].includes(m.san) || ["d4", "d5", "e4", "e5", "c4", "c5", "f3", "f6"].includes(m.to));
  if (centerMoves.length > 0 && Math.random() < 0.7) {
    return centerMoves[Math.floor(Math.random() * centerMoves.length)];
  }
  const optimal = getOptimalMoves(board, 2);
  return optimal[Math.floor(Math.random() * optimal.length)];
}

function selectTacticalAttackMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  // OhElle: Seeks early initiative, captures, checks, and aggressive pawn pushes
  const sharpMoves = moves.filter((m) => m.captured || m.san.includes("+") || m.san.includes("#") || m.piece === "n" || m.piece === "q");
  if (sharpMoves.length > 0 && Math.random() < 0.8) {
    return sharpMoves[Math.floor(Math.random() * sharpMoves.length)];
  }
  return selectAggressiveMove(board);
}

function selectProphylacticMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  // Rye Gee: Over-defend key squares, solid pawn moves, quiet defensive positioning
  const quietMoves = moves.filter((m) => !m.captured && !m.san.includes("+") && (m.piece === "p" || m.piece === "n" || m.piece === "b"));
  if (quietMoves.length > 0 && Math.random() < 0.7) {
    return quietMoves[Math.floor(Math.random() * quietMoves.length)];
  }
  const optimal = getOptimalMoves(board, 2);
  return optimal[Math.floor(Math.random() * optimal.length)];
}

function selectPositionalMasterMove(board: Chess): Move {
  // Kay Gee: Quiet maneuvering, minor piece activity, deep positional evaluation
  const optimal = getOptimalMoves(board, 2);
  return optimal[Math.floor(Math.random() * Math.min(3, optimal.length))];
}

function selectRomanticAttackMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  // Aye Gee: Mikhail Tal style - sacrifice material for initiative & chaos
  const sacrifices = moves.filter((m) => m.captured || m.san.includes("Nxf7") || m.san.includes("Bxf7") || m.san.includes("Qh5") || m.san.includes("+"));
  if (sacrifices.length > 0 && Math.random() < 0.75) {
    return sacrifices[Math.floor(Math.random() * sacrifices.length)];
  }
  return selectAggressiveMove(board);
}

function selectEndgameTechnicianMove(board: Chess): Move {
  // Onyx: Simplifications and conversion of material advantage
  const optimal = getOptimalMoves(board, 2);
  return optimal[0];
}

function selectInitiativeMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  // Electro Jen: Strict focus on tempo, checks, captures, and forcing threats
  const forcing = moves.filter((m) => m.captured || m.san.includes("+") || m.san.includes("="));
  if (forcing.length > 0) {
    return forcing[Math.floor(Math.random() * forcing.length)];
  }
  return selectAggressiveMove(board);
}

function selectFrequencyDisruptorMove(board: Chess): Move {
  const moves = board.moves({ verbose: true });
  // Daylynn: Hyper-aggressive center complications and king attacks
  const centerOrKing = moves.filter((m) => ["d4", "d5", "e4", "e5", "f4", "c4", "Nf3", "Nc3", "Qh5", "Bc4"].includes(m.san) || m.san.includes("+") || m.captured);
  if (centerOrKing.length > 0 && Math.random() < 0.85) {
    return centerOrKing[Math.floor(Math.random() * centerOrKing.length)];
  }
  const optimal = getOptimalMoves(board, 3);
  return optimal[Math.floor(Math.random() * optimal.length)];
}

function selectSniperMove(board: Chess): Move {
  // Tee: Maximum search depth and relentless tactical initiative
  const optimal = getOptimalMoves(board, 4);
  if (optimal.length > 0) return optimal[0];
  const moves = board.moves({ verbose: true });
  const forcing = moves.filter((m) => m.captured || m.san.includes("+"));
  if (forcing.length > 0) return forcing[0];
  return moves[0];
}

export function getAIMove(board: Chess, opponentId: OpponentId | string): Move {
  const resolvedOpponentId = resolveOpponentId(opponentId);
  const opponent = OPPONENTS[resolvedOpponentId];
  if (!opponent) throw new Error(`Unknown opponent: ${opponentId}`);

  if (resolvedOpponentId === "demmy") {
    return selectDevelopmentMove(board);
  }

  if (resolvedOpponentId === "ohelle") {
    return selectTacticalAttackMove(board);
  }

  if (resolvedOpponentId === "ryegee") {
    return selectProphylacticMove(board);
  }

  if (resolvedOpponentId === "kaygee") {
    return selectPositionalMasterMove(board);
  }

  if (resolvedOpponentId === "jalissagee") {
    return selectTrapMove(board);
  }

  if (resolvedOpponentId === "ayegee") {
    return selectRomanticAttackMove(board);
  }

  if (resolvedOpponentId === "onyx") {
    return selectEndgameTechnicianMove(board);
  }

  if (resolvedOpponentId === "electrojen") {
    return selectInitiativeMove(board);
  }

  if (resolvedOpponentId === "daylynn") {
    return selectFrequencyDisruptorMove(board);
  }

  if (resolvedOpponentId === "tee") {
    return selectSniperMove(board);
  }

  return selectRandomMove(board);
}


export type SuggestedMove = {
  from: string;
  to: string;
  san: string;
  isCapture: boolean;
  reason: string;
};

function describeSuggestedMove(move: Move): string {
  if (move.san.includes("#")) return "Finishes the position with checkmate.";
  if (move.san.includes("+")) return "Creates an immediate check and keeps the initiative.";
  if (move.captured) return "Wins material by taking an exposed opponent piece.";
  if (move.piece === "p" && ["d4", "d5", "e4", "e5"].includes(move.to)) return "Claims central space and opens lines for development.";
  if (move.piece === "n" || move.piece === "b") return "Improves a minor piece while keeping the position flexible.";
  if (move.piece === "k" && move.flags.includes("k")) return "Tucks the king away and connects the rooks.";
  return "Keeps your position active while limiting the opponent’s replies.";
}

export function getSuggestedNextMoves(fen: string, limit = 3): SuggestedMove[] {
  const board = new Chess(fen);
  const moves = board.moves({ verbose: true });
  const scored = moves.map((move) => {
    let score = 0;
    if (move.san.includes("#")) score += 1000;
    else if (move.san.includes("+")) score += 100;
    if (move.captured) score += 55 + (move.captured === "q" ? 25 : move.captured === "r" ? 12 : 0);
    if (move.piece === "p" && ["d4", "d5", "e4", "e5", "c4", "c5"].includes(move.to)) score += 18;
    if (move.piece === "n" || move.piece === "b") score += 10;
    if (move.flags.includes("k") || move.flags.includes("q")) score += 16;
    if (move.san.includes("??")) score -= 40;
    return { move, score };
  });

  scored.sort((a, b) => b.score - a.score || a.move.san.localeCompare(b.move.san));
  const selected: SuggestedMove[] = [];
  const seenReasons = new Set<string>();
  for (const entry of scored) {
    const suggestion = {
      from: entry.move.from,
      to: entry.move.to,
      san: entry.move.san,
      isCapture: Boolean(entry.move.captured),
      reason: describeSuggestedMove(entry.move),
    };
    const key = suggestion.reason;
    if (seenReasons.has(key) && selected.length < limit - 1) continue;
    selected.push(suggestion);
    seenReasons.add(key);
    if (selected.length >= limit) break;
  }
  return selected;
}
