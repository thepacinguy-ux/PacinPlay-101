import { describe, expect, it } from "vitest";
import { buildKineticProgressReport, formatKineticProgressDownload, KINETIC_PROGRESS_DIRECTIVE, KINETIC_PROGRESS_DISCLAIMER, KINETIC_PROGRESS_ROWS } from "@shared/kineticProgress";

describe("Kinetic Progress Report", () => {
  it("ships the requested illustrative activity rows", () => {
    const report = buildKineticProgressReport();
    expect(report.rows).toHaveLength(4);
    expect(report.rows.map((row) => row.module)).toEqual(["PacinRally", "PacinChess", "PacinGrid", "PacinPoker"]);
    expect(report.todayMinutes).toBe(135);
  });

  it("keeps the exertion number explicitly non-medical", () => {
    const report = buildKineticProgressReport();
    expect(report.estimatedEnergyKcal).toBe(243);
    expect(report.disclaimer.toLowerCase()).toContain("non-medical");
    expect(KINETIC_PROGRESS_DISCLAIMER).toContain("not a measure");
  });

  it("provides diagnostics and a practical directive", () => {
    const report = buildKineticProgressReport(KINETIC_PROGRESS_ROWS.slice(0, 2));
    expect(report.metrics).toHaveLength(3);
    expect(report.metrics.map((metric) => metric.title)).toEqual(["Reaction practice", "Pattern practice", "Pacing practice"]);
    expect(report.directive).toBe(KINETIC_PROGRESS_DIRECTIVE);
    expect(report.directive).toContain("PacinRiposte");
  });

  it("formats a local download with session times and commentary", () => {
    const content = formatKineticProgressDownload(buildKineticProgressReport());
    expect(content).toContain("PacinGame — Kinetic Progress Report");
    expect(content).toContain("Operator Metrics Protocol");
    expect(content).toContain("Today’s total practice: 2h 15m");
    expect(content).toContain("Neurocognitive practice commentary");
    expect(content).toContain("Reaction practice");
    expect(content).toContain("not a measure of calories burned");
  });

  it("supports deterministic custom rows for future local-storage wiring", () => {
    const report = buildKineticProgressReport([{ module: "Test Module", today: "2:05", week: "0:00", month: "0:00", year: "0:00" }]);
    expect(report.todayMinutes).toBe(125);
    expect(report.rows[0].module).toBe("Test Module");
  });
});
