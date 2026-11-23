import { describe, expect, it } from "vitest";
import { filterPacinLogNotes, loadPacinLogNotes, savePacinLogNotes, PACIN_LOG_STORAGE_KEY } from "../client/src/pages/PacinLog";
import { readFileSync } from "node:fs";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");
const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
const pageSource = readFileSync(new URL("../client/src/pages/PacinLog.tsx", import.meta.url), "utf8");

const note = { id: "1", text: "Patched the signal", color: "#00d9ff", mood: { id: "focused", label: "FOCUSED", color: "#00d9ff", icon: "🎯" }, date: "today", day: "today" };

describe("PacinLog local-first contracts", () => {
  it("loads malformed archives safely and persists notes locally", () => {
    expect(loadPacinLogNotes({ getItem: () => "not-json" })).toEqual([]);
    let storedKey = "";
    let storedValue = "";
    expect(savePacinLogNotes([note], { setItem: (key, value) => { storedKey = key; storedValue = value; } })).toBe(true);
    expect(storedKey).toBe(PACIN_LOG_STORAGE_KEY);
    expect(JSON.parse(storedValue)[0].text).toBe("Patched the signal");
  });

  it("filters by note text or mood label without mutating the archive", () => {
    expect(filterPacinLogNotes([note], "signal")).toHaveLength(1);
    expect(filterPacinLogNotes([note], "focused")).toHaveLength(1);
    expect(filterPacinLogNotes([note], "missing")).toHaveLength(0);
  });

  it("registers the offline journal route, logo, and operator controls", () => {
    expect(appSource).toContain('path={"/log"}');
    expect(hubSource).toContain('name: "PacinLog"');
    expect(hubSource).toContain('route: "/log"');
    expect(hubSource).toContain("PACINLOG_LOGO");
    expect(constSource).toContain('PACINLOG_LOGO = "/manus-storage/102045_21630b65_89d62c8c.webp"');
    expect(pageSource).toContain("PacinLog // OPERATOR LOG");
    expect(pageSource).toContain("PACIN_LOG_STORAGE_KEY");
    expect(pageSource).toContain("ARCHIVE FRAGMENT");
    expect(pageSource).toContain("SECURITY");
  });
});
