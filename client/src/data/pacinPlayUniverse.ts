import { BRAND } from "@/config/brand";

export const PACINPLAY_UNIVERSE_CATEGORIES = [
  { id: "arcade", name: "PacinPlay Arcade", shortName: "Arcade", count: 17, price: "$9.99" },
  { id: "boardroom", name: "PacinPlay Boardroom", shortName: "Boardroom", count: 9, price: "$7.99" },
  { id: "mind", name: "PacinPlay Mind & Puzzle", shortName: "Mind & Puzzle", count: 6, price: "$5.99" },
  { id: "card", name: "PacinPlay Card Table", shortName: "Card Table", count: 8, price: "$9.99" },
  { id: "life", name: "PacinPlay Life & Wellness", shortName: "Life & Wellness", count: 12, price: "$11.99" },
  { id: "workshop", name: "PacinPlay Workshop", shortName: "Workshop", count: 12, price: "$12.99" },
] as const;

export const PACINPLAY_COMPLETE = { name: "PacinPlay Complete", count: BRAND.liveCount, price: "$34.99" } as const;
export const PACINPLAY_CATEGORY_COUNT = PACINPLAY_UNIVERSE_CATEGORIES.reduce((sum, category) => sum + category.count, 0);

export function validatePacinPlayUniverse() {
  return {
    ok: PACINPLAY_CATEGORY_COUNT === BRAND.liveCount && PACINPLAY_COMPLETE.count === BRAND.liveCount,
    categoryCount: PACINPLAY_CATEGORY_COUNT,
    liveCount: BRAND.liveCount,
  } as const;
}

export const PACINPLAY_UNIVERSE_VALIDATION = validatePacinPlayUniverse();
