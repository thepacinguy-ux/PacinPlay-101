import { ArrowLeft, Activity, Brain, ChevronRight, Clock3, Download, Flame, Target } from "lucide-react";
import { Link } from "wouter";
import { buildKineticProgressReport, formatKineticProgressDownload } from "@shared/kineticProgress";

export default function KineticProgressReport() {
  const report = buildKineticProgressReport();

  const downloadReport = () => {
    const blob = new Blob([formatKineticProgressDownload(report)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `pacingame-progress-report-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };
  return (
    <main className="progress-shell">
      <header className="progress-topbar">
        <Link href="/" className="progress-back"><ArrowLeft size={15} /> Main Grid</Link>
        <div className="progress-brand"><Activity size={16} /> PACINGAME <span>PROGRESS</span></div>
        <div className="progress-status"><span className="status-dot" /> AAR READY</div>
      </header>

      <section className="progress-hero">
        <div className="progress-kicker"><Target size={14} /> KINETIC AFTER-ACTION REPORT</div>
        <h1>Sovereign Operator<br /><strong>validated.</strong></h1>
        <p>Your activity summary is ready. Review the time you invested, the skills you rehearsed, and one practical next move. The cards below are reflective training feedback, not a medical assessment.</p>
      </section>

      <section className="progress-validation progress-panel"><div className="progress-validation-mark">&gt;</div><div><strong>BASELINE FORTIFIED.</strong><p>Exceptional kinetic discipline deployed today. Keep the next session focused and appropriately paced.</p></div><button type="button" className="progress-download" onClick={downloadReport}><Download size={16} /> Download report</button></section>

      <section className="progress-panel">
        <div className="progress-section-heading"><div><span className="progress-label">01 · Operational Log</span><h2>Module engagement</h2></div><Clock3 size={22} /></div>
        <p className="progress-muted">Illustrative activity summary · hours:minutes</p>
        <div className="progress-table-wrap"><table className="progress-table"><thead><tr><th>Module</th><th>Today</th><th>Week</th><th>Month</th><th>Year</th></tr></thead><tbody>{report.rows.map((row) => <tr key={row.module}><th scope="row">{row.module}</th><td className="progress-today">{row.today}</td><td>{row.week}</td><td>{row.month}</td><td>{row.year}</td></tr>)}</tbody></table></div>
        <div className="progress-total"><span>Today’s total practice</span><strong>{Math.floor(report.todayMinutes / 60)}h {report.todayMinutes % 60}m</strong></div>
      </section>

      <section className="progress-panel progress-diagnostics"><div className="progress-section-heading"><div><span className="progress-label">02 · Synaptic Diagnostics</span><h2>What you rehearsed</h2></div><Brain size={22} /></div><div className="progress-metric-grid">{report.metrics.map((metric, index) => <article key={metric.title}><span className="progress-metric-index">0{index + 1}</span><h3>{metric.title}</h3><p>{metric.detail}</p></article>)}</div></section>

      <section className="progress-panel"><div className="progress-section-heading"><div><span className="progress-label">03 · Biological Cost</span><h2>Exertion signal</h2></div><Flame size={22} /></div><p className="progress-muted">{report.disclaimer}</p><div className="progress-calories"><span>Illustrative cognitive-effort estimate</span><strong>{report.estimatedEnergyKcal} <small>kcal</small></strong></div></section>

      <section className="progress-panel progress-directive"><div className="progress-affirmation">&gt; The sludge has been cleared. Maintain the perimeter.</div><div className="progress-directive-box"><span className="progress-label">TACTICAL DIRECTIVE</span><p>{report.directive}</p></div><Link href="/" className="progress-return">Return to Main Grid <ChevronRight size={15} /></Link></section>

      <footer className="progress-footer">PacinGame · Kinetic Progress Report · Reflective training feedback, not medical advice</footer>
    </main>
  );
}
