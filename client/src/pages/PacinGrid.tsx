import { useState, useEffect, useMemo } from "react";
import { ArrowLeft, RotateCcw, Grid3X3, Sparkles, Award, Clock, Activity, ShieldAlert } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { evaluatePacinGrid, PacinGridAI, type GridMark } from "@shared/miniGames";
import { generateWellnessReport, getRandomOperatorAffirmation, type TimePeriod } from "@shared/wellnessReporting";

const LOGO = "/manus-storage/pacingrid-logo_c9c95b98.jpg";
type Mark = GridMark;

export const PACINGRID_OPPONENTS = [
  { id: "jalisa_gee", name: "Jalisa Gee", subtitle: "The Trap Setter", difficulty: "Level 1 AI", desc: "Plays 'Hope Chess' — fast and loose, frequently ignoring imminent tactical threats." },
  { id: "demmy", name: "Demmy", subtitle: "The Fundamentalist", difficulty: "Level 2 AI", desc: "Reactionary fundamentalist. Takes immediate wins and blocks direct threats." },
  { id: "tee", name: "Tee", subtitle: "The Apex Aggressor", difficulty: "Level 3 AI", desc: "Driven by minimax calculation. Mathematically unbeatable; draws only." },
  { id: "aye_gee", name: "Aye Gee", subtitle: "The Romantic Attacker (Elite)", difficulty: "Level 4 AI", desc: "The highest-level romantic attacker. Combines deep minimax with aggressive center-control pressure." },
];

export default function PacinGrid() {
  const [, navigate] = useLocation();
  const [selectedOpponent, setSelectedOpponent] = useState(PACINGRID_OPPONENTS[0].id);
  const [board, setBoard] = useState<Array<Mark | null>>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>("X");
  const [winner, setWinner] = useState<Mark | "Gridlock" | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Match metrics tracking for wellness debrief
  const [startTime] = useState<number>(() => Date.now());
  const [matchEndedTime, setMatchEndedTime] = useState<number | null>(null);
  const [totalMoves, setTotalMoves] = useState<number>(0);
  const [wellnessModalOpen, setWellnessModalOpen] = useState<boolean>(false);
  const [wellnessPeriod, setWellnessPeriod] = useState<TimePeriod>("session");

  const opponent = PACINGRID_OPPONENTS.find((o) => o.id === selectedOpponent) || PACINGRID_OPPONENTS[0];

  useEffect(() => {
    if (turn !== "O" || winner || isAiThinking) return;
    setIsAiThinking(true);
    const delay = selectedOpponent === "aye_gee" || selectedOpponent === "tee" ? 550 : 380;
    const timer = window.setTimeout(() => {
      setBoard((current) => {
        const ai = new PacinGridAI();
        const move = ai.executeAIOperation(current, opponent.name);
        if (move < 0 || current[move] !== null) {
          setIsAiThinking(false);
          return current;
        }
        const next = [...current];
        next[move] = "O";
        const result = evaluatePacinGrid(next);
        setTotalMoves((m) => m + 1);
        if (result) {
          setWinner(result as Mark | "Gridlock");
          setMatchEndedTime(Date.now());
          setWellnessModalOpen(true);
        } else {
          setTurn("X");
        }
        setIsAiThinking(false);
        return next;
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [turn, winner, selectedOpponent, opponent.name, isAiThinking]);

  const executeStrike = (index: number) => {
    if (turn !== "X" || board[index] || winner || isAiThinking) return;
    const next = [...board];
    next[index] = "X";
    const result = evaluatePacinGrid(next);
    setBoard(next);
    setTotalMoves((m) => m + 1);
    if (result) {
      setWinner(result as Mark | "Gridlock");
      setMatchEndedTime(Date.now());
      setWellnessModalOpen(true);
    } else {
      setTurn("O");
    }
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setTurn("X");
    setMatchEndedTime(null);
    setWellnessModalOpen(false);
    setTotalMoves(0);
  };

  const playDurationSeconds = Math.round(((matchEndedTime || Date.now()) - startTime) / 1000);
  const randomAffirmation = useMemo(() => getRandomOperatorAffirmation(totalMoves * 17 + playDurationSeconds), [totalMoves, playDurationSeconds]);

  // Mood and play observation based on speed, skill, and length
  const moodObservation = useMemo(() => {
    if (playDurationSeconds < 25) {
      return "Rapid kinetic tempo observed. You executed decisions swiftly, favoring high-frequency tactical strikes under time pressure.";
    } else if (playDurationSeconds < 60) {
      return "Balanced operational pacing observed. You maintained steady concentration and evaluated board structures deliberately before committing strikes.";
    } else {
      return "Deep positional grinding observed. You maintained intense cognitive stamina across an extended tactical exchange against the adversary.";
    }
  }, [playDurationSeconds]);

  return (
    <main className="mini-game-shell pacin-grid-shell">
      <header className="mini-game-topbar">
        <button type="button" className="mini-back-btn" onClick={() => navigate("/")}><ArrowLeft size={17} /> PacinGame</button>
        <img className="mini-game-logo" src={LOGO} alt="PacinGrid" />
        <span className="mini-game-badge">OFFLINE READY</span>
      </header>

      <section className="mini-game-hero">
        <div className="mini-game-title-row">
          <Grid3X3 className="text-orange-500" size={28} />
          <h1>PacinGrid: 3x3 Baseline</h1>
        </div>
        <p>Audit your baseline tactical control against the tiered adversary matrix. Select your opponent below.</p>
      </section>

      {/* Visibly Clear Opponent Selection Cards */}
      <section className="mini-game-controls" style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ fontSize: "0.95rem", fontWeight: "700", marginBottom: "0.75rem", letterSpacing: "0.05em", color: "#f97316" }}>
          SELECT TACTICAL ADVERSARY:
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
          {PACINGRID_OPPONENTS.map((o) => {
            const isSelected = selectedOpponent === o.id;
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => { setSelectedOpponent(o.id); reset(); }}
                style={{
                  textAlign: "left",
                  padding: "0.9rem",
                  borderRadius: "10px",
                  border: isSelected ? "2px solid #f97316" : "1px solid rgba(249, 115, 22, 0.25)",
                  background: isSelected ? "rgba(249, 115, 22, 0.12)" : "rgba(255, 255, 255, 0.03)",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  boxShadow: isSelected ? "0 4px 12px rgba(249,115,22,0.2)" : "none",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                  <strong style={{ fontSize: "1rem", color: isSelected ? "#f97316" : "#ffffff" }}>{o.name}</strong>
                  <span style={{ fontSize: "0.7rem", padding: "0.15rem 0.4rem", borderRadius: "4px", background: isSelected ? "#f97316" : "rgba(255,255,255,0.1)", color: isSelected ? "#000" : "#fff", fontWeight: "700" }}>
                    {o.difficulty}
                  </span>
                </div>
                <div style={{ fontSize: "0.75rem", color: "#fb923c", marginBottom: "0.35rem", fontWeight: "600" }}>{o.subtitle}</div>
                <p style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: "1.3" }}>{o.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mini-game-arena">
        <div className="mini-status-banner">
          {winner ? (
            <span className="font-bold text-orange-600">
              {winner === "Gridlock" ? "Suspended gridlock (Draw)." : winner === "X" ? "Operator X secured tactical dominance!" : `${opponent.name} secured the grid.`}
            </span>
          ) : turn === "X" ? (
            <span>Your turn (X) against {opponent.name}. Strike the perimeter.</span>
          ) : (
            <span className="animate-pulse">{opponent.name} is calculating grid vector...</span>
          )}
        </div>

        <div className="pacin-grid-board">
          {board.map((cell, idx) => (
            <button
              key={idx}
              type="button"
              className={`pacin-grid-cell ${cell === "X" ? "text-green-500" : cell === "O" ? "text-red-500" : ""}`}
              onClick={() => executeStrike(idx)}
              disabled={!!cell || winner !== null || turn !== "X"}
            >
              {cell}
            </button>
          ))}
        </div>

        <div className="mini-action-row" style={{ display: "flex", gap: "1rem", justifyContent: "center", marginTop: "1rem" }}>
          <button type="button" className="mini-reset-btn" onClick={reset}>
            <RotateCcw size={16} /> RESET GRID
          </button>
          {winner && (
            <button
              type="button"
              className="mini-reset-btn"
              style={{ background: "#f97316", color: "#000", fontWeight: "700" }}
              onClick={() => setWellnessModalOpen(true)}
            >
              <Sparkles size={16} /> VIEW DEBRIEF REPORT
            </button>
          )}
        </div>
      </section>

      {/* End-of-Match Wellness Report Modal */}
      {wellnessModalOpen && (() => {
        const wellness = generateWellnessReport(
          wellnessPeriod,
          Math.max(1, totalMoves),
          winner === "X" ? 3 : 1,
          opponent.id === "aye_gee" ? 4 : opponent.id === "tee" ? 3 : 2,
          Math.max(1, Math.round(playDurationSeconds / 60))
        );
        return (
          <div className="mymy-modal-backdrop" role="dialog" aria-modal="true" aria-label="PacinGrid Wellness and Tactical Debrief">
            <div className="mymy-modal-card" style={{ maxWidth: "600px" }}>
              <div className="mymy-modal-header">
                <div>
                  <span className="modal-badge"><Sparkles size={13} /> Operator-Grade Wellness & Debrief</span>
                  <h3>PacinGrid Tactical Audit</h3>
                </div>
                <button type="button" className="mymy-modal-close" onClick={() => setWellnessModalOpen(false)}>×</button>
              </div>

              <div className="mymy-period-tabs">
                {(["session", "today", "week", "month"] as TimePeriod[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={wellnessPeriod === p ? "is-active" : ""}
                    onClick={() => setWellnessPeriod(p)}
                  >
                    {p.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="mymy-wellness-grid">
                <div className="wellness-metric-card">
                  <small><Clock size={12} /> ENGAGEMENT DURATION</small>
                  <strong>{playDurationSeconds}s</strong>
                  <span>Time spent on PacinGrid match</span>
                </div>
                <div className="wellness-metric-card">
                  <small><Activity size={12} /> EST. CALORIES Kcal</small>
                  <strong>{wellness.estimatedCaloriesKcal} kcal</strong>
                  <span>Cognitive expenditure</span>
                </div>
                <div className="wellness-metric-card">
                  <small><Award size={12} /> ADVERSARY TIER</small>
                  <strong>{opponent.name}</strong>
                  <span>{opponent.difficulty}</span>
                </div>
                <div className="wellness-metric-card">
                  <small><ShieldAlert size={12} /> TOTAL STRIKES</small>
                  <strong>{totalMoves}</strong>
                  <span>Nodes locked</span>
                </div>
              </div>

              <div className="mymy-benefit-section" style={{ marginTop: "1rem" }}>
                <h4>Mood & Behavioral Observation</h4>
                <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.85)", lineHeight: "1.4", background: "rgba(249,115,22,0.08)", padding: "0.75rem", borderRadius: "8px", borderLeft: "3px solid #f97316" }}>
                  {moodObservation}
                </p>
              </div>

              <div className="mymy-benefit-section" style={{ marginTop: "1rem" }}>
                <h4>Randomized Tactical Affirmation (Hard-Lock)</h4>
                <p style={{ fontSize: "0.9rem", fontWeight: "700", color: "#f97316", background: "rgba(0,0,0,0.3)", padding: "0.75rem", borderRadius: "8px", border: "1px solid rgba(249,115,22,0.3)" }}>
                  "{randomAffirmation}"
                </p>
              </div>

              <div className="mymy-feedback-box" style={{ marginTop: "1rem" }}>
                <h4>Performance Insights & Mental Care</h4>
                <p>{wellness.tailoredFeedback}</p>
              </div>

              <p className="mymy-wellness-disclaimer">{wellness.disclaimer}</p>

              <div className="mymy-modal-footer">
                <button type="button" className="mymy-primary-btn" onClick={() => { setWellnessModalOpen(false); reset(); }}>
                  Play Again
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <ProductionCredit />
    </main>
  );
}
