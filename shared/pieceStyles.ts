export type PieceStyleId = "solid" | "classic" | "bold" | "staunton" | "steel" | "ceramic" | "holo" | "futuristic";

export type PieceStyleOption = {
  id: PieceStyleId;
  name: string;
  description: string;
};

export type BoardThemeId = "traditional" | "steel" | "futuristic" | "optimal" | "dark" | "concrete" | "glass";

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
  steel: {
    id: "steel",
    name: "Painted Steel Industrial",
    description: "Matte industrial graphite with precise orange signal accents.",
  },
  ceramic: {
    id: "ceramic",
    name: "Ceramic Minimal",
    description: "Clean white ceramic forms with a quiet tactile finish.",
  },
  holo: {
    id: "holo",
    name: "Holographic Acrylic",
    description: "Prismatic cyan, pink, and gold acrylic signal treatment.",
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
  steel: {
    id: "steel",
    name: "Painted Steel Deck",
    description: "Industrial graphite and orange contrast for a hard-edged board.",
  },
  concrete: {
    id: "concrete",
    name: "Concrete Minimal",
    description: "Neutral concrete squares with minimal visual noise.",
  },
  glass: {
    id: "glass",
    name: "Glass Lab",
    description: "Translucent cyan-edged squares for a laboratory feel.",
  },
};

export const DEFAULT_PIECE_STYLE: PieceStyleId = "staunton";
