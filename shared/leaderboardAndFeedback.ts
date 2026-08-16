export interface LeaderboardEntry {
  id: string;
  moduleName: string;
  playerName: string;
  scoreLabel: string;
  scoreValue: number;
  timestamp: number;
}

const LEADERBOARD_STORAGE_KEY = "pacingame:leaderboard:v1";
let memoryStore: LeaderboardEntry[] = [];

export function getLeaderboardEntries(): LeaderboardEntry[] {
  if (typeof window === "undefined") return memoryStore;
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return memoryStore;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : memoryStore;
  } catch {
    return memoryStore;
  }
}

export function recordLeaderboardEntry(entry: Omit<LeaderboardEntry, "id" | "timestamp">) {
  const newEntry: LeaderboardEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };
  memoryStore = [newEntry, ...memoryStore].slice(0, 50);
  if (typeof window === "undefined") return;
  try {
    const current = getLeaderboardEntries();
    const updated = [newEntry, ...current].slice(0, 50);
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // storage blocked
  }
}

export function triggerHapticFeedback(type: "light" | "medium" | "heavy" | "success" = "medium") {
  if (typeof window === "undefined") return;
  try {
    if (window.navigator && typeof window.navigator.vibrate === "function") {
      if (type === "light") window.navigator.vibrate(30);
      else if (type === "heavy") window.navigator.vibrate(90);
      else if (type === "success") window.navigator.vibrate([40, 50, 40]);
      else window.navigator.vibrate(50);
    }
  } catch {
    // vibration not allowed/supported
  }
}

export function playEcosystemSound(soundType: "click" | "success" | "drop" | "dice" | "win") {
  if (typeof window === "undefined") return;
  try {
    const enabled = localStorage.getItem("pacingame:sound") !== "false";
    if (!enabled) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (soundType === "click") {
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (soundType === "success" || soundType === "win") {
      [523.25, 659.25, 783.99].forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.setValueAtTime(f, now + idx * 0.08);
        g.gain.setValueAtTime(0.08, now + idx * 0.08);
        g.gain.linearRampToValueAtTime(0.01, now + idx * 0.08 + 0.15);
        o.start(now + idx * 0.08);
        o.stop(now + idx * 0.08 + 0.15);
      });
    } else {
      osc.frequency.setValueAtTime(320, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  } catch {
    // Audio blocked
  }
}
