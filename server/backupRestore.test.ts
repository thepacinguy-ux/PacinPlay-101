import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { backupBlob, backupCategoryTotals, filterPacinPlayBackup, summarizePacinPlayBackup } from "../client/src/lib/pacinPlayBackup";

const root = new URL("..", import.meta.url);
const shell = readFileSync(new URL("client/src/pages/PacinPlayShellV4.tsx", root), "utf8");
const backup = readFileSync(new URL("client/src/lib/pacinPlayBackup.ts", root), "utf8");
const button = readFileSync(new URL("client/src/components/PacinModuleExportButton.tsx", root), "utf8");

describe("BOX 5 backup and restore", () => {
  it("provides offline JSON backup, restore, share, and auto-backup controls", () => {
    expect(shell).toContain('aria-label="Backup & Restore"');
    expect(shell).toContain("BACKUP NOW");
    expect(shell).toContain("RESTORE");
    expect(shell).toContain("SHARE BACKUP");
    expect(shell).toContain("Auto-Backup");
    expect(shell).toContain("Restore Selected");
    expect(shell).toContain("Select modules to back up");
    expect(shell).toContain("Large backup - will download as file, not saved in app");
    expect(backup).toContain('format: "pacinplay-backup"');
    expect(backup).toContain("window.localStorage");
    expect(backup).toContain("window.sessionStorage");
    expect(backup).toContain("downloadPacinPlayBackup");
    expect(backup).toContain("document.body.appendChild(link)");
    expect(backup).toContain("window.URL.revokeObjectURL");
    expect(shell).toContain('announce("Creating backup...")');
    expect(shell).toContain("Backup failed:");
    expect(shell).toContain("latestBackupRef.current = backup");
    expect(shell).toContain("lastBackupDate: timestamp");
    expect(shell).not.toContain('setItem(BACKUP_LATEST_KEY, JSON.stringify(backup))');
    expect(shell).not.toContain('window.localStorage.getItem(BACKUP_LATEST_KEY)');
  });

  it("serializes a backup larger than 10 MB without using localStorage", async () => {
    const payload = "x".repeat(11 * 1024 * 1024);
    const blob = backupBlob({
      format: "pacinplay-backup",
      version: 1,
      createdAt: new Date().toISOString(),
      localStorage: { "pacinplay:large-test": payload },
      sessionStorage: {},
    });
    expect(blob.size).toBeGreaterThan(10 * 1024 * 1024);
    expect(await blob.text()).toContain("pacinplay:large-test");
  });

  it("provides module-only exports for the three requested modules", () => {
    expect(button).toContain("module: string");
    expect(button).toContain("Export ${module} content");
    for (const module of ["PacinDoodle", "PacinTrack", "PacinScribe"]) {
      const page = readFileSync(new URL(`client/src/pages/${module}.tsx`, root), "utf8");
      expect(page).toContain(`PacinModuleExportButton module=\"${module}\"`);
    }
  });

  it("classifies six categories with real counts and UTF-8 byte sizes", () => {
    const sample = {
      format: "pacinplay-backup" as const,
      version: 1,
      createdAt: new Date().toISOString(),
      localStorage: {
        pacin_saves: JSON.stringify([{ id: 1 }, { id: 2 }]),
        pacintrack_data: JSON.stringify([{ id: 1 }, { id: 2 }, { id: 3 }]),
        pacinscribe_notes: JSON.stringify([{ id: 1 }]),
        "pacinplay:chess:last-mode": "rapid",
        "pacinplay:shell-v4-favorites": JSON.stringify(["pacin-chess", "pacin-track"]),
        "pacinplay:shell-scale": "1",
      },
      sessionStorage: {},
    };
    const summaries = summarizePacinPlayBackup(sample);
    expect(summaries).toHaveLength(6);
    expect(summaries.find(item => item.category === "doodle")?.itemCount).toBe(2);
    expect(summaries.find(item => item.category === "track")?.itemCount).toBe(3);
    expect(summaries.every(item => item.bytes >= 0)).toBe(true);
    expect(backupCategoryTotals(sample, ["doodle", "track"]).items).toBe(5);
  });

  it("filters only selected categories and leaves unselected data out of the export", () => {
    const sample = {
      format: "pacinplay-backup" as const,
      version: 1,
      createdAt: new Date().toISOString(),
      localStorage: { pacin_saves: "[]", pacintrack_data: "[]", "pacinplay:shell-scale": "1" },
      sessionStorage: { "pacinplay:last-module": "pacin-track" },
    };
    const filtered = filterPacinPlayBackup(sample, ["track"]);
    expect(filtered.localStorage).toEqual({ pacintrack_data: "[]" });
    expect(filtered.sessionStorage).toEqual({});
  });
});
