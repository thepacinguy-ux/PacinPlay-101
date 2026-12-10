import { useEffect, useMemo, useState } from "react";
import { pacinConfirm } from "@/components/PacinModal";
import { ArrowLeft, Activity, Brain, ChevronRight, Clock3, Download, Flame, RefreshCw, Save, Target, UserRound } from "lucide-react";
import { Link } from "wouter";
import { buildKineticProgressReport, formatKineticProgressDownload, KINETIC_PROGRESS_TIMEFRAMES, summarizeOperatorRows, type ProgressTimeframe } from "@shared/kineticProgress";
import { readUserProfile, saveUserProfile, type UserProfile } from "@shared/userProfile";
import { playEcosystemSound, triggerHapticFeedback } from "@shared/leaderboardAndFeedback";

const formatClock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
const timeframeLabels: Record<ProgressTimeframe, string> = { day: "24H (DAY)", week: "7D (WEEK)", month: "30D (MONTH)", year: "365D (YEAR)" };

export default function KineticProgressReport() {
  const [profile, setProfile] = useState<UserProfile>(() => readUserProfile());
  const [operatorName, setOperatorName] = useState(() => readUserProfile().name);
  const [timeframe, setTimeframe] = useState<ProgressTimeframe>("week");
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [resetMessage, setResetMessage] = useState("");

  useEffect(() => {
    const startedAt = Date.now();
    const interval = window.setInterval(() => setSessionSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const activeRows = KINETIC_PROGRESS_TIMEFRAMES[timeframe];
  const summary = useMemo(() => summarizeOperatorRows(activeRows), [activeRows]);
  const report = useMemo(() => buildKineticProgressReport(undefined, Math.floor(sessionSeconds / 60)), [sessionSeconds]);
  const saveIdentity = () => {
    const nextName = operatorName.trim();
    if (!nextName) return;
    const nextProfile = { ...profile, name: nextName };
    saveUserProfile(nextProfile);
    setProfile(nextProfile);
    setOperatorName(nextProfile.name);
    playEcosystemSound("success");
    triggerHapticFeedback("success");
  };

  const downloadReport = () => {
    const content = formatKineticProgressDownload(report, operatorName, timeframe, activeRows);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `pacinplay-operator-metrics-${timeframe}-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    playEcosystemSound("click");
    triggerHapticFeedback("light");
  };

  const resetMetrics = () => {
    void pacinConfirm("This will wipe the local Operator identity and reset this session timer.", "Delete this item?").then((accepted) => {
      if (!accepted) return;
    window.localStorage.removeItem("pacinplay:user-profile:v1");
    const nextProfile = readUserProfile();
    setProfile(nextProfile);
    setOperatorName(nextProfile.name);
    setSessionSeconds(0);
    setResetMessage("System wiped. Local tracker reset.");
    window.setTimeout(() => setResetMessage(""), 2400);
    playEcosystemSound("click");
    triggerHapticFeedback("light");
    });
  };

  return (
    <main className="progress-shell progress-metrics-shell">
      <header className="progress-topbar">
        <Link href="/" className="progress-back"><ArrowLeft size={15} /> Main Menu</Link>
        <div className="progress-brand"><Activity size={16} /> OPERATOR <span>METRICS</span></div>
        <div className="progress-status"><span className="status-dot" /> SYSTEM LOG READY</div>
      </header>

      <section className="progress-hero">
        <div className="progress-kicker"><Target size={14} /> OPERATOR METRICS PROTOCOL</div>
        <h1>Performance<br /><strong>tracking.</strong></h1>
        <p>Review local session time, module deployments, success and failure counts, and reflective training commentary. These values are for personal gamification and are not medical measurements.</p>
      </section>

      <section className="progress-identity progress-panel">
        <div className="progress-identity-copy"><UserRound size={18} /><div><span className="progress-label">Operator designation</span><small>Saved locally on this device</small></div></div>
        <input aria-label="Operator designation" autoComplete="nickname" value={operatorName} onChange={(event) => setOperatorName(event.target.value)} onBlur={() => operatorName.trim() && saveIdentity()} placeholder="Enter Operator Name…" />
        <button type="button" className="progress-metric-btn" onClick={saveIdentity}><Save size={15} /> Save identity</button>
      </section>

      <section className="progress-stats-grid">
        <article className="progress-stat-box"><span>Session duration</span><strong>{formatClock(sessionSeconds)}</strong></article>
        <article className="progress-stat-box"><span>Total uptime · {timeframe}</span><strong>{summary.activeMinutes >= 60 ? `${Math.floor(summary.activeMinutes / 60)}h ${summary.activeMinutes % 60}m` : `${summary.activeMinutes}m`}</strong></article>
        <article className="progress-stat-box progress-stat-gold"><span>Est. calories burned</span><strong>{report.estimatedEnergyKcal} <small>kcal</small></strong><em>Non-medical estimate · 1.8 kcal/min</em></article>
        <article className="progress-stat-box"><span>Global success rate</span><strong>{summary.successRate}%</strong></article>
      </section>

      <section className="progress-panel progress-log-panel">
        <div className="progress-section-heading"><div><span className="progress-label">01 · Operational log</span><h2>Module engagement</h2></div><Clock3 size={22} /></div>
        <p className="progress-muted">Select a timeframe to review deployments, duration, success, and failure counts.</p>
        <div className="progress-timeframe-tabs" role="tablist" aria-label="Progress report timeframe">{(Object.keys(timeframeLabels) as ProgressTimeframe[]).map((period) => <button key={period} type="button" role="tab" aria-selected={timeframe === period} className={timeframe === period ? "active" : ""} onClick={() => { setTimeframe(period); playEcosystemSound("click"); triggerHapticFeedback("light"); }}>{timeframeLabels[period]}</button>)}</div>
        <div className="progress-table-wrap"><table className="progress-table progress-operator-table"><thead><tr><th>Module</th><th>Deployments</th><th>Duration</th><th>Success</th><th>Fail</th></tr></thead><tbody>{activeRows.map((row) => <tr key={row.name}><th scope="row">{row.name}</th><td>{row.count}</td><td>{row.time}</td><td className="success-cell">{row.pass}</td><td className="fail-cell">{row.fail}</td></tr>)}</tbody></table></div>
        <div className="progress-total"><span>{timeframeLabels[timeframe]} deployments</span><strong>{summary.deployments}</strong></div>
      </section>

      <section className="progress-panel progress-diagnostics"><div className="progress-section-heading"><div><span className="progress-label">02 · Synaptic diagnostics</span><h2>What you rehearsed</h2></div><Brain size={22} /></div><div className="progress-metric-grid">{report.metrics.map((metric, index) => <article key={metric.title}><span className="progress-metric-index">0{index + 1}</span><h3>{metric.title}</h3><p>{metric.detail}</p></article>)}</div></section>

      <section className="progress-panel"><div className="progress-section-heading"><div><span className="progress-label">03 · Biological cost</span><h2>Exertion signal</h2></div><Flame size={22} /></div><p className="progress-muted">{report.disclaimer}</p><div className="progress-calories"><span>Illustrative cognitive-effort estimate</span><strong>{report.estimatedEnergyKcal} <small>kcal</small></strong></div></section>

      <section className="progress-panel progress-directive"><div className="progress-affirmation">&gt; Operator {operatorName || "UNKNOWN"}. The metrics perimeter is active.</div><div className="progress-directive-box"><span className="progress-label">TACTICAL DIRECTIVE</span><p>{report.directive}</p></div><div className="progress-action-bar"><button type="button" className="progress-download" onClick={downloadReport}><Download size={16} /> Request text dossier</button><button type="button" className="progress-reset" onClick={resetMetrics}><RefreshCw size={15} /> Hard reset data</button></div>{resetMessage && <div className="progress-reset-message" role="status">{resetMessage}</div>}<Link href="/" className="progress-return">Return to Main Menu <ChevronRight size={15} /></Link></section>

      <footer className="progress-footer">PacinPlay · Operator Metrics & Kinetic Progress Report · Reflective training feedback, not medical advice</footer>
    </main>
  );
}
