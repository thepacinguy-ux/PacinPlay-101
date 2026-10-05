import { PACINARK_MISSION_CATALOGUE } from "./pacinMasterRegistry";

export type PacingOsModule = {
  k: string;
  cat: string;
  sym: string;
  let: string;
  col: string;
};

const CATEGORY_STYLE: Record<string, { color: string; symbol: string }> = {
  ARCADE: { color: "#00FFFF", symbol: "◍" },
  BOARDROOM: { color: "#FFFFFF", symbol: "♔" },
  "MIND & PUZZLE": { color: "#8888FF", symbol: "☰" },
  "CARD TABLE": { color: "#FFD700", symbol: "♤" },
  "LIFE & WELLNESS": { color: "#00FF88", symbol: "◐" },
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
    let: shortCode(entry.title),
    col: style.color,
  };
});

/** PacinARK is the manager surface and sits outside the 57 routed missions. */
export const PACING_OS_SPECIAL_MODULES: Record<string, PacingOsModule> = {
  PacinARK: { k: "PacinARK", cat: "MARKET HUSTLE", sym: "◫", let: "ARK", col: "#FF8C00" },
  PacinGy: { k: "PacinGy", cat: "LIFE & WELLNESS", sym: "◐", let: "GY", col: "#00FF88" },
};

export function getPacingOsModule(key: string): PacingOsModule {
  return PACING_OS_MODULE_MAP.find((module) => module.k.toLowerCase() === key.toLowerCase())
    ?? PACING_OS_SPECIAL_MODULES[key]
    ?? { k: key, cat: "SYSTEM", sym: "⬡", let: key.replace(/^Pacin/i, "").slice(0, 3).toUpperCase(), col: "#2DD4CF" };
}
