import { useEffect, useState } from "react";
import { ArrowLeft, RotateCcw, CircleDot } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { dropPacePointToken, hasPacePointFour, PACEPOINT_COLS, PACEPOINT_ROWS, type PacePointToken } from "@shared/miniGames";

const LOGO = "/manus-storage/pacepoint-logo_3765d1da.jpg";
type Token = PacePointToken;
function createGrid() { return Array.from({ length: PACEPOINT_ROWS }, () => Array<Token | null>(PACEPOINT_COLS).fill(null)); }

export default function PacePoint() {
  const [, navigate] = useLocation();
  const [grid, setGrid] = useState<Array<Array<Token | null>>>(() => createGrid());
  const [turn, setTurn] = useState<Token>("Operator");
  const [winner, setWinner] = useState<Token | "Gridlock" | null>(null);
  const [message, setMessage] = useState("Drop a green token into any open column.");

  useEffect(() => {
    if (turn !== "Saboteur" || winner) return;
    const timer = window.setTimeout(() => {
      setGrid((current) => {
        const winningColumn = Array.from({ length: PACEPOINT_COLS }, (_, col) => col).find((col) => {
          const result = dropPacePointToken(current, col, "Saboteur");
          return result && hasPacePointFour(result.grid, result.row, col, "Saboteur");
        });
        const blockColumn = Array.from({ length: PACEPOINT_COLS }, (_, col) => col).find((col) => {
          const result = dropPacePointToken(current, col, "Operator");
          return result && hasPacePointFour(result.grid, result.row, col, "Operator");
        });
        const fallback = [3, 2, 4, 1, 5, 0, 6].find((col) => !current[0][col]) ?? -1;
        const column = winningColumn ?? blockColumn ?? fallback;
        if (column < 0) return current;
        const result = dropPacePointToken(current, column, "Saboteur");
        if (!result) return current;
        const nextWinner = hasPacePointFour(result.grid, result.row, column, "Saboteur") ? "Saboteur" : result.grid[0].every(Boolean) ? "Gridlock" : null;
        if (nextWinner) { setWinner(nextWinner); setMessage(nextWinner === "Gridlock" ? "Suspended gridlock. No vertical lock secured." : "The Crimson Saboteur secured a four-point lock."); }
        else { setTurn("Operator"); setMessage("Your move. Cut off the Saboteur's momentum."); }
        return result.grid;
      });
    }, 430);
    return () => window.clearTimeout(timer);
  }, [turn, winner]);

  const dropToken = (column: number) => {
    if (turn !== "Operator" || winner || grid[0][column]) return;
    const result = dropPacePointToken(grid, column, "Operator");
    if (!result) return;
    const nextWinner = hasPacePointFour(result.grid, result.row, column, "Operator") ? "Operator" : result.grid[0].every(Boolean) ? "Gridlock" : null;
    setGrid(result.grid);
    if (nextWinner) { setWinner(nextWinner); setMessage(nextWinner === "Gridlock" ? "Suspended gridlock. No four-point lock secured." : "Operator secured the four-point hard-lock."); }
    else { setTurn("Saboteur"); setMessage("Saboteur is calculating the next gravitational drop."); }
  };

  const reset = () => { setGrid(createGrid()); setTurn("Operator"); setWinner(null); setMessage("Drop a green token into any open column."); };

  return (
    <main className="mini-game-shell pacepoint-shell">
      <header className="mini-game-topbar"><button type="button" className="mini-back-btn" onClick={() => navigate("/")}><ArrowLeft size={17} /> PacinGame</button><img className="mini-game-logo" src={LOGO} alt="PacePoint" /><span className="mini-game-badge">OFFLINE READY</span></header>
      <section className="mini-game-hero"><span className="mini-game-kicker"><CircleDot size={15} /> MODULE 5 · GRAVITY ARRAY</span><h1>PacePoint <span>4-POINT HARD-LOCK</span></h1><p>Drop four tokens into alignment before the Crimson Saboteur cuts off your kinetic momentum.</p></section>
      <section className="pacepoint-layout">
        <div className="pacepoint-panel"><div className="pacepoint-status"><span>{message}</span><b>{winner ? "LOCKED" : turn === "Operator" ? "YOUR DROP" : "AI DROP"}</b></div><div className="pacepoint-board" aria-label="PacePoint connect four board">{grid.map((row, rowIndex) => row.map((token, colIndex) => <button key={`${rowIndex}-${colIndex}`} type="button" className={`pacepoint-cell ${token ? `token-${token.toLowerCase()}` : ""}`} onClick={() => dropToken(colIndex)} aria-label={`Column ${colIndex + 1}, row ${rowIndex + 1}${token ? ` occupied by ${token}` : " empty"}`}><span /></button>))}</div><div className="pacepoint-columns">{Array.from({ length: PACEPOINT_COLS }, (_, col) => <button key={col} type="button" onClick={() => dropToken(col)} disabled={turn !== "Operator" || Boolean(winner) || Boolean(grid[0][col])}>DROP {col + 1}</button>)}</div><div className="mini-game-actions"><button type="button" className="mini-primary-btn" onClick={reset}><RotateCcw size={16} /> Reset array</button></div></div>
        <aside className="mini-game-rules"><span className="rules-label">TACTICAL OBJECTIVE</span><h2>Cut the momentum.</h2><p>Choose a column and your heavy green token falls to the lowest open node. Connect four horizontally, vertically, or diagonally to secure the hard-lock.</p><div className="legend-row"><span className="legend-x pace-legend">●</span><span>Operator · Neon Green</span></div><div className="legend-row"><span className="legend-o pace-legend">●</span><span>Saboteur · Crimson Red</span></div></aside>
      </section>
      <ProductionCredit />
    </main>
  );
}
