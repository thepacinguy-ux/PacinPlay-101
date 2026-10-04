import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { PACIN_MODULES_FULL, PACIN_MASTER_MODULE_COUNT } from "@shared/pacinMasterRegistry";

type Props = { moduleId?: string };

export default function OperatorGuide({ moduleId }: Props) {
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();
  const entry = moduleId ? PACIN_MODULES_FULL[moduleId as keyof typeof PACIN_MODULES_FULL] : undefined;
  const categories = useMemo(() => Array.from(new Set(Object.values(PACIN_MODULES_FULL).map((item) => item.cat))), []);

  return (
    <section className="operator-guide" aria-label="Operator Guide">
      <button type="button" className="operator-guide-toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span>Operator Guide</span>
        <span className="operator-guide-count">{PacinGuideLabel(entry)} · {PACIN_MASTER_MODULE_COUNT} modules</span>
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="operator-guide-body">
          {entry ? (
            <article className="operator-guide-current">
              <div className="operator-guide-kicker">{entry.cat} · #{entry.n}</div>
              <h2>{entry.title}</h2>
              <p>{entry.desc}</p>
              <div className="operator-guide-grid">
                <div><b>Operator use</b><span>{entry.op}</span></div>
                <div><b>Learning value</b><span>{entry.edu}</span></div>
                <div><b>Wellbeing</b><span>{entry.par}</span></div>
                <div><b>Impact</b><span>{entry.impact}</span></div>
                <div><b>Suggested use</b><span>{entry.use}</span></div>
              </div>
            </article>
          ) : (
            <article className="operator-guide-current">
              <div className="operator-guide-kicker">PACINARK MASTER VAULT</div>
              <h2>57-module Operator Catalogue</h2>
              <p>Browse the complete offline module guide, including operator, educator, parent, positive-impact, and suggested-use notes.</p>
            </article>
          )}
          <div className="operator-guide-actions">
            <button type="button" onClick={() => navigate("/ark#missions")}>OPEN FULL MISSIONS CATALOGUE</button>
          </div>
          <details className="operator-guide-catalogue">
            <summary>Browse all {PacinGuideLabel(entry)} modules</summary>
            <div className="operator-guide-category-pills">{categories.map((category) => <span key={category}>{category}</span>)}</div>
            <div className="operator-guide-list">
              {Object.values(PACIN_MODULES_FULL).map((item) => (
                <div key={item.title} className="operator-guide-list-item"><b>#{item.n} {item.title}</b><span>{item.desc}</span></div>
              ))}
            </div>
          </details>
        </div>
      )}
    </section>
  );
}

function PacinGuideLabel(entry: { title: string } | undefined) {
  return entry?.title ?? "57-module master guide";
}
