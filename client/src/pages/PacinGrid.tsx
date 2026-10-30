import { useState } from "react";
import { ArrowLeft, RotateCcw, Grid3X3, Users, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { sounds } from "@/lib/sounds";
import { evaluatePacinGrid, PacinGridAI, type GridMark } from "@shared/miniGames";
import { triggerHapticFeedback, playEcosystemSound } from "@shared/leaderboardAndFeedback";

const LOGO = "/manus-storage/pacingrid-logo_c9c95b98.jpg";
type Mark = GridMark;

export const PACINGRID_OPPONENTS = [
  { id: "jalisa_gee", name: "Jalisa Gee", subtitle: "The Trap Setter", difficulty: "Level 1 Virtual Opponent", desc: "Plays 'Hope Chess' — fast and loose, frequently ignoring imminent tactical threats." },
  { id: "demmy", name: "Demmy", subtitle: "The Fundamentalist", difficulty: "Level 2 Virtual Opponent", desc: "Reactionary fundamentalist. Takes immediate wins and blocks direct threats." },
  { id: "tee", name: "Tee", subtitle: "The Apex Aggressor", difficulty: "Level 3 Virtual Opponent", desc: "Driven by minimax calculation. Mathematically unbeatable; draws only." },
  { id: "aye_gee", name: "Aye Gee", subtitle: "The Romantic Attacker (Elite)", difficulty: "Level 4 Virtual Opponent", desc: "The highest-level romantic attacker. Combines deep minimax with aggressive center-control pressure." },
];

export const EMOJI_TOKENS = ["❌", "⭕", "⭐", "🔷", "⚡", "🦊", "👑", "🚀", "💎", "🔥"];

export default function PacinGrid() {
  const [, navigate] = useLocation();
  const [playMode, setPlayMode] = useState<"ai" | "local_pvp">("ai");
  const [selectedOpponent, setSelectedOpponent] = useState(PACINGRID_OPPONENTS[0].id);

  // Local PvP Customization State
  const [player1Name, setPlayer1Name] = useState("Player One");
  const [player1Emoji, setPlayer1Emoji] = useState("❌");
  const [player2Name, setPlayer2Name] = useState("Player Two");
  const [player2Emoji, setPlayer2Emoji] = useState("⭕");

  const [board, setBoard] = useState<Array<Mark | null>>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>("X");
  const [winner, setWinner] = useState<Mark | "Gridlock" | null>(null);

  const opponent = PACINGRID_OPPONENTS.find((o) => o.id === selectedOpponent) || PACINGRID_OPPONENTS[0];

  const executeStrike = (index: number) => {
    if (board[index] || winner !== null) return;
    if (playMode === "ai" && turn !== "X") return;

    const activeMark = turn;
    const next = [...board];
    next[activeMark === "X" ? index : index] = activeMark; // handles X or O
    const result = evaluatePacinGrid(next);
    setBoard(next);
    playEcosystemSound("click");
    triggerHapticFeedback("light");

    if (result) {
      if (result === "X") sounds.playWin(); else sounds.playLoss();
      setWinner(result as Mark | "Gridlock");
      playEcosystemSound("success");
      triggerHapticFeedback("success");
      return;
    }

    if (playMode === "local_pvp") {
      setTurn(turn === "X" ? "O" : "X");
    } else {
      setTurn("O");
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
            sounds.playLoss();
            setWinner(aiResult as Mark | "Gridlock");
          } else {
            setTurn("X");
          }
          return aiNext;
        });
      }, 250);
    }
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setTurn("X");
    playEcosystemSound("click");
    triggerHapticFeedback("light");
  };

  const p1Label = playMode === "local_pvp" ? player1Name : "Operator (X)";
  const p2Label = playMode === "local_pvp" ? player2Name : `${opponent.name} (O)`;
  const p1Token = playMode === "local_pvp" ? player1Emoji : "❌";
  const p2Token = playMode === "local_pvp" ? player2Emoji : "⭕";

  return (
    <main className="mini-game-shell pacin-grid-shell">
      <header className="mini-game-topbar">
        <button type="button" className="mini-back-btn" onClick={() => navigate("/")}><ArrowLeft size={17} /> PacinGame</button>
        <img className="mini-game-logo" src={LOGO} alt="PacinGuy Productions- PcinGame Universe" />
        <span className="mini-game-badge">OFFLINE READY</span>
      </header>

      <section className="mini-game-hero">
        <div className="mini-game-title-row">
          <Grid3X3 className="text-orange-500" size={28} />
          <h1>PacinGrid: 3x3 Baseline</h1>
        </div>
        <p>Audit your baseline tactical control against tiered adversaries or play locally on the same device with custom emojis.</p>
      </section>

      <div style={{ padding: "0 1.5rem", marginBottom: "1.25rem" }}>
        <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "1rem" }}>
          <label htmlFor="pacingrid-mode" style={{ fontWeight: "700", fontSize: "0.9rem", color: "#f97316" }}>Game Mode:</label>
          <select
            id="pacingrid-mode"
            value={playMode}
            onChange={(e) => { setPlayMode(e.target.value as any); reset(); }}
            style={{ padding: "8px 12px", background: "#18181b", color: "#fff", border: "1px solid #f97316", borderRadius: "8px", fontWeight: "600" }}
          >
            <option value="ai">Solo vs. Tiered Virtual Opponent</option>
            <option value="local_pvp">Local Pass & Play (2 Player)</option>
          </select>
        </div>

        {playMode === "local_pvp" && (
          <div style={{ background: "rgba(24, 24, 27, 0.8)", border: "1px solid rgba(249, 115, 22, 0.3)", borderRadius: "10px", padding: "12px", marginBottom: "1rem" }}>
            <h3 style={{ fontSize: "0.85rem", fontWeight: "700", color: "#fb923c", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
              <Users size={15} /> Local 2-Player Setup
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px" }}>
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <span style={{ fontSize: "18px" }}>{player1Emoji}</span>
                <input
                  type="text"
                  value={player1Name}
                  autoComplete="nickname"
                  onChange={(e) => setPlayer1Name(e.target.value)}
                  onBlur={() => { if (!player1Name.trim()) setPlayer1Name("Player One"); }}
                  placeholder="Player 1 Name"
                  style={{ flex: 1, padding: "6px 10px", background: "#09090b", color: "#fff", border: "1px solid #3f3f46", borderRadius: "6px", fontSize: "13px" }}
                />
                <select value={player1Emoji} onChange={(e) => setPlayer1Emoji(e.target.value)} style={{ padding: "6px", background: "#09090b", color: "#fff", border: "1px solid #3f3f46", borderRadius: "6px" }}>
                  {EMOJI_TOKENS.map((em) => <option key={em} value={em}>{em}</option>)}
                </select>
              </div>

              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <span style={{ fontSize: "18px" }}>{player2Emoji}</span>
                <input
                  type="text"
                  value={player2Name}
                  autoComplete="nickname"
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  onBlur={() => { if (!player2Name.trim()) setPlayer2Name("Player Two"); }}
                  placeholder="Player 2 Name"
                  style={{ flex: 1, padding: "6px 10px", background: "#09090b", color: "#fff", border: "1px solid #3f3f46", borderRadius: "6px", fontSize: "13px" }}
                />
                <select value={player2Emoji} onChange={(e) => setPlayer2Emoji(e.target.value)} style={{ padding: "6px", background: "#09090b", color: "#fff", border: "1px solid #3f3f46", borderRadius: "6px" }}>
                  {EMOJI_TOKENS.map((em) => <option key={em} value={em}>{em}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {playMode === "ai" && (
          <>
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
          </>
        )}
      </div>

      <section style={{ padding: "0 1.5rem 2rem", maxWidth: "480px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "1rem", fontSize: "1rem", fontWeight: "700", color: winner ? "#4ade80" : "#fb923c" }}>
          {winner ? (winner === "Gridlock" ? "Match drawn in gridlock." : `Winner: ${winner === "X" ? p1Label : p2Label}!`) : `${turn === "X" ? p1Label : p2Label}'s Turn (${turn === "X" ? p1Token : p2Token})`}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", aspectRatio: "1/1", marginBottom: "1.25rem" }}>
          {board.map((cell, idx) => {
            const displaySymbol = cell === "X" ? p1Token : cell === "O" ? p2Token : null;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => executeStrike(idx)}
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "2px solid rgba(249, 115, 22, 0.4)",
                  borderRadius: "12px",
                  fontSize: "3rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: cell || winner ? "not-allowed" : "pointer",
                  transition: "background 0.2s",
                }}
              >
                {displaySymbol}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <button
            type="button"
            onClick={reset}
            style={{
              padding: "0.75rem 1.5rem",
              background: "#f97316",
              color: "#000",
              fontWeight: "700",
              borderRadius: "8px",
              border: "none",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(249,115,22,0.3)",
            }}
          >
            <RotateCcw size={16} /> Reset Grid
          </button>
        </div>
      </section>

      <ProductionCredit />
    </main>
  );
}
