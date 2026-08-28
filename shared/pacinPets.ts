export type PacinPetAction = "feed" | "play" | "clean" | "heal" | "custom" | "train" | "deploy";
export type PacinPetTrick = "dance" | "purge" | "dash" | "echo";

export type PacinPetStats = { energy: number; mood: number; hygiene: number; kinetic: number; health: number; capital: number };
export type PacinPetState = { name: string; stats: PacinPetStats; chat: string; log: string[]; animation: "idle" | PacinPetTrick; theme: string };

const clamp = (value: number) => Math.max(0, Math.min(100, value));
const logEntry = (state: PacinPetState, entry: string): string[] => [`> ${entry}`, ...state.log].slice(0, 8);

export const PACINPET_ACTIONS: ReadonlyArray<{ key: PacinPetAction; label: string; color: string }> = [
  { key: "feed", label: "Feed", color: "green" },
  { key: "play", label: "Nurture / Play", color: "gold" },
  { key: "clean", label: "Hygiene", color: "cyan" },
  { key: "heal", label: "Med-Patch", color: "red" },
  { key: "custom", label: "Cosmetics", color: "magenta" },
  { key: "train", label: "Kinetic Calibration", color: "orange" },
  { key: "deploy", label: "Capital Scavenge", color: "maroon" },
];

export const PACINPET_TRICKS: ReadonlyArray<{ key: PacinPetTrick; label: string }> = [
  { key: "dance", label: "Caribbean Step" },
  { key: "purge", label: "Sludge Purge" },
  { key: "dash", label: "Riposte Dash" },
  { key: "echo", label: "Echo Protocol" },
];

export function createPacinPetState(): PacinPetState {
  return { name: "NEON-ANANSI", stats: { energy: 80, mood: 80, hygiene: 80, kinetic: 80, health: 100, capital: 0 }, chat: "Awaiting orders.", log: ["> PACINPET MATRIX INITIALIZED."], animation: "idle", theme: "The Weaver's Dub" };
}

export function renamePacinPet(state: PacinPetState, name: string): PacinPetState {
  const nextName = name.trim().slice(0, 24).toUpperCase() || "NEON-ANANSI";
  return { ...state, name: nextName, chat: "Designation accepted.", log: logEntry(state, `PET CLASSIFICATION UPDATED TO: ${nextName}`) };
}

export function applyPacinPetAction(state: PacinPetState, action: PacinPetAction): PacinPetState {
  const next = { ...state, stats: { ...state.stats }, animation: "idle" as const };
  switch (action) {
    case "feed": next.stats.energy = clamp(next.stats.energy + 20); next.chat = "Energy grid replenished."; next.log = logEntry(state, `${state.name} FED. ENG +20.`); break;
    case "play": next.stats.mood = clamp(next.stats.mood + 20); next.chat = "Nurture loop engaged."; next.log = logEntry(state, "NURTURE PROTOCOL SECURED. MOOD +20."); break;
    case "clean": next.stats.hygiene = 100; next.chat = "Chassis scrubbed. Sludge removed."; next.log = logEntry(state, "HYGIENE MAINTAINED. HYG RESET TO 100."); break;
    case "heal": next.stats.health = 100; next.chat = "Diagnostics optimal."; next.log = logEntry(state, "MED-PATCH APPLIED. HP RESET TO 100."); break;
    case "custom": next.theme = next.theme === "The Weaver's Dub" ? "Neon Yard Bounce" : "The Weaver's Dub"; next.chat = "Aesthetics updated."; next.log = logEntry(state, `COSMETICS ALTERED. SIGNATURE: ${next.theme}.`); break;
    case "train": next.stats.kinetic = clamp(next.stats.kinetic + 30); next.chat = "Reflexes calibrated. Sharp."; next.log = logEntry(state, "KINETIC CALIBRATION EXECUTED. KIN +30."); break;
    case "deploy": next.stats.energy = clamp(next.stats.energy - 20); next.stats.capital += 5; next.chat = "Scavenging the perimeter... +5 Kinetic Capital."; next.log = logEntry(state, `${state.name} DEPLOYED. CAPITAL +5.`); break;
  }
  return next;
}

export function applyPacinPetTrick(state: PacinPetState, trick: PacinPetTrick): PacinPetState {
  const next = { ...state, stats: { ...state.stats, energy: clamp(state.stats.energy - 5) }, animation: trick };
  const messages: Record<PacinPetTrick, string> = { dance: "Caribbean step active.", purge: "Sludge purged from matrix.", dash: "Kinetic ricochet.", echo: `Operator, I am ${state.name}. We hold the line.` };
  return { ...next, chat: messages[trick], log: logEntry(state, `${trick.toUpperCase()} TRICK EXECUTED.`) };
}
