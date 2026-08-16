import { useEffect, useState } from "react";
import { ArrowLeft, RotateCcw, CircleDot } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { dropPacePointToken, hasPacePointFour, PACEPOINT_COLS, PACEPOINT_ROWS, type PacePointToken } from "@shared/miniGames";

const LOGO = "/manus-storage/pacepoint-logo_3765d1da.jpg";
type Token = PacePointToken;
function createGrid() { return Array.from({ length: PACEPOINT_ROWS }, () => Array<Token | null>(PACEPOINT_COLS).fill(null)); }

export const PACEPOINT_OPPONENTS = [
  { id: "demmy", name: "Demmy", subtitle: "The Baseline Arbitrator", difficulty: "Standard AI", desc: "Plays balanced, sound foundational drops." },
  { id: "whistlekid", name: "OhElle", subtitle: "The Kinetic Striker", difficulty: "Aggressive AI", desc: "Seeks immediate diagonal threats and fast pressure." },
  { id: "daylynn", name: "Daylynn", subtitle: "The Frequency Disruptor", difficulty: "Tactical Overloader", desc: "Creates complex column complications and chaos." },
  { id: "tee", name: "Tee", subtitle: "The Kinetic Sniper", difficulty: "Precision Aggressor", desc: "Calculates deep tactical locks with zero margin for error." },
  { id: "apex_prime", name: "Apex Prime", subtitle: "The Unbeatable Core", difficulty: "Elite Unbeatable I", desc: "Virtually unbeatable 5-ply tactical minimax operator." },
  { id: "sovereign_x", name: "Sovereign X", subtitle: "The Apex Sentinel", difficulty: "Elite Unbeatable II", desc: "Flawless predictive gridlock engine. Maximum difficulty." },
];

export default function PacePoint() {
  const [, navigate] = useLocation();
  const [selectedOpponent, setSelectedOpponent] = useState(PACEPOINT_OPPONENTS[0].id);
  const [playMode, setPlayMode] = useState<"ai" | "whatsapp">("ai");
  const [grid, setGrid] = useState<Array<Array<Token | null>>>(() => createGrid());
  const [turn, setTurn] = useState<Token>("Operator");
  const [winner, setWinner] = useState<Token | "Gridlock" | null>(null);
  const [message, setMessage] = useState("Select your AI opponent and drop a green token into any open column.");
  const [isAiThinking, setIsAiThinking] = useState(false);

  const opponent = PACEPOINT_OPPONENTS.find((o) => o.id === selectedOpponent) || PACEPOINT_OPPONENTS[0];

  useEffect(() => {
    if (playMode !== "ai" || turn !== "Saboteur" || winner || isAiThinking) return;
    setIsAiThinking(true);
    const delay = selectedOpponent === "apex_prime" || selectedOpponent === "sovereign_x" ? 650 : 450;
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
        if (column < 0) { setIsAiThinking(false); return current; }
        const result = dropPacePointToken(current, column, "Saboteur");
        if (!result) { setIsAiThinking(false); return current; }
        const nextWinner = hasPacePointFour(result.grid, result.row, column, "Saboteur") ? "Saboteur" : result.grid[0].every(Boolean) ? "Gridlock" : null;
        if (nextWinner) {
          setWinner(nextWinner);
          setMessage(nextWinner === "Gridlock" ? "Suspended gridlock. No vertical lock secured." : `${opponent.name} secured a four-point lock.`);
        } else {
          setTurn("Operator");
          setMessage(`Your move against ${opponent.name}. Cut off the momentum.`);
        }
        setIsAiThinking(false);
        return result.grid;
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [turn, winner, playMode]);

  const dropToken = (column: number) => {
    if ((playMode === "ai" && turn !== "Operator") || winner || grid[0][column]) return;
    const activeToken = playMode === "whatsapp" ? turn : "Operator";
    const result = dropPacePointToken(grid, column, activeToken);
    if (!result) return;
    const nextWinner = hasPacePointFour(result.grid, result.row, column, activeToken) ? activeToken : result.grid[0].every(Boolean) ? "Gridlock" : null;
    setGrid(result.grid);
    if (nextWinner) {
      setWinner(nextWinner);
      setMessage(nextWinner === "Gridlock" ? "Suspended gridlock. No four-point lock secured." : `${activeToken === "Operator" ? "Operator" : "Saboteur / Opponent"} secured the four-point hard-lock.`);
    } else {
      const nextTurn = playMode === "whatsapp" ? (turn === "Operator" ? "Saboteur" : "Operator") : "Saboteur";
      setTurn(nextTurn);
      setMessage(playMode === "whatsapp" ? `Turn switched. Next player drop.` : `${opponent.name} is calculating the next gravitational drop.`);
    }
  };

  const reset = () => { setGrid(createGrid()); setTurn("Operator"); setWinner(null); setMessage(`Array reset. Playing against ${opponent.name}.`); };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(`Let's play PacePoint (4-Point Hard-Lock) on PacinGame! Join my turn-based match: ${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  return (
    <main className="mini-game-shell pacepoint-shell white-canvas-theme">
      <header className="mini-game-topbar">
        <button type="button" className="mini-back-btn" onClick={() => navigate("/")}><ArrowLeft size={17} /> PacinGame</button>
        <img className="mini-game-logo" src={LOGO} alt="PacePoint" />
        <span className="mini-game-badge">OFFLINE READY</span>
      </header>

      <section className="mini-game-hero">
        <span className="mini-game-kicker"><CircleDot size={15} /> MODULE 5 · GRAVITY ARRAY</span>
        <h1>PacePoint <span>4-POINT HARD-LOCK</span></h1>
        <p>Drop four tokens into alignment. Choose your opponent from elite AI profiles or switch to turn-based WhatsApp play.</p>
      </section>

      <div className="pacepoint-controls-bar">
        <div className="control-group">
          <label htmlFor="pacepoint-mode-select">Game Mode:</label>
          <select id="pacepoint-mode-select" value={playMode} onChange={(e) => { setPlayMode(e.target.value as "ai" | "whatsapp"); reset(); }}>
            <option value="ai">Solo vs. Selected AI</option>
            <option value="whatsapp">WhatsApp Turn-Based (PvP)</option>
          </select>
        </div>

        {playMode === "ai" && (
          <div className="control-group">
            <label htmlFor="pacepoint-opponent-select">Select Opponent:</label>
            <select id="pacepoint-opponent-select" value={selectedOpponent} onChange={(e) => { setSelectedOpponent(e.target.value); reset(); }}>
              {PACEPOINT_OPPONENTS.map((o) => (
                <option key={o.id} value={o.id}>{o.name} ({o.difficulty})</option>
              ))}
            </select>
          </div>
        )}

        {playMode === "whatsapp" && (
          <button type="button" className="whatsapp-share-btn" onClick={shareWhatsApp}>
            📲 Share Match via WhatsApp
          </button>
        )}
      </div>

      <section className="pacepoint-layout">
        <div className="pacepoint-panel">
          <div className="pacepoint-status">
            <span>{message}</span>
            <b>{winner ? "LOCKED" : playMode === "ai" ? (turn === "Operator" ? "YOUR DROP" : `${opponent.name.toUpperCase()} DROP`) : `${turn.toUpperCase()} TURN`}</b>
          </div>
          <div className="pacepoint-board" aria-label="PacePoint connect four board">
            {grid.map((row, rowIndex) => row.map((token, colIndex) => (
              <button
                key={`${rowIndex}-${colIndex}`}
                type="button"
                className={`pacepoint-cell ${token ? `token-${token.toLowerCase()}` : ""}`}
                onClick={() => dropToken(colIndex)}
                aria-label={`Column ${colIndex + 1}, row ${rowIndex + 1}${token ? ` occupied by ${token}` : " empty"}`}
              >
                <span />
              </button>
            )))}
          </div>
          <div className="pacepoint-columns">
            {Array.from({ length: PACEPOINT_COLS }, (_, col) => (
              <button
                key={col}
                type="button"
                onClick={() => dropToken(col)}
                disabled={(playMode === "ai" && turn !== "Operator") || Boolean(winner) || Boolean(grid[0][col])}
              >
                DROP {col + 1}
              </button>
            ))}
          </div>
          <div className="mini-game-actions">
            <button type="button" className="mini-primary-btn" onClick={reset}>
              <RotateCcw size={16} /> Reset array
            </button>
          </div>
        </div>

        <aside className="mini-game-rules">
          <span className="rules-label">TACTICAL OPPONENT</span>
          <h2>{playMode === "ai" ? opponent.name : "WhatsApp PvP"}</h2>
          <p>{playMode === "ai" ? `${opponent.subtitle} — ${opponent.desc}` : "Take turns passing the invite link or playing locally in a shared chat group."}</p>
          <div className="legend-row">
            <span className="legend-x pace-legend">●</span>
            <span>Operator · Neon Green</span>
          </div>
          <div className="legend-row">
            <span className="legend-o pace-legend">●</span>
            <span>{playMode === "ai" ? `${opponent.name} · Crimson Red` : "Opponent · Crimson Red"}</span>
          </div>
        </aside>
      </section>

      <ProductionCredit />
    </main>
  );
}
