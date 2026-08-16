import { useState } from "react";
import { ArrowLeft, RotateCcw, Grid3X3, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { evaluatePacinGrid, PacinGridAI, type GridMark } from "@shared/miniGames";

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

  const opponent = PACINGRID_OPPONENTS.find((o) => o.id === selectedOpponent) || PACINGRID_OPPONENTS[0];

  const executeStrike = (index: number) => {
    if (turn !== "X" || board[index] || winner !== null) return;
    const next = [...board];
    next[index] = "X";
    const result = evaluatePacinGrid(next);
    setBoard(next);

    if (result) {
      setWinner(result as Mark | "Gridlock");
      return;
    }

    setTurn("O");
    // Trigger AI response immediately and safely without async timer race
    setTimeout(() => {
      setBoard((currentBoard) => {
        const currentResult = evaluatePacinGrid(currentBoard);
        if (currentResult) return currentBoard;

        const ai = new PacinGridAI();
        const move = ai.executeAIOperation(currentBoard, opponent.name);
        if (move < 0 || move >= 9 || currentBoard[move] !== null) {
          setTurn("X");
          return currentBoard;
        }

        const aiNext = [...currentBoard];
        aiNext[move] = "O";
        const aiResult = evaluatePacinGrid(aiNext);
        if (aiResult) {
          setWinner(aiResult as Mark | "Gridlock");
        } else {
          setTurn("X");
        }
        return aiNext;
      });
    }, 250);
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setTurn("X");
  };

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

      <section className="mini-game-opponents" style={{ padding: "0 1.5rem", marginBottom: "1.5rem" }}>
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
            <span className="animate-pulse">{opponent.name} is executing grid strike...</span>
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
        </div>
      </section>

      <ProductionCredit />
    </main>
  );
}
