export type ProgressTimeRow = { module: string; today: string; week: string; month: string; year: string };
export type ProgressMetric = { title: string; detail: string };
export type ProgressTimeframe = "day" | "week" | "month" | "year";
export type OperatorModuleRow = { name: string; count: number; time: string; pass: number; fail: number };

export const KINETIC_PROGRESS_ROWS: ProgressTimeRow[] = [
  { module: "PacinRally", today: "0:15", week: "1:30", month: "4:45", year: "12:10" },
  { module: "PacinChess", today: "0:45", week: "3:15", month: "10:20", year: "45:00" },
  { module: "PacinGrid", today: "0:05", week: "0:20", month: "1:15", year: "5:30" },
  { module: "PacinPoker", today: "1:10", week: "2:45", month: "8:00", year: "24:15" },
];

export const KINETIC_PROGRESS_TIMEFRAMES: Record<ProgressTimeframe, OperatorModuleRow[]> = {
  day: [
    { name: "PacinPath", count: 3, time: "12m", pass: 2, fail: 1 },
    { name: "PacinPong", count: 5, time: "15m", pass: 3, fail: 2 },
  ],
  week: [
    { name: "PacinPath", count: 12, time: "45m", pass: 8, fail: 4 },
    { name: "PacinPong", count: 20, time: "1h 10m", pass: 12, fail: 8 },
    { name: "PacinYard", count: 8, time: "2h 30m", pass: 5, fail: 3 },
  ],
  month: [
    { name: "PacinPath", count: 45, time: "3h 20m", pass: 30, fail: 15 },
    { name: "PacinPong", count: 80, time: "5h", pass: 45, fail: 35 },
    { name: "PacinYard", count: 30, time: "12h", pass: 18, fail: 12 },
    { name: "PacinPets", count: 30, time: "4h", pass: 30, fail: 0 },
  ],
  year: [{ name: "All Modules Combined", count: 1240, time: "42.5h", pass: 843, fail: 397 }],
};

export const KINETIC_PROGRESS_METRICS: ProgressMetric[] = [
  { title: "Reaction practice", detail: "Short, repeated decisions can help you rehearse faster response selection. This is a training observation, not a clinical measurement." },
  { title: "Pattern practice", detail: "Navigating boards and cards gives you structured opportunities to notice relationships, sequences, and changing conditions." },
  { title: "Pacing practice", detail: "Alternating effort with deliberate resets can support a more intentional approach to demanding tasks." },
];

export const KINETIC_PROGRESS_DIRECTIVE = "Deploy PacinRiposte next to rehearse rapid response selection, or run Kinetic Arbitrage to practice planning and resource management under changing conditions.";
export const KINETIC_PROGRESS_DISCLAIMER = "Illustrative activity summary only. Energy figures are non-medical gamification estimates, not a measure of calories burned or health status.";
export const OPERATOR_CALORIE_RATE = 1.8;

const parseDuration = (value: string) => {
  const hours = Number(value.match(/(\d+(?:\.\d+)?)h/)?.[1] ?? 0);
  const minutes = Number(value.match(/(\d+)m/)?.[1] ?? 0);
  return Math.round(hours * 60 + minutes);
};

export function buildKineticProgressReport(rows: ProgressTimeRow[] = KINETIC_PROGRESS_ROWS, sessionMinutes = 0) {
  const todayMinutes = rows.reduce((total, row) => { const [hours, minutes] = row.today.split(":").map(Number); return total + hours * 60 + minutes; }, 0);
  const activeMinutes = todayMinutes + sessionMinutes;
  return {
    rows,
    todayMinutes,
    sessionMinutes,
    activeMinutes,
    estimatedEnergyKcal: Math.floor(activeMinutes * OPERATOR_CALORIE_RATE),
    metrics: KINETIC_PROGRESS_METRICS,
    directive: KINETIC_PROGRESS_DIRECTIVE,
    disclaimer: KINETIC_PROGRESS_DISCLAIMER,
  };
}

export function summarizeOperatorRows(rows: OperatorModuleRow[]) {
  const deployments = rows.reduce((total, row) => total + row.count, 0);
  const successes = rows.reduce((total, row) => total + row.pass, 0);
  const failures = rows.reduce((total, row) => total + row.fail, 0);
  const activeMinutes = rows.reduce((total, row) => total + parseDuration(row.time), 0);
  return { deployments, successes, failures, activeMinutes, successRate: deployments ? Math.round((successes / (successes + failures)) * 100) : 0 };
}

export function formatKineticProgressDownload(report = buildKineticProgressReport(), operatorName = "UNKNOWN", timeframe: ProgressTimeframe = "week", rows: OperatorModuleRow[] = KINETIC_PROGRESS_TIMEFRAMES[timeframe]) {
  const rowLines = report.rows.map((row) => `${row.module}: today ${row.today} | week ${row.week} | month ${row.month} | year ${row.year}`).join("\n");
  const moduleLines = rows.map((row) => `${row.name}: deployments ${row.count} | duration ${row.time} | success ${row.pass} | fail ${row.fail}`).join("\n");
  const metricLines = report.metrics.map((metric) => `- ${metric.title}: ${metric.detail}`).join("\n");
  return [
    "PacinGame — Kinetic Progress Report",
    "Operator Metrics Protocol",
    `Operator designation: ${operatorName || "UNKNOWN"}`,
    `Timeframe: ${timeframe.toUpperCase()}`,
    "Reflective training feedback, not medical advice.",
    "",
    `Session duration: ${Math.floor(report.sessionMinutes / 60)}h ${report.sessionMinutes % 60}m`,
    `Today’s total practice: ${Math.floor(report.todayMinutes / 60)}h ${report.todayMinutes % 60}m`,
    `Illustrative cognitive-effort estimate: ${report.estimatedEnergyKcal} kcal`,
    "",
    "Module deployments",
    moduleLines,
    "",
    "Session times",
    rowLines,
    "",
    "Neurocognitive practice commentary",
    metricLines,
    "",
    report.disclaimer,
    `Tactical directive: ${report.directive}`,
  ].join("\n");
}
