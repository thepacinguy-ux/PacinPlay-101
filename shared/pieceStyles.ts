export type PieceStyleId = "solid" | "classic" | "bold";

export type PieceStyleOption = {
  id: PieceStyleId;
  name: string;
  description: string;
};

export const PIECE_STYLES: Record<PieceStyleId, PieceStyleOption> = {
  solid: {
    id: "solid",
    name: "Solid Silhouettes",
    description: "Polished dimensional SVG pieces with high contrast and orange base accents.",
  },
  classic: {
    id: "classic",
    name: "Classic Minimalist",
    description: "Clean vector glyph silhouettes with crisp borders and traditional chess forms.",
  },
  bold: {
    id: "bold",
    name: "High-Contrast Bold",
    description: "Thick outlines and solid fills for maximum readability on mobile screens.",
  },
};

export const DEFAULT_PIECE_STYLE: PieceStyleId = "solid";
