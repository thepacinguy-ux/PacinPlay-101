import { PBM_LIBRARY } from "./photobiomodulationLibrary";

export type SessionRecord = {
  id: string;
  timestamp: number;
  presetId: string;
  wavelength: number;
  mode: string;
  intensity: number;
  durationSec: number;
  completedSec: number;
  completionRate: number;
  operatorNotes?: string;
  completed: boolean;
};

const KEY = "pacin_track_history_v4_3";

const canUseStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export class PacinTrackStore {
  static save(record: SessionRecord) {
    if (!canUseStorage()) return;
    const all = this.getAll();
    all.unshift(record);
    window.localStorage.setItem(KEY, JSON.stringify(all.slice(0, 200)));
  }

  static getAll(): SessionRecord[] {
    if (!canUseStorage()) return [];
    try {
      const parsed = JSON.parse(window.localStorage.getItem(KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  static getMetrics() {
    const all = this.getAll();
    const totalSessions = all.length;
    const totalMinutes = Math.round(all.reduce((sum, record) => sum + record.completedSec, 0) / 60);
    const avgCompletion = totalSessions ? Math.round(all.reduce((sum, record) => sum + record.completionRate, 0) / totalSessions) : 0;
    const byWavelength = PBM_LIBRARY.map((wavelength) => {
      const sessions = all.filter((record) => record.wavelength === wavelength.nm);
      return { nm: wavelength.nm, count: sessions.length, minutes: Math.round(sessions.reduce((sum, record) => sum + record.completedSec, 0) / 60) };
    });
    return { totalSessions, totalMinutes, avgCompletion, byWavelength, streak: this.calcStreak(all) };
  }

  private static calcStreak(all: SessionRecord[]) {
    if (!all.length) return 0;
    const days = Array.from(new Set(all.map((record) => new Date(record.timestamp).toDateString())))
      .map((day) => new Date(day).getTime())
      .sort((a, b) => b - a);
    let streak = 1;
    for (let index = 1; index < days.length; index += 1) {
      const diff = (days[index - 1] - days[index]) / 86400000;
      if (diff <= 1.5) streak += 1;
      else break;
    }
    return streak;
  }
}
