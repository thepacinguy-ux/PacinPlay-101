export type PacinPolyDifficultyId = "casual" | "standard" | "hardcore";

export type PacinPolyDifficulty = {
  id: PacinPolyDifficultyId;
  name: string;
  subtitle: string;
  description: string;
  startingCapital: number;
  aiPurchaseReserve: number;
  aiTurnDelayMs: number;
};

export const PACINPOLY_DIFFICULTIES: PacinPolyDifficulty[] = [
  {
    id: "casual",
    name: "Casual Circuit",
    subtitle: "$2,000 KC start",
    description: "A forgiving table with extra capital and more breathing room between Virtual Opponent turns.",
    startingCapital: 2000,
    aiPurchaseReserve: 100,
    aiTurnDelayMs: 1200,
  },
  {
    id: "standard",
    name: "Standard Protocol",
    subtitle: "$1,500 KC start",
    description: "The balanced PacinPoly table: normal capital, normal reserves, and a steady Virtual Opponent pace.",
    startingCapital: 1500,
    aiPurchaseReserve: 200,
    aiTurnDelayMs: 900,
  },
  {
    id: "hardcore",
    name: "Hardcore Overdrive",
    subtitle: "$1,000 KC start",
    description: "A lean opening budget with decisive Virtual Opponent acquisitions and a faster operational tempo.",
    startingCapital: 1000,
    aiPurchaseReserve: 300,
    aiTurnDelayMs: 600,
  },
];

export function getPacinPolyDifficulty(id: string | undefined): PacinPolyDifficulty {
  return PACINPOLY_DIFFICULTIES.find((difficulty) => difficulty.id === id) || PACINPOLY_DIFFICULTIES[1];
}
