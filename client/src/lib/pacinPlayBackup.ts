export const PACINPLAY_BACKUP_VERSION = 1;
export const PACINPLAY_BACKUP_FILE_PREFIX = "pacinplay-backup-";

export const PACINPLAY_BACKUP_CATEGORIES = [
  "doodle",
  "track",
  "scribe",
  "chess",
  "favorites",
  "settings",
] as const;
export type PacinPlayBackupCategory = (typeof PACINPLAY_BACKUP_CATEGORIES)[number];

export const PACINPLAY_BACKUP_CATEGORY_LABELS: Record<PacinPlayBackupCategory, string> = {
  doodle: "PacinDoodle",
  track: "PacinTrack",
  scribe: "PacinScribe",
  chess: "PacinChess",
  favorites: "Favorites",
  settings: "Settings / Preferences",
};

export type PacinPlayBackup = {
  format: "pacinplay-backup";
  version: number;
  createdAt: string;
  localStorage: Record<string, string>;
  sessionStorage: Record<string, string>;
};

export type PacinPlayBackupCategorySummary = {
  category: PacinPlayBackupCategory;
  itemCount: number;
  bytes: number;
  keys: number;
};

const BACKUP_KEYS = ["pacinplay:backup-latest", "pacinplay:backup-meta"];
const SETTINGS_KEY_PATTERN = /^(?:@toolbar_dot_pos|manus-cookie|pacinPlay_(?:activity_collapsed|demo_billing|home_layout_locked|operator_pin|quick_search_collapsed)|pacinplay:(?:favorites-only|last-module|operator-vault-open|operator-vault-visible|pwa-installed|return-to-main|shell-|sound|user-profile)|pacin_theme|pacin_mute|theme|pt_launch)$/i;

function categoryForKey(key: string): PacinPlayBackupCategory | null {
  const lower = key.toLowerCase();
  if (key === "pacinplay:shell-v4-favorites") return "favorites";
  if (lower.includes("doodle") || key === "pacin_saves" || key === "pacinDoodle_gallery") return "doodle";
  if (lower.includes("track") || lower.startsWith("pt3_") || lower === "pacintrack_data" || lower === "pacintrack_sessions") return "track";
  if (lower.includes("scribe") || lower.includes("vault_scribe")) return "scribe";
  if (lower.includes("chess")) return "chess";
  return SETTINGS_KEY_PATTERN.test(key) ? "settings" : null;
}

function readStorage(storage: Storage): Record<string, string> {
  const values: Record<string, string> = {};
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key && !key.startsWith("pacinplay:backup-") && !BACKUP_KEYS.includes(key)) values[key] = storage.getItem(key) ?? "";
  }
  return values;
}

function utf8Bytes(value: string): number {
  return typeof TextEncoder !== "undefined" ? new TextEncoder().encode(value).byteLength : new Blob([value]).size;
}

function itemCountForValue(raw: string): number {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.length;
    if (parsed && typeof parsed === "object") return Object.keys(parsed).length;
  } catch {
    // Plain preference values count as one item.
  }
  return 1;
}

export function categoryForPacinPlayBackupKey(key: string): PacinPlayBackupCategory | null {
  return categoryForKey(key);
}

export function countPacinPlayBackupItems(backup: PacinPlayBackup): number {
  return [...Object.values(backup.localStorage), ...Object.values(backup.sessionStorage)].reduce((total, raw) => total + itemCountForValue(raw), 0);
}

export function summarizePacinPlayBackup(backup: PacinPlayBackup): PacinPlayBackupCategorySummary[] {
  return PACINPLAY_BACKUP_CATEGORIES.map(category => {
    const entries = [...Object.entries(backup.localStorage), ...Object.entries(backup.sessionStorage)].filter(([key]) => categoryForKey(key) === category);
    return {
      category,
      keys: entries.length,
      itemCount: entries.reduce((total, [, raw]) => total + itemCountForValue(raw), 0),
      bytes: entries.reduce((total, [, raw]) => total + utf8Bytes(raw), 0),
    };
  });
}

export function backupCategoryTotals(backup: PacinPlayBackup, selected: readonly PacinPlayBackupCategory[]) {
  const selectedSet = new Set(selected);
  return summarizePacinPlayBackup(backup).filter(summary => selectedSet.has(summary.category)).reduce(
    (total, summary) => ({ modules: total.modules + 1, items: total.items + summary.itemCount, bytes: total.bytes + summary.bytes }),
    { modules: 0, items: 0, bytes: 0 },
  );
}

export function filterPacinPlayBackup(backup: PacinPlayBackup, selected: readonly PacinPlayBackupCategory[]): PacinPlayBackup {
  const selectedSet = new Set(selected);
  const filter = (values: Record<string, string>) => Object.fromEntries(Object.entries(values).filter(([key]) => { const category = categoryForKey(key); return category !== null && selectedSet.has(category); }));
  return { ...backup, localStorage: filter(backup.localStorage), sessionStorage: filter(backup.sessionStorage) };
}

export function createPacinPlayBackup(): PacinPlayBackup {
  return {
    format: "pacinplay-backup",
    version: PACINPLAY_BACKUP_VERSION,
    createdAt: new Date().toISOString(),
    localStorage: readStorage(window.localStorage),
    sessionStorage: readStorage(window.sessionStorage),
  };
}

export function backupFileName(date = new Date()): string {
  const day = date.toISOString().slice(0, 10);
  return `${PACINPLAY_BACKUP_FILE_PREFIX}${day}.json`;
}

export function backupBlob(backup: PacinPlayBackup): Blob {
  return new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
}

export function downloadPacinPlayBackup(backup: PacinPlayBackup): string {
  const blob = backupBlob(backup);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = backupFileName(new Date(backup.createdAt));
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => { link.remove(); window.URL.revokeObjectURL(url); }, 1000);
  return link.download;
}

export function parsePacinPlayBackup(raw: string): PacinPlayBackup {
  const parsed = JSON.parse(raw) as Partial<PacinPlayBackup>;
  if (parsed.format !== "pacinplay-backup" || parsed.version !== PACINPLAY_BACKUP_VERSION || !parsed.localStorage || typeof parsed.localStorage !== "object") {
    throw new Error("This is not a valid PacinPlay backup file.");
  }
  return {
    format: "pacinplay-backup",
    version: PACINPLAY_BACKUP_VERSION,
    createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : new Date().toISOString(),
    localStorage: parsed.localStorage as Record<string, string>,
    sessionStorage: (parsed.sessionStorage || {}) as Record<string, string>,
  };
}

export function restorePacinPlayBackup(backup: PacinPlayBackup, selected: readonly PacinPlayBackupCategory[] = PACINPLAY_BACKUP_CATEGORIES): number {
  const filtered = filterPacinPlayBackup(backup, selected);
  for (const [key, value] of Object.entries(filtered.localStorage)) window.localStorage.setItem(key, String(value));
  for (const [key, value] of Object.entries(filtered.sessionStorage)) window.sessionStorage.setItem(key, String(value));
  return countPacinPlayBackupItems(filtered);
}
