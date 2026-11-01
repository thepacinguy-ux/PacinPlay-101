import { useState, useEffect } from "react";
import { ArrowLeft, RotateCcw, CircleDot, Users, User, Smile } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { sounds } from "@/lib/sounds";
import { dropPacePointToken, hasPacePointFour, findPacePointBestMoveAdvanced, PACEPOINT_COLS, PACEPOINT_ROWS, type PacePointToken } from "@shared/miniGames";
import { triggerHapticFeedback, playEcosystemSound } from "@shared/leaderboardAndFeedback";
import { PACEPOINT_LOGO } from "@/const";

const LOGO = PACEPOINT_LOGO;
type Token = PacePointToken;
function createGrid() { return Array.from({ length: PACEPOINT_ROWS }, () => Array<Token | null>(PACEPOINT_COLS).fill(null)); }

export const PACEPOINT_OPPONENTS = [
  { id: "demmy", name: "Demmy", subtitle: "The Baseline Arbitrator", difficulty: "Standard Virtual Opponent", desc: "Plays balanced, sound foundational drops." },
  { id: "whistlekid", name: "OhElle", subtitle: "The Kinetic Striker", difficulty: "Aggressive Virtual Opponent", desc: "Seeks immediate diagonal threats and fast pressure." },
  { id: "daylynn", name: "Daylynn", subtitle: "The Frequency Disruptor", difficulty: "Tactical Overloader", desc: "Creates complex column complications and chaos." },
  { id: "tee", name: "Tee", subtitle: "The Kinetic Sniper", difficulty: "Precision Aggressor", desc: "Calculates deep tactical locks with zero margin for error." },
  { id: "apex_prime", name: "Apex Prime", subtitle: "The Unbeatable Core", difficulty: "Elite Unbeatable I", desc: "Virtually unbeatable 5-ply tactical minimax operator." },
  { id: "sovereign_x", name: "Mini MyMy", subtitle: "The Apex Sentinel", difficulty: "Elite Unbeatable II", desc: "Flawless predictive gridlock engine. Maximum difficulty." },
];

export const EMOJI_TOKENS = ["🟢", "🔴", "⭐", "🔷", "⚡", "🦊", "👑", "🚀", "💎", "🔥"];

export default function PacePoint() {
  const [, navigate] = useLocation();
  const [playMode, setPlayMode] = useState<"ai" | "local_pvp" | "whatsapp">("ai");
  const [selectedOpponent, setSelectedOpponent] = useState(PACEPOINT_OPPONENTS[0].id);

  // Local PvP Customization State
  const [player1Name, setPlayer1Name] = useState("Operator One");
  const [player1Emoji, setPlayer1Emoji] = useState("🟢");
  const [player2Name, setPlayer2Name] = useState("Operator Two");
  const [player2Emoji, setPlayer2Emoji] = useState("🔴");

  const [grid, setGrid] = useState<Array<Array<Token | null>>>(() => createGrid());
  const [turn, setTurn] = useState<Token>("Operator");
  const [winner, setWinner] = useState<Token | "Gridlock" | null>(null);
  const [message, setMessage] = useState("Select your mode and drop a token into any open column.");
  const [isAiThinking, setIsAiThinking] = useState(false);

  const opponent = PACEPOINT_OPPONENTS.find((o) => o.id === selectedOpponent) || PACEPOINT_OPPONENTS[0];

  useEffect(() => {
    if (playMode !== "ai" || turn !== "Saboteur" || winner || isAiThinking) return;
    setIsAiThinking(true);
    const delay = selectedOpponent === "apex_prime" || selectedOpponent === "sovereign_x" ? 650 : 450;
    const timer = window.setTimeout(() => {
      setGrid((current) => {
        const column = findPacePointBestMoveAdvanced(current, selectedOpponent);
        if (column < 0) { setIsAiThinking(false); return current; }
        const result = dropPacePointToken(current, column, "Saboteur");
        if (!result) { setIsAiThinking(false); return current; }
        const nextWinner = hasPacePointFour(result.grid, result.row, column, "Saboteur") ? "Saboteur" : result.grid[0].every(Boolean) ? "Gridlock" : null;
        if (nextWinner) {
          sounds.playLoss();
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
    const activeToken = playMode === "ai" ? "Operator" : turn;
    const result = dropPacePointToken(grid, column, activeToken);
    if (!result) return;
    playEcosystemSound("click");
    triggerHapticFeedback("light");

    const nextWinner = hasPacePointFour(result.grid, result.row, column, activeToken) ? activeToken : result.grid[0].every(Boolean) ? "Gridlock" : null;
    setGrid(result.grid);

    if (nextWinner) {
      if (nextWinner === "Operator") sounds.playWin(); else sounds.playLoss();
      setWinner(nextWinner);
      playEcosystemSound("success");
      triggerHapticFeedback("success");
      const name = nextWinner === "Gridlock" ? "Gridlock" : nextWinner === "Operator" ? (playMode === "local_pvp" ? player1Name : "Operator") : (playMode === "local_pvp" ? player2Name : opponent.name);
      setMessage(nextWinner === "Gridlock" ? "Suspended gridlock. No four-point lock secured." : `🎉 ${name} secured the four-point hard-lock!`);
    } else {
      if (playMode === "ai") {
        setTurn("Saboteur");
        setMessage(`${opponent.name} is calculating the next gravitational drop...`);
      } else if (playMode === "local_pvp") {
        const nextTurn = turn === "Operator" ? "Saboteur" : "Operator";
        setTurn(nextTurn);
        const nextName = nextTurn === "Operator" ? player1Name : player2Name;
        setMessage(`${nextName}'s turn (${nextTurn === "Operator" ? player1Emoji : player2Emoji})`);
      } else {
        const nextTurn = turn === "Operator" ? "Saboteur" : "Operator";
        setTurn(nextTurn);
        setMessage(`Turn switched to ${nextTurn}. Drop your token.`);
      }
    }
  };

  const reset = () => {
    setGrid(createGrid());
    setTurn("Operator");
    setWinner(null);
    playEcosystemSound("click");
    triggerHapticFeedback("light");
    setMessage(playMode === "local_pvp" ? `${player1Name}'s turn (${player1Emoji}). Drop a token.` : `Array reset. Playing against ${opponent.name}.`);
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(`Let's play PacinPoint (4-Point Hard-Lock) on PacinGame! Join my turn-based match: ${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  const p1Emoji = playMode === "local_pvp" ? player1Emoji : "🟢";
  const p2Emoji = playMode === "local_pvp" ? player2Emoji : "🔴";
  const p1Label = playMode === "local_pvp" ? player1Name : "Operator";
  const p2Label = playMode === "local_pvp" ? player2Name : (playMode === "ai" ? opponent.name : "Opponent");

  return (
    <main className="mini-game-shell pacepoint-shell white-canvas-theme">
      <header className="mini-game-topbar">
        <button type="button" className="mini-back-btn" onClick={() => navigate("/")}><ArrowLeft size={17} /> PacinGame</button>
        <img className="mini-game-logo" src={LOGO} alt="PacinGuy Productions- PcinGame Universe" />
        <span className="mini-game-badge">OFFLINE READY</span>
      </header>

      <section className="mini-game-hero">
        <span className="mini-game-kicker"><CircleDot size={15} /> MODULE 5 · GRAVITY ARRAY</span>
        <h1>PacinPoint <span>4-POINT HARD-LOCK</span></h1>
        <p>Drop four tokens into alignment. Play solo against elite Virtual Opponents, challenge a friend locally on the same device with custom emojis, or battle on WhatsApp.</p>
      </section>

      <div className="pacepoint-controls-bar" style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
        <div className="control-group">
          <label htmlFor="pacepoint-mode-select">Game Mode:</label>
          <select id="pacepoint-mode-select" value={playMode} onChange={(e) => { setPlayMode(e.target.value as any); reset(); }}>
            <option value="ai">Solo vs. Selected Virtual Opponent</option>
            <option value="local_pvp">Local Pass & Play (2 Player)</option>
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

        {playMode === "local_pvp" && (
          <div className="local-pvp-setup-panel" style={{ width: "100%", background: "#f8fafc", border: "2px solid #000", borderRadius: "8px", padding: "12px", marginTop: "8px" }}>
            <h3 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
              <Users size={16} /> Local 2-Player Customization
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <span style={{ fontSize: "20px" }}>{player1Emoji}</span>
                <input
                  type="text"
                  value={player1Name}
                  autoComplete="nickname"
                  onChange={(e) => setPlayer1Name(e.target.value)}
                  onBlur={() => { if (!player1Name.trim()) setPlayer1Name("Operator One"); }}
                  placeholder="Player 1 Name"
                  style={{ flex: 1, padding: "6px 10px", border: "2px solid #000", borderRadius: "6px", fontSize: "13px" }}
                />
                <select value={player1Emoji} onChange={(e) => setPlayer1Emoji(e.target.value)} style={{ padding: "6px", border: "2px solid #000", borderRadius: "6px" }}>
                  {EMOJI_TOKENS.map((em) => <option key={em} value={em}>{em}</option>)}
                </select>
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <span style={{ fontSize: "20px" }}>{player2Emoji}</span>
                <input
                  type="text"
                  value={player2Name}
                  autoComplete="nickname"
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  onBlur={() => { if (!player2Name.trim()) setPlayer2Name("Operator Two"); }}
                  placeholder="Player 2 Name"
                  style={{ flex: 1, padding: "6px 10px", border: "2px solid #000", borderRadius: "6px", fontSize: "13px" }}
                />
                <select value={player2Emoji} onChange={(e) => setPlayer2Emoji(e.target.value)} style={{ padding: "6px", border: "2px solid #000", borderRadius: "6px" }}>
                  {EMOJI_TOKENS.map((em) => <option key={em} value={em}>{em}</option>)}
                </select>
              </div>
            </div>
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
            <b>{winner ? "LOCKED" : playMode === "ai" ? (turn === "Operator" ? "YOUR DROP" : `${opponent.name.toUpperCase()} DROP`) : `${(turn === "Operator" ? p1Label : p2Label).toUpperCase()} TURN`}</b>
          </div>
          <div className="pacepoint-board" aria-label="PacinPoint connect four board">
            {grid.map((row, rowIndex) => row.map((token, colIndex) => {
              const isP1 = token === "Operator";
              const displayEmoji = token ? (isP1 ? p1Emoji : p2Emoji) : null;
              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  type="button"
                  className={`pacepoint-cell ${token ? `token-${token.toLowerCase()}` : ""}`}
                  onClick={() => dropToken(colIndex)}
                  aria-label={`Column ${colIndex + 1}, row ${rowIndex + 1}${token ? ` occupied by ${token}` : " empty"}`}
                >
                  {displayEmoji ? <span style={{ fontSize: "24px", display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%" }}>{displayEmoji}</span> : <span />}
                </button>
              );
            }))}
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
          <span className="rules-label">TACTICAL MATCH</span>
          <h2>{playMode === "ai" ? opponent.name : playMode === "local_pvp" ? "Local Pass & Play" : "WhatsApp PvP"}</h2>
          <p>{playMode === "ai" ? `${opponent.subtitle} — ${opponent.desc}` : playMode === "local_pvp" ? `Same-device 2-player battle between ${player1Name} and ${player2Name}.` : "Take turns passing the invite link or playing locally in a shared chat group."}</p>
          <div className="legend-row" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "8px 0" }}>
            <span style={{ fontSize: "20px" }}>{p1Emoji}</span>
            <span>{p1Label} (Player 1)</span>
          </div>
          <div className="legend-row" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "8px 0" }}>
            <span style={{ fontSize: "20px" }}>{p2Emoji}</span>
            <span>{p2Label} (Player 2)</span>
          </div>
        </aside>
      </section>

      <ProductionCredit />
    </main>
  );
}
