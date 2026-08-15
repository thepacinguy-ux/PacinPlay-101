export type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

export const PACING_STORAGE_PREFIX = "pacingchess:";
export const LEGACY_PACI_STORAGE_PREFIX = "pacichess:";

export function pacingStorageKey(suffix: string): string {
  return `${PACING_STORAGE_PREFIX}${suffix}`;
}

export function legacyPaciStorageKey(suffix: string): string {
  return `${LEGACY_PACI_STORAGE_PREFIX}${suffix}`;
}

export function readPacingStorage(storage: StorageLike, suffix: string): string | null {
  const currentKey = pacingStorageKey(suffix);
  const currentValue = storage.getItem(currentKey);
  if (currentValue !== null) return currentValue;

  const legacyKey = legacyPaciStorageKey(suffix);
  const legacyValue = storage.getItem(legacyKey);
  if (legacyValue !== null) {
    storage.setItem(currentKey, legacyValue);
    storage.removeItem(legacyKey);
  }
  return legacyValue;
}

export function writePacingStorage(storage: StorageLike, suffix: string, value: string): void {
  storage.setItem(pacingStorageKey(suffix), value);
  storage.removeItem(legacyPaciStorageKey(suffix));
}

export function removePacingStorage(storage: StorageLike, suffix: string): void {
  storage.removeItem(pacingStorageKey(suffix));
  storage.removeItem(legacyPaciStorageKey(suffix));
}
