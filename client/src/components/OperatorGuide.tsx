import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { PACIN_MODULES_FULL, PACIN_MASTER_MODULE_COUNT } from "@shared/pacinMasterRegistry";
import { PACIN_SHELL_MODULES } from "@/data/pacinPlayShellCatalogue";

type Props = { moduleId?: string };

export default function OperatorGuide({ moduleId }: Props) {
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();
  const standaloneGuide = moduleId === "PacinWave" ? {
    n: 18,
    cat: "CREATIVITY & AUDIO",
    title: "PacinWave",
    desc: "4-track voice recorder with movable, nameable, collapsible tracks, overdub recording, USB mic/mixer support, headphone cue monitoring, and WAV/MP3 export with basic vocal FX. PacinWave is a standalone upgrade.",
    op: "Create songs by layering beatbox, vocals, harmony, and instruments. Use Track 1 for a beatbox bed, then play it in headphones while singing Track 2.",
    edu: "Teaches multitrack recording, timing, overdub workflow, headphone monitoring, and vocal production.",
    par: "Encourages creative expression and builds confidence through voice layering and low-pressure iteration.",
    impact: "Supports music creation skills, independent audio production, and expressive communication.",
    use: "Beatbox bed + main vocal + harmony + ad-libs, podcast layers, or song demos."
  } : moduleId === "PacinJack" ? {
    n: 66,
    cat: "CARD TABLE",
    title: "PacinJack",
    desc: "Seven-seat blackjack table with six rulesets, Home/Casino modes, independent wagers, configurable home seats, five card designs, and play chips only. No money and no cash value.",
    op: "Choose a mode, tap an empty seat to sit, set your play-chip bet, then deal. Each seat resolves independently and the dealer acts last.",
    edu: "Practice probability, expected value, turn order, rules comparison, and independent decision making through simulated play.",
    par: "Clear simulated-play boundaries: no purchases, no money, no cash value, and no financial wagering.",
    impact: "Builds table awareness, decision control, number sense, and calm turn-taking.",
    use: "Use Home Mode for 3/5/7/9 seats and house rules, or Casino Mode for the standard seven-seat table."
  } : moduleId === "PacinKing" ? {
    n: 64,
    cat: "CARD TABLE",
    title: "PacinKing",
    desc: "Texas Hold'em learning table with Casino Room, Home Game, and Filthy Garage environments. Separate rules, betting, and table-mode controls let the operator practice player-vs-player decisions without real money.",
    op: "Choose your room, seat Virtual Opponents, and make clean decisions one street at a time. Play chips are points only.",
    edu: "Teaches hand evaluation, probability, expected value, table position, turn order, bankroll discipline, and rules comparison across Hold'em, Omaha, and Pineapple.",
    par: "Simulated play only. No cash value, no purchases, and no prizes. Built-in reminders encourage breaks and responsible play.",
    impact: "Supports strategic thinking, decision confidence, emotional regulation, and social table awareness.",
    use: "Short strategy lesson, family pass-and-play, Virtual Opponent practice, or a garage-style tournament with a trophy-only finish."
  } : undefined;
  const entry = moduleId ? (PACIN_MODULES_FULL[moduleId as keyof typeof PACIN_MODULES_FULL] ?? standaloneGuide) : undefined;
  const guideLabel = PacinGuideLabel(entry, moduleId);
  const aggregateGuide = !moduleId || moduleId === "PacinARK";
  const categories = useMemo(() => Array.from(new Set(Object.values(PACIN_MODULES_FULL).map((item) => item.cat))), []);

  return (
    <section className="operator-guide" aria-label="Operator Guide">
      <button type="button" className="operator-guide-toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span>Operator Guide</span>
        <span className="operator-guide-count">{guideLabel}</span>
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
              <h2>64-module Operator Catalogue</h2>
              <p>Browse the complete offline module guide, including operator, educator, parent, positive-impact, and suggested-use notes.</p>
            </article>
          )}
              <div className="operator-guide-actions">
            {entry && (entry.title === "PacinJack" || entry.title === "PacinWave" || entry.title === "PacinKing") && <button type="button" onClick={() => navigate(entry.title === "PacinJack" ? "/pacinjack" : entry.title === "PacinWave" ? "/wave" : "/pacinking")}>OPEN {entry.title.toUpperCase()}</button>}
            <button type="button" onClick={() => navigate("/ark#missions")}>OPEN FULL MISSIONS CATALOGUE</button>
          </div>
          <details className="operator-guide-catalogue">
            <summary>{aggregateGuide ? "Browse full module catalogue" : `Browse all ${guideLabel} Missions`}</summary>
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

function formatGuideCategory(category: string) {
  return category
    .toLowerCase()
    .replace(/\b\w/g, character => character.toUpperCase());
}

function PacinGuideLabel(entry: { title: string; cat: string; n: number } | undefined, moduleId?: string) {
  if (moduleId === "PacinARK") return `PacinPlay · Master Catalogue (${PACIN_MASTER_MODULE_COUNT} modules)`;
  if (!entry && moduleId === "PacinPummell") return "PacinPummell · Arcade · nested in PacinDrop";
  if (!entry && moduleId) {
    const shellIndex = PACIN_SHELL_MODULES.findIndex(module => module.name === moduleId);
    const shellModule = shellIndex >= 0 ? PACIN_SHELL_MODULES[shellIndex] : undefined;
    if (shellModule) {
      const category = shellModule.primaryCategory.replace(/(^|-)(\w)/g, (_match, _separator, character) => character.toUpperCase()).replace(/-/g, " ");
      return `${shellModule.name} · ${category} #${shellIndex + 1}`;
    }
    return `${moduleId} · Module`;
  }
  if (!entry) return `PacinPlay · Master Catalogue (${PACIN_MASTER_MODULE_COUNT} modules)`;
  const record = PACIN_MODULES_FULL[entry.title as keyof typeof PACIN_MODULES_FULL];
  return `${record?.title ?? entry.title} · ${formatGuideCategory(record?.cat ?? entry.cat)} #${record?.n ?? entry.n}`;
}
