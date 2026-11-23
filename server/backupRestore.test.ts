import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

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
    expect(shell).toContain("Restore this backup? This will replace current content.");
    expect(backup).toContain('format: "pacinplay-backup"');
    expect(backup).toContain("window.localStorage");
    expect(backup).toContain("window.sessionStorage");
    expect(backup).toContain("downloadPacinPlayBackup");
    expect(backup).toContain("document.body.appendChild(link)");
    expect(backup).toContain("window.URL.revokeObjectURL");
    expect(shell).toContain('announce("Creating backup...")');
    expect(shell).toContain("Backup failed:");
  });

  it("provides module-only exports for the three requested modules", () => {
    expect(button).toContain("module: string");
    expect(button).toContain("Export ${module} content");
    for (const module of ["PacinDoodle", "PacinTrack", "PacinScribe"]) {
      const page = readFileSync(new URL(`client/src/pages/${module}.tsx`, root), "utf8");
      expect(page).toContain(`PacinModuleExportButton module=\"${module}\"`);
    }
  });
});
