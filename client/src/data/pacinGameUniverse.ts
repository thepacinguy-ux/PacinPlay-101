import { BRAND } from "@/config/brand";

export const PACINGAME_UNIVERSE_CATEGORIES = [
  { id: "arcade", name: "PacinGame Arcade", shortName: "Arcade", count: 17, price: "$9.99" },
  { id: "boardroom", name: "PacinGame Boardroom", shortName: "Boardroom", count: 9, price: "$7.99" },
  { id: "mind", name: "PacinGame Mind & Puzzle", shortName: "Mind & Puzzle", count: 6, price: "$5.99" },
  { id: "card", name: "PacinGame Card Table", shortName: "Card Table", count: 8, price: "$9.99" },
  { id: "life", name: "PacinGame Life & Wellness", shortName: "Life & Wellness", count: 12, price: "$11.99" },
  { id: "workshop", name: "PacinGame Workshop", shortName: "Workshop", count: 12, price: "$12.99" },
] as const;

export const PACINGAME_COMPLETE = { name: "PacinGame Complete", count: BRAND.liveCount, price: "$34.99" } as const;
export const PACINGAME_CATEGORY_COUNT = PACINGAME_UNIVERSE_CATEGORIES.reduce((sum, category) => sum + category.count, 0);

export function validatePacinGameUniverse() {
  return {
    ok: PACINGAME_CATEGORY_COUNT === BRAND.liveCount && PACINGAME_COMPLETE.count === BRAND.liveCount,
    categoryCount: PACINGAME_CATEGORY_COUNT,
    liveCount: BRAND.liveCount,
  } as const;
}

export const PACINGAME_UNIVERSE_VALIDATION = validatePacinGameUniverse();
