import { Chess } from "chess.js";
import { pacinConfirm } from "@/components/PacinModal";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, BookOpen, Clock3, Flag, RotateCcw, ShieldCheck, Users } from "lucide-react";
import { useLocation } from "wouter";
import Home from "./Home";
import ChessBoard from "@/components/ChessBoard";
import { PACICHESS_LOGO } from "@/const";
import type { BoardThemeId } from "../../../shared/pieceStyles";

type Mode = "picker" | "online" | "local" | "howto";
type TimeChoice = "5" | "10" | "15" | "none";

const formatTime = (seconds: number) => seconds === Infinity ? "∞" : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const applyLocalMove = (fen: string, from: string, to: string) => { const next = new Chess(fen); const move = next.move({ from, to, promotion: "q" }); return { move, next }; };

export default function PacinChess() {
  const [mode, setMode] = useState<Mode>(() => localStorage.getItem("pacinplay:chess:last-mode") === "local" ? "local" : "picker");
  if (mode === "online") return <Home />;
  if (mode === "local") return <LocalPassAndPlay onBack={() => setMode("picker")} />;
  if (mode === "howto") return <HowToPlay onBack={() => setMode("picker")} />;
  return <main className="pacin-chess-picker"><div className="pacin-chess-picker-card"><img src={PACICHESS_LOGO} alt="PacinPlay" /><div><p className="pacin-kicker">PacinArcade · RYGAN DIGITAL APEX PREDATOR</p><h1>PacinChess - Pick Mode</h1><p className="pacin-chess-lede">Local Pass-and-Play is included, offline, and has no extra charge.</p></div><div className="pacin-chess-choice-grid"><button onClick={() => setMode("online")}><strong>1-Player - vs Virtual Opponent</strong><span>Existing online practice and shareable games</span></button><button onClick={() => { localStorage.setItem("pacinplay:chess:last-mode", "local"); setMode("local"); }}><strong>2-Player - Operator + Friend - Same Device</strong><span>White and Black share one tablet and pass the device</span></button><button onClick={() => setMode("howto")}><strong><BookOpen size={17} /> How To Play</strong><span>Castling, en passant, promotion, and checkmate</span></button></div><button className="pacin-chess-back" onClick={() => history.back()}><ArrowLeft size={16} /> Back</button></div></main>;
}

function HowToPlay({ onBack }: { onBack: () => void }) { return <main className="pacin-chess-picker"><section className="pacin-chess-picker-card pacin-howto"><h1>How To Play</h1><p>Tap a piece, then tap a glowing legal destination. Castling, en passant, promotion, check, checkmate, stalemate, and draw rules are supported by the chess engine.</p><p>In 2-player mode, the Operator plays White and the Friend plays Black. After each move, pass the device and tap Ready.</p><button className="pacin-chess-gold" onClick={onBack}>Back to Mode Picker</button></section></main>; }

function LocalPassAndPlay({ onBack }: { onBack: () => void }) {
  const [setup, setSetup] = useState(true);
  const [operator, setOperator] = useState("Operator");
  const [friend, setFriend] = useState("Friend");
  const [timeChoice, setTimeChoice] = useState<TimeChoice>("10");
  const [autoFlip, setAutoFlip] = useState(true);
  const [boardTheme, setBoardTheme] = useState<BoardThemeId>(() => (localStorage.getItem("pacinplay:chess:board-theme") as BoardThemeId) || "traditional");
  const [showHelp, setShowHelp] = useState(true);
  const [fen, setFen] = useState(() => new Chess().fen());
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [moveLabels, setMoveLabels] = useState<string[]>([]);
  const [pass, setPass] = useState(false);
  const [seconds, setSeconds] = useState(() => timeChoice === "none" ? Infinity : Number(timeChoice) * 60);
  const [whiteSeconds, setWhiteSeconds] = useState(seconds);
  const [blackSeconds, setBlackSeconds] = useState(seconds);
  const chess = useMemo(() => new Chess(fen), [fen]);
  const turn = chess.turn() === "w" ? "white" : "black";
  const turnName = turn === "white" ? operator : friend;
  const status = chess.isCheckmate() ? `${turn === "white" ? friend : operator} wins by checkmate` : chess.isStalemate() ? "Draw - Stalemate" : chess.isDraw() ? "Draw" : chess.isCheck() ? "CHECK!" : `${turnName.toUpperCase()}'S TURN - ${turn === "white" ? "White" : "Black"}`;

  useEffect(() => { if (setup || pass || seconds === Infinity || chess.isGameOver()) return; const timer = window.setInterval(() => turn === "white" ? setWhiteSeconds((s) => Math.max(0, s - 1)) : setBlackSeconds((s) => Math.max(0, s - 1)), 1000); return () => window.clearInterval(timer); }, [setup, pass, seconds, turn, chess]);
  const start = () => { const initial = timeChoice === "none" ? Infinity : Number(timeChoice) * 60; setSeconds(initial); setWhiteSeconds(initial); setBlackSeconds(initial); setFen(new Chess().fen()); setHistory([]); setMoveLabels([]); setSelected(null); setSetup(false); localStorage.setItem("pacinplay:chess:last-mode", "local"); };
  const clickSquare = (square: string) => {
    if (pass || chess.isGameOver()) return;
    const piece = chess.get(square as any);
    if (!selected) { if (piece?.color === chess.turn()) setSelected(square); return; }
    try { const result = applyLocalMove(fen, selected, square); setHistory((items) => [...items, fen]); setMoveLabels((items) => [...items, result.move.san]); setFen(result.next.fen()); setSelected(null); setPass(true); } catch { if (piece?.color === chess.turn()) setSelected(square); else setSelected(null); }
  };
  if (setup) return <main className="pacin-chess-local"><section className="pacin-chess-setup"><img src={PACICHESS_LOGO} alt="PacinPlay" /><div><p className="pacin-kicker">LOCAL PASS-AND-PLAY</p><h1>Operator + Friend</h1><p>Same device · Offline · No extra charge</p></div><label>Operator · White<input value={operator} onChange={(e) => setOperator(e.target.value)} /></label><label>Friend · Black<input value={friend} onChange={(e) => setFriend(e.target.value)} /></label><label>Pick Time<select value={timeChoice} onChange={(e) => setTimeChoice(e.target.value as TimeChoice)}><option value="5">5 min Blitz</option><option value="10">10 min Rapid</option><option value="15">15 min Classic</option><option value="none">No Timer</option></select></label><label>Board Design<select value={boardTheme} onChange={(e) => { const value = e.target.value as BoardThemeId; setBoardTheme(value); localStorage.setItem("pacinplay:chess:board-theme", value); }}><option value="traditional">Classic Brown</option><option value="optimal">Retro Wood</option><option value="futuristic">Ocean Teal</option><option value="dark">Neon Arcade</option></select></label><label className="pacin-chess-toggle"><input type="checkbox" checked={showHelp} onChange={(e) => setShowHelp(e.target.checked)} /> Show Legal Moves</label><label className="pacin-chess-toggle"><input type="checkbox" checked={autoFlip} onChange={(e) => setAutoFlip(e.target.checked)} /> Auto-Flip Board</label><button className="pacin-chess-gold" onClick={start}>Start 2-Player Game</button><button className="pacin-chess-back" onClick={onBack}><ArrowLeft size={16} /> Mode Picker</button></section></main>;
  const orientation = autoFlip ? turn : "white";
  return <main className="pacin-chess-local"><header className="pacin-chess-game-head"><button onClick={onBack} aria-label="Back to mode picker"><ArrowLeft /></button><div><strong>PacinChess · 2-Player</strong><span>{operator} vs {friend} · {boardTheme.replaceAll("-", " ")}</span></div><button onClick={() => setSetup(true)} aria-label="New game"><RotateCcw /></button></header><section className="pacin-chess-timers"><div className={turn === "white" ? "active" : ""}><span>{operator}</span><b>{formatTime(whiteSeconds)}</b></div><div className={turn === "black" ? "active" : ""}><span>{friend}</span><b>{formatTime(blackSeconds)}</b></div></section><div className={`pacin-chess-turn ${turn}`}>{status}</div><section className="pacin-chess-board-wrap"><ChessBoard fen={fen} orientation={orientation} selected={selected} onSquareClick={clickSquare} disabled={Boolean(pass) || chess.isGameOver()} boardTheme={boardTheme} pieceStyle="solid" /></section>{showHelp && <p className="pacin-chess-help">Tap a piece, then tap a glowing legal move. Current player is at the bottom.</p>}<section className="pacin-chess-history"><strong>Move History</strong><span>{moveLabels.length ? moveLabels.map((move, i) => `${Math.floor(i / 2) + 1}${i % 2 ? "…" : "."} ${move}`).join("  ") : "No moves yet"}</span></section><nav className="pacin-chess-controls"><button onClick={() => history.length && (setFen(history.at(-1)!), setHistory((h) => h.slice(0, -1)), setMoveLabels((m) => m.slice(0, -1)))} disabled={!history.length}><RotateCcw /> Undo</button><button onClick={() => setPass(true)}><Users /> Offer Draw</button><button onClick={() => void pacinConfirm("Resign this game?", "Delete this item?").then((accepted) => accepted && setFen(new Chess().fen()))}><Flag /> Resign</button><button onClick={() => setAutoFlip((v) => !v)}><ShieldCheck /> Flip {autoFlip ? "On" : "Off"}</button></nav>{pass && !chess.isGameOver() && <div className="pacin-pass-overlay"><div><Clock3 size={38} /><h2>Pass to {turn === "white" ? operator : friend}</h2><p>Tap Ready when the next player has the device.</p><button className="pacin-chess-gold" onClick={() => setPass(false)}>Ready</button></div></div>}{chess.isGameOver() && <div className="pacin-pass-overlay"><div><h2>{status}</h2><button className="pacin-chess-gold" onClick={start}>Rematch - Same Colors</button><button onClick={onBack}>Back to Mode Picker</button></div></div>}</main>;
}
