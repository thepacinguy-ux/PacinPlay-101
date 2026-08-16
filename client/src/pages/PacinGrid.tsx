import { useState, useEffect } from "react";
import { ArrowLeft, RotateCcw, Grid3X3 } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { evaluatePacinGrid, PacinGridAI, type GridMark } from "@shared/miniGames";

const LOGO = "/manus-storage/pacingrid-logo_c9c95b98.jpg";
type Mark = GridMark;

export const PACINGRID_OPPONENTS = [
  { id: "jalisa_gee", name: "Jalisa Gee", subtitle: "The Trap Setter (Easy)", difficulty: "Level 1 AI", desc: "Plays 'Hope Chess' — fast and loose, frequently ignoring imminent tactical threats." },
  { id: "demmy", name: "Demmy", subtitle: "The Fundamentalist (Medium)", difficulty: "Level 2 AI", desc: "Reactionary fundamentalist. Takes immediate wins and blocks direct threats." },
  { id: "tee", name: "Tee", subtitle: "The Apex Aggressor (Hard / Unbeatable)", difficulty: "Level 3 AI", desc: "Driven by minimax calculation. Mathematically unbeatable; draws only." },
];

export default function PacinGrid() {
  const [, navigate] = useLocation();
  const [selectedOpponent, setSelectedOpponent] = useState(PACINGRID_OPPONENTS[0].id);
  const [board, setBoard] = useState<Array<Mark | null>>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>("X");
  const [winner, setWinner] = useState<Mark | "Gridlock" | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const opponent = PACINGRID_OPPONENTS.find((o) => o.id === selectedOpponent) || PACINGRID_OPPONENTS[0];

  useEffect(() => {
    if (turn !== "O" || winner || isAiThinking) return;
    setIsAiThinking(true);
    const delay = selectedOpponent === "tee" ? 550 : 380;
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
        if (result) {
          setWinner(result as Mark | "Gridlock");
        } else {
          setTurn("X");
        }
        setIsAiThinking(false);
        return next;
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [turn, winner]);

  const executeStrike = (index: number) => {
    if (turn !== "X" || board[index] || winner || isAiThinking) return;
    const next = [...board];
    next[index] = "X";
    const result = evaluatePacinGrid(next);
    setBoard(next);
    if (result) setWinner(result as Mark | "Gridlock");
    else setTurn("O");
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
        <p>Audit your baseline tactical control against the tiered adversary matrix: Jalisa Gee, Demmy, and Tee.</p>
      </section>

      <section className="mini-game-controls">
        <div className="mini-control-group">
          <label htmlFor="pacingrid-opponent">SELECT ADVERSARY:</label>
          <select
            id="pacingrid-opponent"
            value={selectedOpponent}
            onChange={(e) => { setSelectedOpponent(e.target.value); reset(); }}
          >
            {PACINGRID_OPPONENTS.map((o) => (
              <option key={o.id} value={o.id}>{o.name} ({o.difficulty})</option>
            ))}
          </select>
        </div>
        <div className="mini-opponent-card">
          <h4>{opponent.name} — <span>{opponent.subtitle}</span></h4>
          <p>{opponent.desc}</p>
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

        <div className="mini-action-row">
          <button type="button" className="mini-reset-btn" onClick={reset}>
            <RotateCcw size={16} /> RESET GRID
          </button>
        </div>
      </section>

      <ProductionCredit />
    </main>
  );
}
