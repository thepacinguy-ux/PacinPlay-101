import { useEffect, useState } from "react";
import { PacinTrackStore, type SessionRecord } from "@/lib/pacinTrackStore";

export function PacinTrackDashboard() {
  const [history, setHistory] = useState<SessionRecord[]>([]);
  const [metrics, setMetrics] = useState<ReturnType<typeof PacinTrackStore.getMetrics> | null>(null);

  const refresh = () => {
    setHistory(PacinTrackStore.getAll());
    setMetrics(PacinTrackStore.getMetrics());
  };

  useEffect(() => { refresh(); }, []);
  if (!metrics) return null;

  return (
    <section className="pacin-pulse-track-dashboard rounded-2xl border border-emerald-900/60 bg-[#0B1E16] p-4 text-white sm:p-5" aria-label="PacinTrack photobiomodulation metrics">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div><h2 className="text-base font-bold text-orange-300">PACINTRACK · Operator Metrics</h2><p className="mt-1 text-[10px] text-white/50">Local session history stays on this device.</p></div>
        <button type="button" onClick={refresh} className="rounded-lg border border-white/15 px-3 py-2 text-[10px] font-bold text-emerald-200">Refresh</button>
      </div>
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[{ value: metrics.totalSessions, label: "Sessions" }, { value: `${metrics.totalMinutes}m`, label: "Total Time" }, { value: `${metrics.avgCompletion}%`, label: "Avg Completion" }, { value: `${metrics.streak} day${metrics.streak === 1 ? "" : "s"}`, label: "Streak" }].map((metric) => <div key={metric.label} className="rounded-xl bg-black/40 p-3"><div className="text-xl font-bold">{metric.value}</div><div className="text-[10px] text-white/50">{metric.label}</div></div>)}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {metrics.byWavelength.map((wavelength) => <span key={wavelength.nm} className="rounded-full bg-red-900/30 px-2 py-1 text-[10px] text-red-100/80">{wavelength.nm}nm: {wavelength.count}x · {wavelength.minutes}m</span>)}
      </div>
      <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
        {history.length ? history.map((record) => <div key={record.id} className="flex items-center justify-between gap-3 rounded-lg bg-white/5 p-2 text-[11px]"><span>{new Date(record.timestamp).toLocaleDateString()} · {record.wavelength}nm · {record.mode}</span><span className={record.completed ? "text-green-400" : "text-yellow-400"}>{record.completionRate}%</span></div>) : <p className="rounded-lg bg-white/5 p-3 text-xs text-white/50">No photobiomodulation sessions logged yet.</p>}
      </div>
    </section>
  );
}
