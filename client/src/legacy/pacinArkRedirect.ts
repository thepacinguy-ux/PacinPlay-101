/**
 * Compatibility bridge for existing installs and shared links.
 * User-facing surfaces use PacinGame; legacy identifiers remain readable so
 * existing buyers and saved sessions are not stranded during the rebrand.
 */
export function pacinGameRoute(pathname: string) {
  return pathname.replace(/^\/pacinark(?=\/|$)/i, "/pacingame");
}

export function migratePacinArkStorage(storage: Storage = window.localStorage) {
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key || !key.startsWith("pacinArk_")) continue;
    const nextKey = key.replace(/^pacinArk_/, "pacinGame_");
    if (!storage.getItem(nextKey)) storage.setItem(nextKey, storage.getItem(key) ?? "");
  }
}

export const LEGACY_PRODUCT_IDS = {
  pacinark_arcade: "pacingame_arcade",
  pacinark_boardroom: "pacingame_boardroom",
  pacinark_mind: "pacingame_mind",
  pacinark_cards: "pacingame_card",
  pacinark_life: "pacingame_life",
  pacinark_workshop: "pacingame_workshop",
  pacinark_complete: "pacingame_complete",
} as const;
