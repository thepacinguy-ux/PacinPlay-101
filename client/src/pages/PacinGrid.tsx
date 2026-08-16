import { useEffect, useState } from "react";
import { ArrowLeft, RotateCcw, Grid3X3 } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { evaluatePacinGrid, findPacinGridTacticalMove, type GridMark } from "@shared/miniGames";

const LOGO = "/manus-storage/pacingrid-logo_c9c95b98.jpg";
type Mark = GridMark;

export default function PacinGrid() {
  const [, navigate] = useLocation();
  const [board, setBoard] = useState<Array<Mark | null>>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>("X");
  const [winner, setWinner] = useState<Mark | "Gridlock" | null>(null);

  useEffect(() => {
    if (turn !== "O" || winner) return;
    const timer = window.setTimeout(() => {
      setBoard((current) => {
        const move = findPacinGridTacticalMove(current, "O") >= 0
          ? findPacinGridTacticalMove(current, "O")
          : findPacinGridTacticalMove(current, "X") >= 0
            ? findPacinGridTacticalMove(current, "X")
            : [4, 0, 2, 6, 8, 1, 3, 5, 7].find((index) => !current[index]) ?? -1;
        if (move < 0) return current;
        const next = [...current];
        next[move] = "O";
        const result = evaluatePacinGrid(next);
        if (result) setWinner(result as Mark | "Gridlock");
        setTurn("X");
        return next;
      });
    }, 420);
    return () => window.clearTimeout(timer);
  }, [turn, winner]);

  const executeStrike = (index: number) => {
    if (turn !== "X" || board[index] || winner) return;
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
        <span className="mini-game-kicker"><Grid3X3 size={15} /> MODULE 4 · BASELINE CONTROL</span>
        <h1>PacinGrid <span>3×3</span></h1>
        <p>Secure three aligned nodes before the Crimson O sabotages the grid. You are the Green X Operator.</p>
      </section>
      <section className="grid-game-layout">
        <div className="grid-game-panel">
          <div className="grid-status-line"><span>{winner ? (winner === "Gridlock" ? "GRIDLOCK · NO TACTICAL LOCK" : `${winner === "X" ? "OPERATOR" : "SABOTEUR"} SECURED THE LINE`) : turn === "X" ? "YOUR STRIKE" : "AI SABOTEUR THINKING"}</span><b>{winner ? "LOCKED" : `TURN ${turn}`}</b></div>
          <div className="pacin-grid-board" aria-label="PacinGrid board">
            {board.map((mark, index) => <button key={index} type="button" className={`pacin-grid-cell ${mark ? `mark-${mark.toLowerCase()}` : ""}`} onClick={() => executeStrike(index)} aria-label={`Grid node ${index + 1}${mark ? ` occupied by ${mark}` : " empty"}`}>{mark}</button>)}
          </div>
          <div className="mini-game-actions"><button type="button" className="mini-primary-btn" onClick={reset}><RotateCcw size={16} /> Reset grid</button></div>
        </div>
        <aside className="mini-game-rules"><span className="rules-label">RULES OF ENGAGEMENT</span><h2>Absolute baseline control.</h2><p>Choose an empty node to place your X. The AI places a Crimson O after each strike and will block an immediate tactical lock.</p><div className="legend-row"><span className="legend-x">X</span><span>Operator · Green</span></div><div className="legend-row"><span className="legend-o">O</span><span>AI Saboteur · Crimson</span></div></aside>
      </section>
      <ProductionCredit />
    </main>
  );
}
