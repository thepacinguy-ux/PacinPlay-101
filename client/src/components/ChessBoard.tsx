import { Chess, type Square } from "chess.js";
import { useMemo } from "react";
import ChessPiece from "./ChessPiece";

import type { BoardThemeId, PieceStyleId } from "../../../shared/pieceStyles";

type ChessBoardProps = {
  fen: string;
  orientation: "white" | "black";
  selected: string | null;
  animatingMove?: { from: string; to: string } | null;
  onSquareClick: (square: string) => void;
  disabled: boolean;
  pieceStyle?: PieceStyleId;
  boardTheme?: BoardThemeId;
};

export default function ChessBoard({ fen, orientation, selected, animatingMove, onSquareClick, disabled, pieceStyle = "solid", boardTheme = "traditional" }: ChessBoardProps) {
  const { board, legalTargets, captureTargets, checkedKing } = useMemo(() => {
    try {
      const chess = new Chess(fen);
      const moves = selected ? (chess.moves({ square: selected as Square, verbose: true }) as Array<{ to: Square; captured?: string; flags?: string }>) : [];
      const legalTargets = new Set<string>(moves.map((move) => move.to));
      const captureTargets = new Set<string>(moves.filter((move) => Boolean(move.captured) || move.flags?.includes("e")).map((move) => move.to));
      const king = chess.isCheck() ? chess.board().flat().find((piece) => piece?.type === "k" && piece.color === chess.turn()) : null;
      const checkedKing = king?.square ?? null;
      return { board: chess.board(), legalTargets, captureTargets, checkedKing };
    } catch {
      return { board: [], legalTargets: new Set<string>(), captureTargets: new Set<string>(), checkedKing: null };
    }
  }, [fen, selected]);

  const ranks = orientation === "white" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orientation === "white" ? ["a", "b", "c", "d", "e", "f", "g", "h"] : ["h", "g", "f", "e", "d", "c", "b", "a"];

  const pieceAt = (square: string) => {
    const file = square.charCodeAt(0) - 97;
    const rank = Number(square[1]) - 1;
    return board[7 - rank]?.[file] ?? null;
  };

  return (
    <div className="board-shell" aria-label="Chess board">
      <div className="chess-board" role="grid" aria-disabled={disabled}>
        {ranks.flatMap((rank, rankIndex) =>
          files.map((file, fileIndex) => {
            const square = `${file}${rank}`;
            const piece = pieceAt(square);
            const isLight = (rankIndex + fileIndex) % 2 === 0;
            const isTarget = legalTargets.has(square);
            const isCaptureTarget = captureTargets.has(square);
            const isSelected = selected === square;
            const isChecked = checkedKing === square;
            const isAnimatingFrom = animatingMove?.from === square;
            const isAnimatingTo = animatingMove?.to === square;
            const label = piece
              ? `${piece.color === "w" ? "White" : "Black"} ${piece.type} on ${square}`
              : `Empty square ${square}`;

            return (
              <button
                type="button"
                role="gridcell"
                className={`board-square board-${boardTheme} ${isLight ? "square-light" : "square-dark"} ${isTarget ? "is-target" : ""} ${isSelected ? "is-selected" : ""} ${isChecked ? "is-checked" : ""} ${isAnimatingFrom || isAnimatingTo ? "is-animating" : ""}`}
                key={square}
                onClick={() => onSquareClick(square)}
                disabled={disabled}
                aria-label={label}
              >
                {fileIndex === 0 && <span className="rank-label" aria-hidden="true">{rank}</span>}
                {rankIndex === 7 && <span className="file-label" aria-hidden="true">{file}</span>}
                {isTarget && <span className={`legal-dot ${isCaptureTarget ? "capture-dot" : ""}`} aria-hidden="true" />}
                {piece && (
                  <span className={`board-piece style-${pieceStyle} ${piece.color === "w" ? "white-piece" : "black-piece"}`} data-piece={piece.type} data-color={piece.color}>
                    <ChessPiece type={piece.type} color={piece.color} pieceStyle={pieceStyle} />
                  </span>
                )}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
