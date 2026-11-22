/**
 * Compatibility bridge for existing installs and shared links.
 * User-facing surfaces use PacinPlay; legacy identifiers remain readable so
 * existing buyers and saved sessions are not stranded during the rebrand.
 */
export function pacinPlayRoute(pathname: string) {
  return pathname.replace(/^\/pacinark(?=\/|$)/i, "/pacinplay");
}

export function migratePacinArkStorage(storage: Storage = window.localStorage) {
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key || !key.startsWith("pacinArk_")) continue;
    const nextKey = key.replace(/^pacinArk_/, "pacinPlay_");
    if (!storage.getItem(nextKey)) storage.setItem(nextKey, storage.getItem(key) ?? "");
  }
}

export const LEGACY_PRODUCT_IDS = {
  pacinark_arcade: "pacinplay_arcade",
  pacinark_boardroom: "pacinplay_boardroom",
  pacinark_mind: "pacinplay_mind",
  pacinark_cards: "pacinplay_card",
  pacinark_life: "pacinplay_life",
  pacinark_workshop: "pacinplay_workshop",
  pacinark_complete: "pacinplay_complete",
} as const;
