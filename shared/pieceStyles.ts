export type PieceStyleId = "solid" | "classic" | "bold" | "staunton" | "futuristic";

export type PieceStyleOption = {
  id: PieceStyleId;
  name: string;
  description: string;
};

export type BoardThemeId = "traditional" | "futuristic" | "optimal" | "dark";

export type BoardThemeOption = {
  id: BoardThemeId;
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
  staunton: {
    id: "staunton",
    name: "House of Staunton",
    description: "Sophisticated wood-tinted Staunton-inspired forms with distinct white and black contrast.",
  },
  futuristic: {
    id: "futuristic",
    name: "Operator Neon",
    description: "Cyan signal edges and warm orange energy accents for high-visibility play.",
  },
};

export const BOARD_THEMES: Record<BoardThemeId, BoardThemeOption> = {
  traditional: {
    id: "traditional",
    name: "Traditional Wood",
    description: "Warm tournament-style wood tones with familiar contrast.",
  },
  futuristic: {
    id: "futuristic",
    name: "Futuristic Blue",
    description: "Bright cyan tactical grid with a signal-lit dark half.",
  },
  optimal: {
    id: "optimal",
    name: "Optimal Parchment",
    description: "Soft warm paper tones designed to reduce visual noise.",
  },
  dark: {
    id: "dark",
    name: "Dark Obsidian",
    description: "Deep slate squares for low-light practice sessions.",
  },
};

export const DEFAULT_PIECE_STYLE: PieceStyleId = "solid";
