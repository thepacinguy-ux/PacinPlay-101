import type { SVGProps } from "react";

type PieceType = "p" | "r" | "n" | "b" | "q" | "k";

type ChessPieceProps = SVGProps<SVGSVGElement> & {
  type: PieceType;
  color: "w" | "b";
};

const pieceLabels: Record<PieceType, string> = {
  p: "pawn",
  r: "rook",
  n: "knight",
  b: "bishop",
  q: "queen",
  k: "king",
};

export default function ChessPiece({ type, color, className = "", ...props }: ChessPieceProps) {
  const light = color === "w";
  const fill = light ? "#fffdf8" : "#202020";
  const edge = light ? "#8d8d8d" : "#050505";
  const highlight = light ? "#ffffff" : "#4a4a4a";
  const accent = light ? "#ff6600" : "#ff8a33";
  const common = { fill, stroke: edge, strokeWidth: 3.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

  return (
    <svg
      {...props}
      className={`piece-art ${className}`.trim()}
      viewBox="0 0 100 100"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <title>{`${light ? "White" : "Black"} ${pieceLabels[type]}`}</title>
      <g {...common}>
        {type === "p" && (
          <>
            <circle cx="50" cy="26" r="11" fill={highlight} />
            <path d="M39 39c0-5 5-9 11-9s11 4 11 9c0 8-5 12-8 16l8 19H39l8-19c-3-4-8-8-8-16Z" />
            <path d="M32 75h36l8 9H24l8-9Z" fill={accent} />
          </>
        )}
        {type === "r" && (
          <>
            <path d="M29 23h10v9h8v-9h10v9h8v-9h10l-2 10-4 5v31H31V38l-4-5 2-10Z" />
            <path d="M30 69h40l7 9H23l7-9Z" fill={accent} />
            <path d="M33 43h34M35 51h30" fill="none" stroke={highlight} strokeWidth="2.5" />
          </>
        )}
        {type === "n" && (
          <>
            <path d="M31 78c2-9 6-16 14-21-7-7-9-17-5-29 3-9 10-15 20-18l1 10 10 4 4 13c-8 0-13 4-16 10-2 5 0 11 6 18l6 13H31Z" />
            <path d="M29 78h40l8 8H21l8-8Z" fill={accent} />
            <circle cx="59" cy="33" r="3" fill={accent} stroke="none" />
          </>
        )}
        {type === "b" && (
          <>
            <path d="M50 18c-9 0-15 7-15 15 0 8 5 13 10 18l-7 17h24l-7-17c5-5 10-10 10-18 0-8-6-15-15-15Z" />
            <path d="M31 68h38l8 10H23l8-10Z" fill={accent} />
            <path d="m57 23-15 23" fill="none" stroke={accent} strokeWidth="5" />
          </>
        )}
        {type === "q" && (
          <>
            <path d="m25 26 9 11 8-17 8 17 8-17 8 17 9-11-5 37H30l-5-37Z" />
            <path d="M29 63h42l-4 8H33l-4-8Z" fill={accent} />
            <path d="M25 24h8M42 18h8M58 18h8M75 24h-8" fill="none" stroke={highlight} strokeWidth="3" />
          </>
        )}
        {type === "k" && (
          <>
            <path d="M44 18h12v11h10v10H56v14l8 12H36l8-12V39H34V29h10V18Z" />
            <path d="M31 67h38l8 11H23l8-11Z" fill={accent} />
            <path d="M39 86h22" fill="none" stroke={highlight} strokeWidth="3" />
          </>
        )}
      </g>
    </svg>
  );
}
