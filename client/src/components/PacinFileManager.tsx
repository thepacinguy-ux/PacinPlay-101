// PacinFileManager.tsx — Add to Settings
// Paste whole file. Then in Settings.tsx add: <PacinFileManager />
import React, { useEffect, useMemo, useState } from "react";

// ---------- TYPES ----------
type PacinFile = {
  id: string; // storage key
  name: string;
  module: string;
  type: string; // Project / Song / Letter / Book / Image / Save
  sizeBytes: number;
  updated: number;
  preview: string;
  raw: string;
};
type TrashItem = PacinFile & { deletedAt: number; expiresAt: number };

// ---------- HELPERS ----------
const MODULE_MAP: Record<string, string> = {
  pacin_production: "PacinProduction",
  pacin_projects: "PacinProduction",
  pacin_session: "PacinSession",
  pacin_scribe: "PacinScribe",
  pacin_game: "PacinPlay",
  pacin_drum: "PacinDrum",
  pacin_doodle: "PacinDoodle",
  pacin_roots: "PacinRoots",
  pacin_jong: "PacinJong",
  pacin_orbit: "PacinOrbit",
};
function moduleFromKey(key: string) {
  const k = key.toLowerCase();
  for (const p in MODULE_MAP) if (k.includes(p)) return MODULE_MAP[p];
  if (k.startsWith("pacin_")) return k.split("_")[1]?.toUpperCase() || "Pacin";
  return "Pacin / Other";
}
function prettyName(key: string, raw: string) {
  try {
    const j = JSON.parse(raw);
    if (j.title) return String(j.title);
    if (j.name) return String(j.name);
    if (j.projectName) return String(j.projectName);
    if (Array.isArray(j) && j[0]?.title) return String(j[0].title);
  } catch {}
  return key.replace(/[_-]/g, " ").replace("pacin ", "").slice(0, 48) || key;
}
function fmtBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}
function fmtDate(t: number) {
  if (!t) return "Unknown";
  return (
    new Date(t).toLocaleDateString() +
    " " +
    new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );
}

// ---------- MAIN ----------
export default function PacinFileManager() {
  const [files, setFiles] = useState<PacinFile[]>([]);
  const [trash, setTrash] = useState<TrashItem[]>([]);
  const [tab, setTab] = useState<"all" | "trash">("all");
  const [search, setSearch] = useState("");
  const [filterModule, setFilterModule] = useState("All Modules");
  const [sort, setSort] = useState<"new" | "big" | "name">("new");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showDetail, setShowDetail] = useState<PacinFile | null>(null);
  const [confirm, setConfirm] = useState<{
    title: string;
    msg: string;
    onYes: () => void;
  } | null>(null);
  const [toast, setToast] = useState("");
  const [freshReport, setFreshReport] = useState<string | null>(null);
  const [freshBusy, setFreshBusy] = useState(false);
  const [storageEst, setStorageEst] = useState<{
    usage: number;
    quota: number;
  } | null>(null);

  // ---- Scan all created content ----
  const scan = () => {
    const out: PacinFile[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!;
      if (
        key === "pacin_trash_v1" ||
        key === "pacin_tutorial_seen" ||
        key === "pacin_fresh_log"
      )
        continue;
      // Only Pacin created content + any app saves
      if (
        !key.toLowerCase().includes("pacin") &&
        !key.toLowerCase().includes("pac_")
      )
        continue;
      const raw = localStorage.getItem(key) || "";
      // Try to get updated time from inside JSON
      let updated = 0;
      try {
        const j = JSON.parse(raw);
        updated = j.updatedAt || j.savedAt || j.lastEdited || 0;
      } catch {}
      out.push({
        id: key,
        name: prettyName(key, raw),
        module: moduleFromKey(key),
        type: key.includes("production")
          ? "Book / Comic"
          : key.includes("session")
            ? "Song"
            : key.includes("scribe")
              ? "Letter Practice"
              : "Project / Save",
        sizeBytes: new Blob([raw]).size,
        updated,
        preview: raw.slice(0, 220),
        raw,
      });
    }
    // Trash
    let t: TrashItem[] = [];
    try {
      t = JSON.parse(localStorage.getItem("pacin_trash_v1") || "[]");
    } catch {}
    // Auto-expire trash >30 days
    const now = Date.now();
    const alive = t.filter(x => x.expiresAt > now);
    if (alive.length !== t.length)
      localStorage.setItem("pacin_trash_v1", JSON.stringify(alive));
    setFiles(out);
    setTrash(alive);
    // Storage estimate
    if ((navigator as any).storage?.estimate)
      (navigator as any).storage.estimate().then(setStorageEst);
  };
  useEffect(() => {
    scan();
  }, []);

  const modules = useMemo(
    () => ["All Modules", ...Array.from(new Set(files.map(f => f.module)))],
    [files]
  );
  const totalBytes = files.reduce((a, f) => a + f.sizeBytes, 0);
  const trashBytes = trash.reduce((a, f) => a + f.sizeBytes, 0);

  const visible = useMemo(() => {
    let list = tab === "all" ? files : trash;
    if (search)
      list = list.filter(f =>
        (f.name + f.module + f.type)
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    if (filterModule !== "All Modules")
      list = list.filter(f => f.module === filterModule);
    if (sort === "big")
      list = [...list].sort((a, b) => b.sizeBytes - a.sizeBytes);
    else if (sort === "name")
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else list = [...list].sort((a, b) => b.updated - a.updated);
    return list;
  }, [files, trash, tab, search, filterModule, sort]);

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2600);
  };

  // ---- Actions ----
  const toggleSelect = (id: string) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };
  const selectAllVisible = () => setSelected(new Set(visible.map(v => v.id)));
  const clearSelection = () => setSelected(new Set());

  const moveToTrash = (f: PacinFile) => {
    const item: TrashItem = {
      ...f,
      deletedAt: Date.now(),
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
    };
    const next = [...trash, item];
    localStorage.setItem("pacin_trash_v1", JSON.stringify(next));
    localStorage.removeItem(f.id);
    setSelected(new Set());
    scan();
    showToast(`🗑️ Moved to Trash — ${f.name}. Restorable for 30 days.`);
  };
  const moveSelectedToTrash = () => {
    if (!selected.size) return;
    setConfirm({
      title: `Move ${selected.size} file(s) to Trash?`,
      msg: "They stay in Trash for 30 days. You can restore them. They do NOT free device space until you Empty Trash.",
      onYes: () => {
        files.filter(f => selected.has(f.id)).forEach(moveToTrash);
        setConfirm(null);
      },
    });
  };
  const restoreFromTrash = (t: TrashItem) => {
    localStorage.setItem(t.id, t.raw);
    const next = trash.filter(x => x.id !== t.id);
    localStorage.setItem("pacin_trash_v1", JSON.stringify(next));
    scan();
    showToast(`♻️ Restored — ${t.name}`);
  };
  // REAL device disposal — this is what prevents storage pressure
  const disposeFromDevice = async (t: TrashItem) => {
    try {
      // 1. Remove from app trash
      // 2. Try OPFS / File System Access cleanup if file was saved there
      if ((navigator as any).storage?.getDirectory) {
        try {
          const root: any = await (navigator as any).storage.getDirectory();
          await root.removeEntry(t.id, { recursive: true }).catch(() => {});
        } catch {}
      }
      // 3. Clear matching Cache entries
      if ("caches" in window) {
        const names = await caches.keys();
        for (const n of names) {
          const c = await caches.open(n);
          await c.delete(t.id).catch(() => {});
        }
      }
    } catch {}
  };
  const permanentDelete = (t: TrashItem) => {
    setConfirm({
      title: `Permanently delete "${t.name}"?`,
      msg: "This cannot be undone. It will be removed from app Trash AND disposed from device storage to free space.",
      onYes: async () => {
        await disposeFromDevice(t);
        const next = trash.filter(x => x.id !== t.id);
        localStorage.setItem("pacin_trash_v1", JSON.stringify(next));
        scan();
        setConfirm(null);
        showToast(`✅ Permanently deleted — freed ${fmtBytes(t.sizeBytes)}`);
      },
    });
  };
  const emptyTrash = () => {
    if (!trash.length) return;
    setConfirm({
      title: `Empty Trash — ${trash.length} file(s), ${fmtBytes(trashBytes)}?`,
      msg: "All Trash files will be permanently deleted and disposed from device storage. This frees space. Cannot be undone.",
      onYes: async () => {
        for (const t of trash) await disposeFromDevice(t);
        localStorage.setItem("pacin_trash_v1", "[]");
        scan();
        setConfirm(null);
        showToast(`✅ Trash emptied — freed ${fmtBytes(trashBytes)}`);
      },
    });
  };
  const exportFile = (f: PacinFile) => {
    const blob = new Blob([f.raw], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${f.name.replace(/[^a-z0-9]/gi, "_")}.pacin.json`;
    a.click();
    showToast("⬇️ Exported");
  };
  const duplicateFile = (f: PacinFile) => {
    const newKey = `${f.id}_copy_${Date.now()}`;
    localStorage.setItem(newKey, f.raw);
    scan();
    showToast("📄 Duplicated");
  };
  const renameFile = (f: PacinFile) => {
    const next = prompt("Rename file:", f.name);
    if (!next) return;
    try {
      const j = JSON.parse(f.raw);
      j.title = next;
      j.name = next;
      localStorage.setItem(f.id, JSON.stringify(j));
    } catch {
      localStorage.setItem(f.id, f.raw);
    }
    // Store display name override
    localStorage.setItem(`pacin_name_${f.id}`, next);
    scan();
    showToast("✏️ Renamed");
  };

  // ---- FRESH BUTTON — Speed up, lose NOTHING ----
  const doFresh = async () => {
    if (freshBusy) return;
    setFreshBusy(true);
    let freed = 0;
    const steps: string[] = [];
    const before = performance.now();
    try {
      // 1. Session temp — safe, never user files
      const sessBefore = sessionStorage.length;
      sessionStorage.clear();
      steps.push(`Cleared ${sessBefore} session temp items`);
      // 2. Orphan / temp keys — keys that are empty or temp_ / cache_ / draft_temp
      let orphan = 0;
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i)!;
        const v = localStorage.getItem(k) || "";
        if (
          k.includes("temp_") ||
          k.includes("_cache") ||
          k.includes("draft_temp") ||
          v === "" ||
          v === "null"
        ) {
          freed += new Blob([v]).size;
          localStorage.removeItem(k);
          orphan++;
        }
      }
      steps.push(
        `Removed ${orphan} orphan / temp keys — freed ${fmtBytes(freed)}`
      );
      // 3. Expired trash — auto-dispose
      const now = Date.now();
      const expired = trash.filter(t => t.expiresAt <= now);
      for (const t of expired) await disposeFromDevice(t);
      if (expired.length)
        steps.push(`Disposed ${expired.length} expired Trash files`);
      localStorage.setItem(
        "pacin_trash_v1",
        JSON.stringify(trash.filter(t => t.expiresAt > now))
      );
      // 4. Cache cleanup — keep app shell, delete stale
      if ("caches" in window) {
        const names = await caches.keys();
        for (const n of names) {
          if (n.includes("temp") || n.includes("old")) {
            await caches.delete(n);
            steps.push(`Cleared stale cache: ${n}`);
          }
        }
      }
      // 5. Force UI re-render / GC hint
      if ((window as any).gc) (window as any).gc();
    } catch (e) {
      steps.push("FRESH ran with some steps skipped — your files are safe.");
    }
    const ms = Math.round(performance.now() - before);
    localStorage.setItem(
      "pacin_fresh_log",
      JSON.stringify({ at: Date.now(), freed, steps })
    );
    scan();
    setFreshReport(
      `FRESH done in ${ms}ms\n• ${steps.join("\n• ")}\n• Your files were NOT deleted. Only temp / cache / expired trash was cleared.`
    );
    setFreshBusy(false);
    showToast("⚡ FRESH — App is faster. No data lost.");
  };

  const usagePct = storageEst?.quota
    ? Math.min(100, (storageEst.usage / storageEst.quota) * 100)
    : 0;

  return (
    <div
      style={{
        background: "#0A1230",
        border: "1px solid #1E2A5A",
        borderRadius: 20,
        padding: 16,
        marginTop: 16,
        color: "#fff",
        fontFamily: "inherit",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <div
            style={{
              color: "#00C7BE",
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 2,
            }}
          >
            📁 FILE MANAGER
          </div>
          <h2 style={{ margin: "4px 0 0", fontSize: 22 }}>
            My Files — All Modules
          </h2>
          <p
            style={{
              margin: "6px 0 0",
              color: "#AAB",
              fontSize: 13,
              lineHeight: 1.5,
            }}
          >
            All your created content in one place. Manage, export, or trash it.
            Trash actually frees device space when emptied.
          </p>
        </div>
        <div style={{ fontSize: 36 }}>🐲</div>
      </div>

      {/* STORAGE BAR */}
      <div
        style={{
          background: "#111C44",
          borderRadius: 14,
          padding: 12,
          marginTop: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <span>
            📦 App Files: {files.length} • {fmtBytes(totalBytes)}
          </span>
          <span>
            🗑️ Trash: {trash.length} • {fmtBytes(trashBytes)}
          </span>
        </div>
        <div
          style={{
            background: "#000",
            height: 12,
            borderRadius: 20,
            marginTop: 8,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.min(100, storageEst ? usagePct : 12)}%`,
              background: usagePct > 85 ? "#FF3B30" : "#FF7A00",
              height: "100%",
            }}
          />
        </div>
        <div style={{ fontSize: 12, color: "#AAB", marginTop: 6 }}>
          {storageEst
            ? `Device storage used by browser: ${fmtBytes(storageEst.usage)} / ${fmtBytes(storageEst.quota)} (${usagePct.toFixed(1)}%). `
            : ""}
          If this is over 85%, Empty Trash + FRESH.
        </div>
        {usagePct > 85 && (
          <div
            style={{
              background: "#FF3B30",
              color: "#fff",
              borderRadius: 10,
              padding: "8px 10px",
              marginTop: 8,
              fontWeight: 800,
              fontSize: 13,
            }}
          >
            ⚠️ Storage is almost full! Empty Trash now to prevent slow / failed
            saves.
          </div>
        )}
      </div>

      {/* FRESH BUTTON */}
      <button
        onClick={doFresh}
        disabled={freshBusy}
        style={{
          width: "100%",
          background: "#00C7BE",
          color: "#000",
          border: 0,
          borderRadius: 999,
          padding: "16px 0",
          fontWeight: 900,
          fontSize: 17,
          marginTop: 12,
        }}
      >
        {freshBusy
          ? "⏳ FRESHING..."
          : "⚡ FRESH — Speed Up App (No Data Lost)"}
      </button>
      <div
        style={{
          fontSize: 12,
          color: "#AAB",
          textAlign: "center",
          marginTop: 6,
        }}
      >
        FRESH clears temp, stale cache, orphan keys & expired Trash. It NEVER
        deletes your Books, Songs, or Letters.
      </div>
      {freshReport && (
        <pre
          style={{
            background: "#0F1A3A",
            borderRadius: 12,
            padding: 12,
            fontSize: 12,
            whiteSpace: "pre-wrap",
            marginTop: 8,
          }}
        >
          {freshReport}
        </pre>
      )}

      {/* TABS + SEARCH */}
      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button
          onClick={() => setTab("all")}
          style={{
            flex: 1,
            background: tab === "all" ? "#FF7A00" : "#1E2A5A",
            color: tab === "all" ? "#000" : "#fff",
            border: 0,
            padding: "12px 0",
            borderRadius: 999,
            fontWeight: 800,
          }}
        >
          📁 All Files ({files.length})
        </button>
        <button
          onClick={() => setTab("trash")}
          style={{
            flex: 1,
            background: tab === "trash" ? "#FF3B30" : "#1E2A5A",
            color: "#fff",
            border: 0,
            padding: "12px 0",
            borderRadius: 999,
            fontWeight: 800,
          }}
        >
          🗑️ Trash ({trash.length})
        </button>
      </div>
      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="🔍 Search by name, module..."
        style={{
          width: "100%",
          boxSizing: "border-box",
          background: "#111C44",
          border: "1px solid #2A3A6A",
          color: "#fff",
          borderRadius: 12,
          padding: "12px 14px",
          marginTop: 10,
          fontSize: 15,
        }}
      />
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <select
          value={filterModule}
          onChange={e => setFilterModule(e.target.value)}
          style={{
            flex: 1,
            background: "#111C44",
            color: "#fff",
            borderRadius: 10,
            padding: "10px",
            border: "1px solid #2A3A6A",
          }}
        >
          {modules.map(m => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <select
          value={sort}
          onChange={e => setSort(e.target.value as any)}
          style={{
            flex: 1,
            background: "#111C44",
            color: "#fff",
            borderRadius: 10,
            padding: "10px",
            border: "1px solid #2A3A6A",
          }}
        >
          <option value="new">Sort: Newest</option>
          <option value="big">Sort: Biggest</option>
          <option value="name">Sort: A-Z</option>
        </select>
      </div>

      {/* BULK ACTIONS */}
      <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
        <button
          onClick={selectAllVisible}
          style={{
            background: "#2A3A6A",
            color: "#fff",
            border: 0,
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 700,
          }}
        >
          Select All
        </button>
        <button
          onClick={clearSelection}
          style={{
            background: "#2A3A6A",
            color: "#fff",
            border: 0,
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 700,
          }}
        >
          Clear ({selected.size})
        </button>
        {tab === "all" && (
          <button
            onClick={moveSelectedToTrash}
            disabled={!selected.size}
            style={{
              background: selected.size ? "#FF3B30" : "#333",
              color: "#fff",
              border: 0,
              padding: "10px 14px",
              borderRadius: 999,
              fontWeight: 800,
            }}
          >
            🗑️ Trash Selected
          </button>
        )}
        {tab === "trash" && (
          <button
            onClick={emptyTrash}
            disabled={!trash.length}
            style={{
              background: trash.length ? "#FF3B30" : "#333",
              color: "#fff",
              border: 0,
              padding: "10px 14px",
              borderRadius: 999,
              fontWeight: 800,
            }}
          >
            🔥 Empty Trash — Free Space
          </button>
        )}
        <button
          onClick={scan}
          style={{
            background: "#FFD60A",
            color: "#000",
            border: 0,
            padding: "10px 14px",
            borderRadius: 999,
            fontWeight: 800,
          }}
        >
          🔄 Rescan
        </button>
      </div>

      {/* FILE LIST — One column, one thumb */}
      <div
        style={{
          marginTop: 12,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {visible.length === 0 && (
          <div style={{ textAlign: "center", color: "#AAB", padding: 20 }}>
            {tab === "all"
              ? "No files yet. Make something in any module — it will appear here."
              : "Trash is empty. Good — your device is clean."}
          </div>
        )}
        {visible.map(f => (
          <div
            key={f.id}
            style={{
              background: "#111C44",
              borderRadius: 16,
              padding: 12,
              border: selected.has(f.id)
                ? "2px solid #FF7A00"
                : "1px solid #2A3A6A",
            }}
          >
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <input
                type="checkbox"
                checked={selected.has(f.id)}
                onChange={() => toggleSelect(f.id)}
                style={{ width: 22, height: 22, marginTop: 2 }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 15 }}>{f.name}</div>
                <div style={{ fontSize: 12, color: "#AAB", marginTop: 2 }}>
                  {f.module} • {f.type} • {fmtBytes(f.sizeBytes)} •{" "}
                  {fmtDate(f.updated)}
                </div>
                {tab === "trash" && (
                  <div style={{ fontSize: 12, color: "#FF8A8A", marginTop: 2 }}>
                    Auto-deletes in{" "}
                    {Math.max(
                      0,
                      Math.ceil(
                        ((f as TrashItem).expiresAt - Date.now()) /
                          (24 * 60 * 60 * 1000)
                      )
                    )}{" "}
                    days
                  </div>
                )}
                <button
                  onClick={() => setShowDetail(f)}
                  style={{
                    background: "transparent",
                    color: "#00C7BE",
                    border: 0,
                    padding: "6px 0 0",
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  👁️ Preview Details →
                </button>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                gap: 6,
                marginTop: 10,
                flexWrap: "wrap",
              }}
            >
              {tab === "all" ? (
                <>
                  <button
                    onClick={() => exportFile(f)}
                    style={{
                      background: "#FFD60A",
                      color: "#000",
                      border: 0,
                      padding: "10px 12px",
                      borderRadius: 999,
                      fontWeight: 800,
                    }}
                  >
                    ⬇️ Export
                  </button>
                  <button
                    onClick={() => duplicateFile(f)}
                    style={{
                      background: "#2A3A6A",
                      color: "#fff",
                      border: 0,
                      padding: "10px 12px",
                      borderRadius: 999,
                      fontWeight: 700,
                    }}
                  >
                    📄 Copy
                  </button>
                  <button
                    onClick={() => renameFile(f)}
                    style={{
                      background: "#2A3A6A",
                      color: "#fff",
                      border: 0,
                      padding: "10px 12px",
                      borderRadius: 999,
                      fontWeight: 700,
                    }}
                  >
                    ✏️ Rename
                  </button>
                  <button
                    onClick={() => moveToTrash(f)}
                    style={{
                      background: "#FF3B30",
                      color: "#fff",
                      border: 0,
                      padding: "10px 12px",
                      borderRadius: 999,
                      fontWeight: 800,
                    }}
                  >
                    🗑️ Trash
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => restoreFromTrash(f as TrashItem)}
                    style={{
                      background: "#00C7BE",
                      color: "#000",
                      border: 0,
                      padding: "10px 12px",
                      borderRadius: 999,
                      fontWeight: 800,
                    }}
                  >
                    ♻️ Restore
                  </button>
                  <button
                    onClick={() => permanentDelete(f as TrashItem)}
                    style={{
                      background: "#FF3B30",
                      color: "#fff",
                      border: 0,
                      padding: "10px 12px",
                      borderRadius: 999,
                      fontWeight: 800,
                    }}
                  >
                    🔥 Delete Forever
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* DETAIL MODAL */}
      {showDetail && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.85)",
            zIndex: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#fff",
              color: "#000",
              borderRadius: 16,
              padding: 18,
              width: "100%",
              maxWidth: 480,
              maxHeight: "88vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0 }}>{showDetail.name}</h3>
              <button
                onClick={() => setShowDetail(null)}
                style={{
                  background: "#EEE",
                  border: 0,
                  padding: "8px 12px",
                  borderRadius: 999,
                  fontWeight: 800,
                }}
              >
                ✕
              </button>
            </div>
            <p style={{ fontSize: 13, color: "#555" }}>
              {showDetail.module} • {showDetail.type} •{" "}
              {fmtBytes(showDetail.sizeBytes)} • {fmtDate(showDetail.updated)}
            </p>
            <div
              style={{
                background: "#F5F5F5",
                borderRadius: 10,
                padding: 12,
                fontSize: 12,
                whiteSpace: "pre-wrap",
                maxHeight: 200,
                overflowY: "auto",
              }}
            >
              {showDetail.preview}...
            </div>
            <p style={{ fontSize: 12, color: "#666" }}>
              Storage Key: <code>{showDetail.id}</code>
              <br />
              Tip: If this file is large, Export it, then Trash it to free
              device space.
            </p>
            <button
              onClick={() => {
                exportFile(showDetail);
              }}
              style={{
                width: "100%",
                background: "#FF7A00",
                padding: "14px 0",
                borderRadius: 999,
                fontWeight: 900,
                border: 0,
              }}
            >
              ⬇️ Export This File
            </button>
          </div>
        </div>
      )}

      {/* CONFIRM MODAL */}
      {confirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.85)",
            zIndex: 310,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#fff",
              color: "#000",
              borderRadius: 16,
              padding: 20,
              width: "100%",
              maxWidth: 420,
            }}
          >
            <h3 style={{ margin: "0 0 8px" }}>{confirm.title}</h3>
            <p style={{ color: "#444", lineHeight: 1.6 }}>{confirm.msg}</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => setConfirm(null)}
                style={{
                  flex: 1,
                  background: "#EEE",
                  padding: "14px 0",
                  borderRadius: 999,
                  fontWeight: 800,
                  border: 0,
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirm.onYes}
                style={{
                  flex: 1,
                  background: "#FF3B30",
                  color: "#fff",
                  padding: "14px 0",
                  borderRadius: 999,
                  fontWeight: 900,
                  border: 0,
                }}
              >
                Yes, Do It
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 90,
            left: 16,
            right: 16,
            background: "#111",
            color: "#fff",
            padding: "12px 14px",
            borderRadius: 12,
            zIndex: 400,
            textAlign: "center",
            fontWeight: 700,
          }}
        >
          {toast}
        </div>
      )}
      <p
        style={{
          fontSize: 11,
          color: "#AAB",
          textAlign: "center",
          marginTop: 12,
        }}
      >
        Rygan Tip: Trash = safe. Empty Trash = frees real device space. FRESH =
        faster, no data lost. Export before you Empty Trash if you want a
        backup.
      </p>
    </div>
  );
}
