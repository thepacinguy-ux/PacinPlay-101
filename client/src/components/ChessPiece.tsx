import type { SVGProps } from "react";
import type { PieceStyleId } from "../../../shared/pieceStyles";

type PieceType = "p" | "r" | "n" | "b" | "q" | "k";

type ChessPieceProps = SVGProps<SVGSVGElement> & {
  type: PieceType;
  color: "w" | "b";
  pieceStyle?: PieceStyleId;
};

const pieceLabels: Record<PieceType, string> = {
  p: "pawn",
  r: "rook",
  n: "knight",
  b: "bishop",
  q: "queen",
  k: "king",
};

export default function ChessPiece({ type, color, pieceStyle = "solid", className = "", ...props }: ChessPieceProps) {
  const light = color === "w";

  let fill = light ? "#fffdf8" : "#1a1a1a";
  let edge = light ? "#7a7a7a" : "#000000";
  let highlight = light ? "#ffffff" : "#454545";
  let accent = light ? "#ff6600" : "#ff8a33";
  let strokeWidth = 3.5;

  if (pieceStyle === "classic") {
    fill = light ? "#f7f7f7" : "#111111";
    edge = light ? "#333333" : "#000000";
    highlight = light ? "#ffffff" : "#222222";
    accent = light ? "#e65c00" : "#ff7700";
    strokeWidth = 2.5;
  } else if (pieceStyle === "bold") {
    fill = light ? "#ffffff" : "#000000";
    edge = light ? "#000000" : "#ffffff";
    highlight = light ? "#ffffff" : "#333333";
    accent = light ? "#ff5500" : "#ffaa00";
    strokeWidth = 5;
  } else if (pieceStyle === "staunton") {
    fill = light ? "#fffaf0" : "#2a1d12";
    edge = light ? "#b9975b" : "#050403";
    highlight = light ? "#e7d5b0" : "#4a3728";
    accent = light ? "#8a5a28" : "#e8d5b5";
    strokeWidth = 2.5;
  } else if (pieceStyle === "steel") {
    fill = light ? "#3a3a3a" : "#1a1a1a";
    edge = "#ff6a00";
    highlight = light ? "#666666" : "#2a2a2a";
    accent = "#ff6a00";
    strokeWidth = 3;
  } else if (pieceStyle === "ceramic") {
    fill = light ? "#ffffff" : "#e5e7eb";
    edge = light ? "#e5e7eb" : "#64748b";
    highlight = "#ffffff";
    accent = light ? "#475569" : "#0f172a";
    strokeWidth = 2.5;
  } else if (pieceStyle === "holo") {
    fill = light ? "#dffbff" : "#f0abfc";
    edge = light ? "#22d3ee" : "#fde68a";
    highlight = "#a5f3fc";
    accent = "#f472b6";
    strokeWidth = 3;
  } else if (pieceStyle === "marble") {
    fill = light ? "#ffffff" : "#374151";
    edge = light ? "#9ca3af" : "#000000";
    highlight = light ? "#d1d5db" : "#111827";
    accent = light ? "#64748b" : "#e5e7eb";
    strokeWidth = 2.5;
  } else if (pieceStyle === "wood3") {
    fill = type === "p" || type === "r" ? (light ? "#1c120e" : "#000000") : type === "b" || type === "n" ? "#8b5e34" : "#f5d6a0";
    edge = light ? "#8b5e34" : "#000000";
    highlight = type === "b" || type === "n" ? "#5c3d2e" : light ? "#e0b88a" : "#1c120e";
    accent = light ? "#f5e6c8" : "#e8d5b5";
    strokeWidth = 2.5;
  } else if (pieceStyle === "wire") {
    fill = light ? "#ffffff" : "#0f172a";
    edge = "#0e7490";
    highlight = light ? "#ccfbf1" : "#164e63";
    accent = "#0e7490";
    strokeWidth = 2.5;
  } else if (pieceStyle === "futuristic") {
    fill = light ? "#f0faff" : "#07111f";
    edge = light ? "#ff6a00" : "#22d3ee";
    highlight = light ? "#ffffff" : "#164e63";
    accent = light ? "#ff6a00" : "#22d3ee";
    strokeWidth = 3.5;
  }

  const common = { fill, stroke: edge, strokeWidth, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

  return (
    <svg
      {...props}
      className={`piece-art style-${pieceStyle} ${className}`.trim()}
      viewBox="0 0 100 100"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <title>{`${light ? "White" : "Black"} ${pieceLabels[type]}`}</title>
      <g {...common} filter={pieceStyle === "futuristic" ? "drop-shadow(0 0 3px #22d3ee)" : pieceStyle === "steel" ? "drop-shadow(0 0 3px #ff6a00)" : pieceStyle === "holo" ? "drop-shadow(0 0 4px #f472b6)" : pieceStyle === "wire" ? "drop-shadow(0 0 3px #0e7490)" : undefined}>
        {type === "p" && (
          <>
            <circle cx="50" cy="26" r={pieceStyle === "bold" ? 12 : 11} fill={highlight} />
            <path d="M39 39c0-5 5-9 11-9s11 4 11 9c0 8-5 12-8 16l8 19H39l8-19c-3-4-8-8-8-16Z" />
            <path d="M32 75h36l8 9H24l8-9Z" fill={accent} />
          </>
        )}
        {type === "r" && (
          <>
            <path d="M29 23h10v9h8v-9h10v9h8v-9h10l-2 10-4 5v31H31V38l-4-5 2-10Z" />
            <path d="M30 69h40l7 9H23l7-9Z" fill={accent} />
            {pieceStyle !== "bold" && <path d="M33 43h34M35 51h30" fill="none" stroke={highlight} strokeWidth="2.5" />}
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
            {pieceStyle !== "bold" && <path d="m57 23-15 23" fill="none" stroke={accent} strokeWidth="5" />}
          </>
        )}
        {type === "q" && (
          <>
            <path d="m25 26 9 11 8-17 8 17 8-17 8 17 9-11-5 37H30l-5-37Z" />
            <path d="M29 63h42l-4 8H33l-4-8Z" fill={accent} />
            {pieceStyle !== "bold" && <path d="M25 24h8M42 18h8M58 18h8M75 24h-8" fill="none" stroke={highlight} strokeWidth="3" />}
          </>
        )}
        {type === "k" && (
          <>
            <path d="M44 18h12v11h10v10H56v14l8 12H36l8-12V39H34V29h10V18Z" />
            <path d="M31 67h38l8 11H23l8-11Z" fill={accent} />
            {pieceStyle !== "bold" && <path d="M39 86h22" fill="none" stroke={highlight} strokeWidth="3" />}
          </>
        )}
      </g>
    </svg>
  );
}
