import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowLeft, Check, Copy, RotateCcw, Share2, Sparkles } from "lucide-react";
import { PACINGROUNDS_LOGO } from "@/const";
import { applyGroundsMove, cloneGrounds, decodeGrounds, encodeGrounds, getGroundsAIMove, getGroundsMoves, getGroundsWinner, initializeGrounds, GROUNDS_AI_PROFILES, type GroundsAIProfile, type GroundsBoard, type GroundsMove, type GroundsPiece, type GroundsPlayer } from "@shared/pacinGrounds";

type GroundsMode = "ai" | "pvp";
const PLAYER_LABEL: Record<GroundsPlayer, string> = { 1: "Operator", 2: "Saboteur" };
const AI_LABELS: Record<GroundsAIProfile, string> = { sludge: "The Sludge", jalissagee: "Jalisa Gee", demmy: "Demmy", apexprime: "Apex Prime", tee: "Tee" };

function pieceGlyph(piece: GroundsPiece) {
  if (piece === 1) return "●";
  if (piece === 2) return "●";
  if (piece === 3) return "✦";
  if (piece === 4) return "✦";
  return "";
}

function moveKey(move: GroundsMove) { return `${move.from[0]}-${move.from[1]}:${move.to[0]}-${move.to[1]}`; }

export default function PacinGrounds() {
  const [board, setBoard] = useState<GroundsBoard>(() => {
    const params = new URLSearchParams(window.location.search);
    return decodeGrounds(params.get("state") ?? "");
  });
  const [turn, setTurn] = useState<GroundsPlayer>(() => new URLSearchParams(window.location.search).get("turn") === "2" ? 2 : 1);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [mode, setMode] = useState<GroundsMode>("ai");
  const [profile, setProfile] = useState<GroundsAIProfile>("demmy");
  const [status, setStatus] = useState("Select a green asset to reveal its legal leap paths.");
  const [copied, setCopied] = useState(false);
  const winner = getGroundsWinner(board, turn);
  const legalMoves = useMemo(() => getGroundsMoves(board, turn), [board, turn]);
  const selectedMoves = selected ? legalMoves.filter((move) => move.from[0] === selected[0] && move.from[1] === selected[1]) : [];
  const aiProfile = GROUNDS_AI_PROFILES.find((item) => item.id === profile) ?? GROUNDS_AI_PROFILES[2];

  const restart = () => {
    setBoard(initializeGrounds());
    setTurn(1);
    setSelected(null);
    setCopied(false);
    setStatus("Baseline restored. Operator initiative is live.");
  };

  const executeMove = (move: GroundsMove, actor: GroundsPlayer) => {
    const nextBoard = applyGroundsMove(board, move);
    const promoted = actor === 1 && move.to[0] === 0 || actor === 2 && move.to[0] === 7;
    setBoard(nextBoard);
    setSelected(null);
    const nextTurn: GroundsPlayer = actor === 1 ? 2 : 1;
    setTurn(nextTurn);
    setStatus(move.capture ? `${PLAYER_LABEL[actor]} executed a kinetic override.` : promoted ? `${PLAYER_LABEL[actor]} breached the baseline and became Sovereign.` : `${PLAYER_LABEL[nextTurn]} initiative.`);
  };

  const chooseSquare = (row: number, col: number) => {
    if (winner || (mode === "ai" && turn === 2)) return;
    const chosenMove = selectedMoves.find((move) => move.to[0] === row && move.to[1] === col);
    if (chosenMove) { executeMove(chosenMove, turn); return; }
    if (selected && selected[0] === row && selected[1] === col) { setSelected(null); return; }
    if (board[row][col] === 1 || board[row][col] === 3) {
      const hasMove = legalMoves.some((move) => move.from[0] === row && move.from[1] === col);
      setSelected(hasMove ? [row, col] : null);
      setStatus(hasMove ? "Leap path locked. Choose a highlighted landing node." : "That asset is gridlocked. Select another green asset.");
    } else setSelected(null);
  };

  useEffect(() => {
    if (mode !== "ai" || turn !== 2 || winner) return;
    const timer = window.setTimeout(() => {
      const move = getGroundsAIMove(board, profile);
      if (move) executeMove(move, 2);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [mode, turn, winner, board, profile]);

  const shareWhatsApp = () => {
    const url = `${window.location.origin}/grounds?state=${encodeGrounds(board)}&turn=${turn}`;
    const message = `KINETIC STRIKE INBOUND. PacinGrounds awaits your response:\n\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const copyStateLink = async () => {
    const url = `${window.location.origin}/grounds?state=${encodeGrounds(board)}&turn=${turn}`;
    try { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setStatus("State link ready in the share control."); }
  };

  return (
    <main className="grounds-shell">
      <header className="grounds-topbar"><Link href="/" className="grounds-back"><ArrowLeft size={16} /> Hub</Link><div className="grounds-brand"><img src={PACINGROUNDS_LOGO} alt="PacinGrounds" /><span>PACIN<span>GROUNDS</span></span></div><span className="grounds-online">8×8 / LOCAL</span></header>
      <section className="grounds-intro"><div className="grounds-eyebrow"><Sparkles size={14} /> PACINLEAP / TACTICAL OVERRIDE</div><h1>Own the <strong>ground.</strong></h1><p>Jump opposing assets across the operational matrix. Capture by leaping, breach the far baseline, and promote standard nodes into Sovereign Assets.</p></section>
      <section className="grounds-control-panel">
        <div className="grounds-mode-tabs"><button type="button" className={mode === "ai" ? "is-selected" : ""} onClick={() => { setMode("ai"); restart(); }}>Practice vs AI</button><button type="button" className={mode === "pvp" ? "is-selected" : ""} onClick={() => { setMode("pvp"); restart(); }}>Local 1-on-1</button></div>
        {mode === "ai" && <div className="grounds-ai-select"><span className="grounds-panel-label">5-TIER ADVERSARY MATRIX</span><div className="grounds-ai-grid">{GROUNDS_AI_PROFILES.map((item) => <button type="button" key={item.id} className={profile === item.id ? "grounds-ai-card is-selected" : "grounds-ai-card"} onClick={() => { setProfile(item.id); restart(); }}><b>{item.name}</b><small>DEPTH {item.depth} / {item.subtitle}</small><span>{item.description}</span></button>)}</div></div>}
        <div className="grounds-actions"><button type="button" onClick={shareWhatsApp}><Share2 size={15} /> WhatsApp state</button><button type="button" onClick={copyStateLink}>{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy state link"}</button><button type="button" onClick={restart}><RotateCcw size={15} /> Restart</button></div>
      </section>
      <section className="grounds-layout">
        <div className="grounds-board-wrap"><div className="grounds-board-head"><span>{winner ? `${PLAYER_LABEL[winner]} wins the matrix.` : `${PLAYER_LABEL[turn]} initiative`}</span><small>{legalMoves.some((move) => move.capture) ? "FORCED JUMPS ACTIVE" : "DIAGONAL STEPS ACTIVE"}</small></div><div className="grounds-board" role="grid" aria-label="PacinGrounds 8 by 8 leap board">{board.map((row, rowIndex) => row.map((piece, colIndex) => { const isDark = (rowIndex + colIndex) % 2 === 1; const isSelected = selected?.[0] === rowIndex && selected?.[1] === colIndex; const move = selectedMoves.find((candidate) => candidate.to[0] === rowIndex && candidate.to[1] === colIndex); const pieceOwner = piece === 1 || piece === 3 ? 1 : piece === 2 || piece === 4 ? 2 : null; return <button type="button" role="gridcell" key={`${rowIndex}-${colIndex}`} className={`grounds-square ${isDark ? "is-dark" : "is-light"} ${isSelected ? "is-selected" : ""} ${move ? "is-target" : ""}`} onClick={() => chooseSquare(rowIndex, colIndex)} aria-label={`${rowIndex + 1}, ${colIndex + 1}${pieceOwner ? ` ${PLAYER_LABEL[pieceOwner]}` : " empty"}`}>{piece > 0 && <span className={`grounds-piece ${pieceOwner === 1 ? "operator-piece" : "saboteur-piece"} ${piece === 3 || piece === 4 ? "sovereign-piece" : ""}`}>{pieceGlyph(piece)}</span>}{move && <i className={move.capture ? "capture-hint" : "move-hint"}>{move.capture ? "×" : ""}</i>}</button>; }))}</div><div className="grounds-legend"><span><i className="legend-node operator-node">●</i> Operator</span><span><i className="legend-node saboteur-node">●</i> {mode === "ai" ? aiProfile.name : "Operator 2"}</span><span><i className="legend-node sovereign-node">✦</i> Sovereign</span></div></div>
        <aside className="grounds-report"><span className="grounds-panel-label">OPERATIONAL REPORT</span><h2>{winner ? "Matrix resolved" : "Leap protocol"}</h2><p>{status}</p><div className="grounds-stat"><span>GREEN ASSETS</span><b>{board.flat().filter((piece) => piece === 1 || piece === 3).length}</b></div><div className="grounds-stat"><span>CRIMSON ASSETS</span><b>{board.flat().filter((piece) => piece === 2 || piece === 4).length}</b></div><div className="grounds-rules"><strong>Rules of engagement</strong><p>Diagonal steps move one node. A jump over an opposing asset captures it, and any available jump is mandatory. Reach the far baseline to become a Sovereign that can move in either direction.</p></div></aside>
      </section>
      <footer className="grounds-footer">PacinGrounds / PacinLeap · state compression is local and share-ready</footer>
    </main>
  );
}
