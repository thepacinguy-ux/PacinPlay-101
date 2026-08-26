export type ProgressTimeRow = { module: string; today: string; week: string; month: string; year: string };
export type ProgressMetric = { title: string; detail: string };

export const KINETIC_PROGRESS_ROWS: ProgressTimeRow[] = [
  { module: "MyMy123", today: "0:15", week: "1:30", month: "4:45", year: "12:10" },
  { module: "PacingChess", today: "0:45", week: "3:15", month: "10:20", year: "45:00" },
  { module: "PacinGrid", today: "0:05", week: "0:20", month: "1:15", year: "5:30" },
  { module: "PacinPoker", today: "1:10", week: "2:45", month: "8:00", year: "24:15" },
];

export const KINETIC_PROGRESS_METRICS: ProgressMetric[] = [
  { title: "Reaction practice", detail: "Short, repeated decisions can help you rehearse faster response selection. This is a training observation, not a clinical measurement." },
  { title: "Pattern practice", detail: "Navigating boards and cards gives you structured opportunities to notice relationships, sequences, and changing conditions." },
  { title: "Pacing practice", detail: "Alternating effort with deliberate resets can support a more intentional approach to demanding tasks." },
];

export const KINETIC_PROGRESS_DIRECTIVE = "Deploy PacinRiposte next to rehearse rapid response selection, or run Kinetic Arbitrage to practice planning and resource management under changing conditions.";
export const KINETIC_PROGRESS_DISCLAIMER = "Illustrative activity summary only. Energy figures are non-medical gamification estimates, not a measure of calories burned or health status.";

export function buildKineticProgressReport(rows: ProgressTimeRow[] = KINETIC_PROGRESS_ROWS) {
  const todayMinutes = rows.reduce((total, row) => { const [hours, minutes] = row.today.split(":").map(Number); return total + hours * 60 + minutes; }, 0);
  return { rows, todayMinutes, estimatedEnergyKcal: 64, metrics: KINETIC_PROGRESS_METRICS, directive: KINETIC_PROGRESS_DIRECTIVE, disclaimer: KINETIC_PROGRESS_DISCLAIMER };
}
