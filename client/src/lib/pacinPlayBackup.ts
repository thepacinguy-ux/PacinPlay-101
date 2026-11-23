export const PACINPLAY_BACKUP_VERSION = 1;
export const PACINPLAY_BACKUP_FILE_PREFIX = "pacinplay-backup-";

export type PacinPlayBackup = {
  format: "pacinplay-backup";
  version: number;
  createdAt: string;
  localStorage: Record<string, string>;
  sessionStorage: Record<string, string>;
};

function readStorage(storage: Storage): Record<string, string> {
  const values: Record<string, string> = {};
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key && !key.startsWith("pacinplay:backup-")) values[key] = storage.getItem(key) ?? "";
  }
  return values;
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

export function countPacinPlayBackupItems(backup: PacinPlayBackup): number {
  let count = Object.keys(backup.localStorage).length;
  for (const raw of Object.values(backup.localStorage)) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) count += parsed.length;
      else if (parsed && typeof parsed === "object") count += Object.keys(parsed).length;
    } catch {
      // Plain preference values count as their storage entry only.
    }
  }
  return count;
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
  window.setTimeout(() => {
    link.remove();
    window.URL.revokeObjectURL(url);
  }, 1000);
  return link.download;
}

export function parsePacinPlayBackup(raw: string): PacinPlayBackup {
  const parsed = JSON.parse(raw) as Partial<PacinPlayBackup>;
  if (
    parsed.format !== "pacinplay-backup" ||
    parsed.version !== PACINPLAY_BACKUP_VERSION ||
    !parsed.localStorage ||
    typeof parsed.localStorage !== "object"
  ) {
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

export function restorePacinPlayBackup(backup: PacinPlayBackup): number {
  window.localStorage.clear();
  for (const [key, value] of Object.entries(backup.localStorage)) {
    window.localStorage.setItem(key, String(value));
  }
  window.sessionStorage.clear();
  for (const [key, value] of Object.entries(backup.sessionStorage)) {
    window.sessionStorage.setItem(key, String(value));
  }
  return countPacinPlayBackupItems(backup);
}
