import { PACINARK_MISSION_CATALOGUE } from "./pacinMasterRegistry";

export type PacingOsModule = {
  k: string;
  cat: string;
  sym: string;
  bloom: string;
  let: string;
  col: string;
  bg: string;
};

const CATEGORY_STYLE: Record<string, { color: string; symbol: string; bloom: string; bg: string }> = {
  ARCADE: { color: "#4ADE80", symbol: "◍", bloom: "🌿", bg: "#0A2516" },
  BOARDROOM: { color: "#86EFAC", symbol: "♔", bloom: "♔", bg: "#0F281A" },
  "MIND & PUZZLE": { color: "#A78BFA", symbol: "☰", bloom: "🌸", bg: "#18122A" },
  "CARD TABLE": { color: "#FDE68A", symbol: "♤", bloom: "🌼", bg: "#221E10" },
  "LIFE & WELLNESS": { color: "#00FF88", symbol: "◐", bloom: "✿", bg: "#0A1F14" },
};

const SYMBOL_OVERRIDES: Record<string, string> = {
  PacinDrop: "⬔",
  PacinPop: "◎",
  PacinGy: "◐",
  PacinFlow: "◎",
  PacinPulse: "◐",
  PacinGrid: "⛶",
  PacinPoint: "◬",
  PacinPortal: "⬡",
  PacinVault: "◰",
  PacinChef: "⌖",
  PacinScribe: "☰",
  PacinShade: "◑",
};

const SHORT_CODE_OVERRIDES: Record<string, string> = {
  PacinDrop: "DRP",
  PacinHockey: "HOC",
  PacinConquest: "CNQ",
  PacinSolitaire: "SOL",
  PacinCantina: "CAN",
  PacinBreathe: "BRH",
  PacinGarden: "GRD",
};

function shortCode(title: string) {
  return SHORT_CODE_OVERRIDES[title] ?? title.replace(/^Pacin/i, "").replace(/[^a-z0-9]/gi, "").slice(0, 3).toUpperCase();
}

/**
 * Web-safe adaptation of the supplied PacingOS_ModuleMap.
 *
 * The app already has a canonical 57-module mission catalogue, so this map
 * derives its keys from that source instead of inventing un-routed modules.
 * PacinGy remains in Life & Wellness to match the product taxonomy.
 */
export const PACING_OS_MODULE_MAP: PacingOsModule[] = PACINARK_MISSION_CATALOGUE.map((entry) => {
  const style = CATEGORY_STYLE[entry.cat] ?? { color: "#2DD4CF", symbol: "⬡" };
  return {
    k: entry.title,
    cat: entry.cat,
    sym: SYMBOL_OVERRIDES[entry.title] ?? style.symbol,
    bloom: style.bloom,
    let: shortCode(entry.title),
    col: style.color,
    bg: style.bg,
  };
});

/** PacinARK is the manager surface and sits outside the 57 routed missions. */
export const PACING_OS_SPECIAL_MODULES: Record<string, PacingOsModule> = {
  PacinARK: { k: "PacinARK", cat: "MARKET HUSTLE", sym: "◫", bloom: "✿", let: "ARK", col: "#FF8C00", bg: "#1F160A" },
  PacinGy: { k: "PacinGy", cat: "LIFE & WELLNESS", sym: "◐", bloom: "✿", let: "GY", col: "#00FF88", bg: "#0A1F14" },
};

export function getPacingOsModule(key: string): PacingOsModule {
  return PACING_OS_MODULE_MAP.find((module) => module.k.toLowerCase() === key.toLowerCase())
    ?? PACING_OS_SPECIAL_MODULES[key]
    ?? { k: key, cat: "SYSTEM", sym: "⬡", bloom: "✿", let: key.replace(/^Pacin/i, "").slice(0, 3).toUpperCase(), col: "#2DD4CF", bg: "#0A1E22" };
}
