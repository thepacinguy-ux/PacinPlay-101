import { Chess, type Color, type Move } from "chess.js";

export type GameStatus = "waiting" | "active" | "checkmate" | "stalemate" | "draw";

export type StoredMove = {
  san: string;
  from: string;
  to: string;
  color: "white" | "black";
  moveNumber: number;
};

export type PositionEvaluation = {
  fen: string;
  turn: "white" | "black";
  status: GameStatus;
  isCheck: boolean;
  result: string | null;
};

export function colorName(color: Color): "white" | "black" {
  return color === "w" ? "white" : "black";
}

export function parseMoveHistory(serialized: string): StoredMove[] {
  try {
    const parsed = JSON.parse(serialized);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function evaluatePosition(chess: Chess, hasOpponent: boolean): PositionEvaluation {
  const turn = colorName(chess.turn());

  if (!hasOpponent) {
    return {
      fen: chess.fen(),
      turn,
      status: "waiting",
      isCheck: chess.isCheck(),
      result: null,
    };
  }

  if (chess.isCheckmate()) {
    const winner = chess.turn() === "w" ? "Black" : "White";
    return {
      fen: chess.fen(),
      turn,
      status: "checkmate",
      isCheck: true,
      result: `${winner} wins by checkmate`,
    };
  }

  if (chess.isStalemate()) {
    return {
      fen: chess.fen(),
      turn,
      status: "stalemate",
      isCheck: false,
      result: "Draw by stalemate",
    };
  }

  if (chess.isDraw()) {
    return {
      fen: chess.fen(),
      turn,
      status: "draw",
      isCheck: chess.isCheck(),
      result: "Draw",
    };
  }

  return {
    fen: chess.fen(),
    turn,
    status: "active",
    isCheck: chess.isCheck(),
    result: null,
  };
}

export function moveFromFen(
  fen: string,
  from: string,
  to: string,
  promotion?: "q" | "r" | "b" | "n",
): { move: Move; next: Chess } {
  const next = new Chess(fen);
  const move = next.move({ from, to, promotion });
  return { move, next };
}

export function makeStoredMove(move: Move, historyLength: number): StoredMove {
  return {
    san: move.san,
    from: move.from,
    to: move.to,
    color: colorName(move.color),
    moveNumber: Math.floor(historyLength / 2) + 1,
  };
}
