import { describe, expect, it } from "vitest";
import { aggregateTrackEntries, loadTrackEntries, saveTrackEntries } from "../client/src/pages/PacinTrack";
import { readFileSync } from "node:fs";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const pageSource = readFileSync(new URL("../client/src/pages/PacinTrack.tsx", import.meta.url), "utf8");

describe("PacinTrack local-first contracts", () => {
  it("loads malformed storage safely and persists entries locally", () => {
    expect(loadTrackEntries({ getItem: () => "not-json" })).toEqual([]);
    let stored = "";
    const entry = { id: "track-1", date: "2026-09-18", bookingsClient: "B1", clientName: "Client", sessionType: "Field", status: "Complete", mileage: 10, travelTime: 20, workHours: 2, breakHours: 0, notes: "", drawingDataUri: null };
    expect(saveTrackEntries({ setItem: (_key, value) => { stored = value; } }, [entry])).toBe(true);
    expect(JSON.parse(stored)[0].id).toBe("track-1");
  });
  it("aggregates weekly and monthly mileage and hours", () => {
    const totals = aggregateTrackEntries([
      { id: "a", date: "2026-09-18", mileage: 10, workHours: 2 } as never,
      { id: "b", date: "2026-09-12", mileage: 5, workHours: 1 } as never,
    ], new Date("2026-09-18T12:00:00"));
    expect(totals.monthlyMileage).toBe(15);
    expect(totals.monthlyHours).toBe(3);
    expect(totals.weeklyMileage).toBe(15);
    expect(totals.weeklyHours).toBe(3);
  });
  it("registers the module and its local-first report controls", () => {
    expect(appSource).toContain('path={"/track"}');
    expect(hubSource).toContain('name: "PacinTrack"');
    expect(hubSource).toContain('route: "/track"');
    expect(hubSource).toContain("PACINTRACK_LOGO");
    expect(pageSource).toContain("pacintrack_data");
    expect(pageSource).toContain("VIRTUAL POST-IT");
    expect(pageSource).toContain("Generate Report");
    expect(pageSource).toContain("PacinTrack Operator Report");
  });
});
