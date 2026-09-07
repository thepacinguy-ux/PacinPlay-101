export type PacinPetAction = "feed" | "play" | "clean" | "heal" | "custom" | "train" | "deploy" | "dream";
export type PacinPetTrick = "dance" | "purge" | "dash" | "echo" | "roll" | "jump" | "spin" | "scare" | "slap";

export type PacinPetStats = { energy: number; mood: number; hygiene: number; kinetic: number; health: number; capital: number; hunger?: number; stink?: number };
export type PacinPetState = { name: string; stats: PacinPetStats; chat: string; log: string[]; animation: "idle" | PacinPetTrick; theme: string; ageHours?: number; bond?: number; xp?: number; lvl?: number; feeds?: number; plays?: number };

const clamp = (value: number) => Math.max(0, Math.min(100, value));
const logEntry = (state: PacinPetState, entry: string): string[] => [`> ${entry}`, ...state.log].slice(0, 8);
const progress = (state: PacinPetState, bondGain = 0, xpGain = 0) => ({ ageHours: (state.ageHours ?? 0) + 0.25, bond: (state.bond ?? 0) + bondGain, xp: (state.xp ?? 0) + xpGain, lvl: Math.max(1, Math.floor(((state.xp ?? 0) + xpGain) / 50) + 1) });

export const PACINPET_ACTIONS: ReadonlyArray<{ key: PacinPetAction; label: string; color: string }> = [
  { key: "feed", label: "Feed", color: "green" }, { key: "play", label: "Nurture / Play", color: "gold" }, { key: "clean", label: "Hygiene", color: "cyan" }, { key: "heal", label: "Med-Patch", color: "red" }, { key: "custom", label: "Cosmetics", color: "magenta" }, { key: "train", label: "Kinetic Calibration", color: "orange" }, { key: "deploy", label: "Capital Scavenge", color: "maroon" }, { key: "dream", label: "Dream Sync", color: "purple" },
];

export const PACINPET_TRICKS: ReadonlyArray<{ key: PacinPetTrick; label: string; category: "core" | "supplied" }> = [
  { key: "dance", label: "Caribbean Step", category: "core" }, { key: "purge", label: "Sludge Purge", category: "core" }, { key: "dash", label: "Riposte Dash", category: "core" }, { key: "echo", label: "Echo Protocol", category: "core" },
  { key: "roll", label: "Roll Over", category: "supplied" }, { key: "jump", label: "High Jump", category: "supplied" }, { key: "spin", label: "Spin", category: "supplied" }, { key: "scare", label: "Scare", category: "supplied" }, { key: "slap", label: "Mallet Slap", category: "supplied" },
];

export function createPacinPetState(): PacinPetState { return { name: "NEON-ANANSI", stats: { energy: 80, mood: 80, hygiene: 80, kinetic: 80, health: 100, capital: 0, hunger: 90, stink: 0 }, chat: "Awaiting orders.", log: ["> PACINPET MATRIX INITIALIZED."], animation: "idle", theme: "The Weaver's Dub", ageHours: 0, bond: 0, xp: 0, lvl: 1, feeds: 0, plays: 0 }; }

export function renamePacinPet(state: PacinPetState, name: string): PacinPetState { const nextName = name.trim().slice(0, 24).toUpperCase(); return { ...state, name: nextName, chat: nextName ? "Designation accepted." : "Designation pending.", log: nextName ? logEntry(state, `PET CLASSIFICATION UPDATED TO: ${nextName}`) : state.log }; }

export function applyPacinPetAction(state: PacinPetState, action: PacinPetAction): PacinPetState {
  const next = { ...state, stats: { ...state.stats, hunger: state.stats.hunger ?? 90, stink: state.stats.stink ?? 0 }, animation: "idle" as const, ...progress(state) };
  switch (action) {
    case "feed": next.stats.energy = clamp(next.stats.energy + 20); next.stats.hunger = clamp((state.stats.hunger ?? 90) + 35); next.stats.mood = clamp(next.stats.mood + 5); next.bond = (state.bond ?? 0) + 2; next.xp = (state.xp ?? 0) + 10; next.feeds = (state.feeds ?? 0) + 1; next.chat = "Energy grid replenished. Yum."; next.log = logEntry(state, `${state.name} FED. HUNGER +35 · ENG +20.`); break;
    case "play": next.stats.mood = clamp(next.stats.mood + 20); next.stats.energy = clamp(next.stats.energy - 5); next.stats.hunger = clamp((state.stats.hunger ?? 90) - 8); next.bond = (state.bond ?? 0) + 3; next.xp = (state.xp ?? 0) + 15; next.plays = (state.plays ?? 0) + 1; next.chat = "Nurture loop engaged."; next.log = logEntry(state, "NURTURE PROTOCOL SECURED. MOOD +20."); break;
    case "clean": next.stats.hygiene = 100; next.stats.stink = 0; next.bond = (state.bond ?? 0) + 1; next.xp = (state.xp ?? 0) + 5; next.chat = "Chassis scrubbed. Sludge removed."; next.log = logEntry(state, "HYGIENE MAINTAINED. STINK RESET TO 0."); break;
    case "heal": next.stats.health = 100; next.bond = (state.bond ?? 0) + 1; next.xp = (state.xp ?? 0) + 5; next.chat = "Diagnostics optimal."; next.log = logEntry(state, "MED-PATCH APPLIED. HP RESET TO 100."); break;
    case "custom": next.theme = next.theme === "The Weaver's Dub" ? "Neon Yard Bounce" : "The Weaver's Dub"; next.stats.mood = clamp(next.stats.mood + 6); next.bond = (state.bond ?? 0) + 1; next.xp = (state.xp ?? 0) + 4; next.chat = "Aesthetics updated."; next.log = logEntry(state, `COSMETICS ALTERED. SIGNATURE: ${next.theme}.`); break;
    case "train": next.stats.kinetic = clamp(next.stats.kinetic + 30); next.bond = (state.bond ?? 0) + 4; next.xp = (state.xp ?? 0) + 20; next.chat = "Reflexes calibrated. Sharp."; next.log = logEntry(state, "KINETIC CALIBRATION EXECUTED. KIN +30."); break;
    case "deploy": next.stats.energy = clamp(next.stats.energy - 20); next.stats.capital += 5; next.bond = (state.bond ?? 0) + 1; next.xp = (state.xp ?? 0) + 12; next.chat = "Scavenging the perimeter... +5 Kinetic Capital."; next.log = logEntry(state, `${state.name} DEPLOYED. CAPITAL +5.`); break;
    case "dream": next.stats.energy = clamp(next.stats.energy + 25); next.stats.mood = clamp(next.stats.mood + 8); next.bond = (state.bond ?? 0) + 2; next.xp = (state.xp ?? 0) + 8; next.chat = "Dream Sync complete. Quiet systems restored."; next.log = logEntry(state, "DREAM SYNC EXECUTED. ENERGY RESTORED."); break;
  }
  next.lvl = Math.max(1, Math.floor((next.xp ?? 0) / 50) + 1); return next;
}

export function applyPacinPetTrick(state: PacinPetState, trick: PacinPetTrick): PacinPetState { const next = { ...state, stats: { ...state.stats, energy: clamp(state.stats.energy - 5), hunger: clamp((state.stats.hunger ?? 90) - 3), stink: state.stats.stink ?? 0 }, animation: trick, ageHours: (state.ageHours ?? 0) + 0.25, xp: (state.xp ?? 0) + 5, bond: (state.bond ?? 0) + 1 }; const messages: Record<PacinPetTrick, string> = { dance: "Caribbean step active.", purge: "Sludge purged from matrix.", dash: "Kinetic ricochet.", echo: `Operator, I am ${state.name}. We hold the line.`, roll: "Did a roll. Core alignment stable.", jump: "High jump complete. Energy spike.", spin: "Spin sequence complete.", scare: "BOO! Threat response successful.", slap: "Mallet slap registered. Kinetic fun online." }; return { ...next, chat: messages[trick], log: logEntry(state, `${trick.toUpperCase()} TRICK EXECUTED.`), lvl: Math.max(1, Math.floor((next.xp ?? 0) / 50) + 1) }; }
