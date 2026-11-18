import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowLeft, Check, Copy, History, RotateCcw, Share2, Sparkles } from "lucide-react";
import { PACICHESS_LOGO, PACINLEAP_LOGO, PACIN_RIPOSTE_AVATARS } from "@/const";
import { sounds } from "@/lib/sounds";
import { getUserAvatar, PROFILE_AVATARS } from "@shared/userProfile";
import { applyUnifiedKcDelta, readUnifiedKc } from "@shared/kineticArbitrage";
import { applyGroundsMove, cloneGrounds, decodeGrounds, encodeGrounds, getGroundsAIMove, getGroundsContinuationMoves, getGroundsMoves, getGroundsWinner, initializeGrounds, nextGroundsPlayer, GROUNDS_AI_PROFILES, type GroundsAIProfile, type GroundsBoard, type GroundsMove, type GroundsPiece, type GroundsPlayer } from "@shared/pacinGrounds";

type GroundsMode = "ai" | "pvp";
const PLAYER_LABEL: Record<GroundsPlayer, string> = { 1: "Operator", 2: "Saboteur" };
const AI_LABELS: Record<GroundsAIProfile, string> = { sludge: "The Sludge", jalissagee: "Jalisa Gee", demmy: "Demmy", apexprime: "Apex Prime", tee: "Tee", qi: "Qi" };
const GROUNDS_AI_ART: Record<GroundsAIProfile, string> = { sludge: PACIN_RIPOSTE_AVATARS[4].image, jalissagee: PACIN_RIPOSTE_AVATARS[1].image, demmy: PACIN_RIPOSTE_AVATARS[0].image, apexprime: PACIN_RIPOSTE_AVATARS[3].image, tee: PACIN_RIPOSTE_AVATARS[2].image, qi: PACICHESS_LOGO };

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
  const [mode, setMode] = useState<GroundsMode>(() => new URLSearchParams(window.location.search).get("mode") === "pvp" ? "pvp" : "ai");
  const [profile, setProfile] = useState<GroundsAIProfile>("demmy");
  const [status, setStatus] = useState("Select an active asset to reveal its legal leap paths.");
  const [playerOneName, setPlayerOneName] = useState("Operator 1");
  const [playerTwoName, setPlayerTwoName] = useState("Operator 2");
  const [playerOneAvatarId, setPlayerOneAvatarId] = useState("fox");
  const [playerTwoAvatarId, setPlayerTwoAvatarId] = useState("lion");
  const gameGeneration = useRef(0);
  const levelActionLock = useRef(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<Array<{ board: GroundsBoard; turn: GroundsPlayer }>>([]);
  const [forcedPiece, setForcedPiece] = useState<[number, number] | null>(null);
  const [quietPlyCount, setQuietPlyCount] = useState(0);
  const [positionCounts, setPositionCounts] = useState<Record<string, number>>(() => ({ [encodeGrounds(board)]: 1 }));
  const [level, setLevel] = useState(() => {
    const stored = Number(window.localStorage.getItem("pacinggrounds:level"));
    return Number.isInteger(stored) && stored > 0 ? stored : 1;
  });
  const [kcBank, setKcBank] = useState(() => readUnifiedKc(0));
  const celebratedOutcomeRef = useRef<string | null>(null);
  const winner = getGroundsWinner(board, turn);
  const draw = quietPlyCount >= 80 || Object.values(positionCounts).some((count) => count >= 3);
  const gameOver = Boolean(winner || draw);
  const legalMoves = useMemo(() => forcedPiece ? getGroundsContinuationMoves(board, turn, forcedPiece) : getGroundsMoves(board, turn), [board, turn, forcedPiece]);
  const selectedMoves = selected ? legalMoves.filter((move) => move.from[0] === selected[0] && move.from[1] === selected[1]) : [];
  const aiProfile = GROUNDS_AI_PROFILES.find((item) => item.id === profile) ?? GROUNDS_AI_PROFILES[2];
  const playerOneAvatar = getUserAvatar(playerOneAvatarId);
  const playerTwoAvatar = getUserAvatar(playerTwoAvatarId);
  const activeName = turn === 1 ? playerOneName : mode === "ai" ? aiProfile.name : playerTwoName;
  const activeAvatar = turn === 1 ? playerOneAvatar : playerTwoAvatar;
  const predatorCount = mode === "ai" ? 1 : 0;
  const predatorSpeed = mode === "ai" ? Math.max(180, 650 - (level - 1) * 40) : 0;
  const nodesLeft = board.flat().filter((piece) => piece === 0).length;

  useEffect(() => {
    if (!gameOver) return;
    const marker = winner ? `winner:${winner}` : "draw";
    if (celebratedOutcomeRef.current === marker) return;
    celebratedOutcomeRef.current = marker;
    if (winner === 1) sounds.playWin();
    else sounds.playLoss();
  }, [gameOver, winner]);

  useEffect(() => {
    window.localStorage.setItem("pacinggrounds:level", String(level));
  }, [level]);

  useEffect(() => {
    const sync = () => setKcBank(readUnifiedKc(0));
    window.addEventListener("pacin:kc-sync", sync);
    return () => window.removeEventListener("pacin:kc-sync", sync);
  }, []);

  const restart = (nextMode: GroundsMode = mode) => {
    gameGeneration.current += 1;
    setBoard(initializeGrounds());
    setTurn(1);
    setSelected(null);
    setCopied(false);
    setHistory([]);
    setForcedPiece(null);
    setQuietPlyCount(0);
    setPositionCounts({ [encodeGrounds(initializeGrounds())]: 1 });
    setStatus(nextMode === "pvp" ? `${playerOneName} starts. Select an active asset.` : "Baseline restored. Operator initiative is live.");
  };

  const startNextLevel = () => {
    if (!winner || levelActionLock.current) return;
    levelActionLock.current = true;
    window.setTimeout(() => { levelActionLock.current = false; }, 500);
    if (winner === 1) setKcBank(applyUnifiedKcDelta(100 + level * 15, `PacinGrounds level ${level} secured`, "Downtown"));
    setLevel((current) => current + 1);
    restart(mode);
    setStatus(`Level ${level + 1} active. ${mode === "ai" ? "Opponent response window tightened." : "Pass-and-play baseline reset."}`);
  };

  const handleOverlayAction = () => {
    if (levelActionLock.current) return;
    if (draw) {
      levelActionLock.current = true;
      window.setTimeout(() => { levelActionLock.current = false; }, 500);
      restart(mode);
      return;
    }
    startNextLevel();
  };

  const executeMove = (move: GroundsMove, actor: GroundsPlayer) => {
    const previousBoard = cloneGrounds(board);
    const nextBoard = applyGroundsMove(board, move);
    const promoted = actor === 1 && move.to[0] === 0 || actor === 2 && move.to[0] === 7;
    const continuationMoves = move.capture && !promoted ? getGroundsContinuationMoves(nextBoard, actor, move.to) : [];
    const nextQuietPlyCount = move.capture || promoted ? 0 : quietPlyCount + 1;
    const positionKey = encodeGrounds(nextBoard);
    const nextPositionCounts = { ...positionCounts, [positionKey]: (positionCounts[positionKey] ?? 0) + 1 };
    setHistory((previous) => [...previous, { board: previousBoard, turn }].slice(-8));
    setBoard(nextBoard);
    setQuietPlyCount(nextQuietPlyCount);
    setPositionCounts(nextPositionCounts);
    const actorName = actor === 1 ? playerOneName : mode === "ai" ? aiProfile.name : playerTwoName;
    if (continuationMoves.length > 0) {
      setForcedPiece(move.to);
      setSelected(move.to);
      setTurn(actor);
      setStatus(`${actorName} must continue the jump. Choose another highlighted landing square.`);
      return;
    }
    setForcedPiece(null);
    setSelected(null);
    const nextTurn: GroundsPlayer = nextGroundsPlayer(actor);
    setTurn(nextTurn);
    const nextName = nextTurn === 1 ? playerOneName : mode === "ai" ? aiProfile.name : playerTwoName;
    const repetitionDraw = nextPositionCounts[positionKey] >= 3;
    const drawNow = nextQuietPlyCount >= 80 || repetitionDraw;
    setStatus(drawNow ? "Draw declared: no capture or promotion for 40 moves, or the position repeated three times." : move.capture ? `${actorName} executed a mandatory capture.` : promoted ? `${actorName} reached the back rank and was crowned king.` : `${nextName} initiative.`);
  };

  const chooseSquare = (row: number, col: number) => {
    if (gameOver || (mode === "ai" && turn === 2)) return;
    const chosenMove = selectedMoves.find((move) => move.to[0] === row && move.to[1] === col);
    if (chosenMove) { executeMove(chosenMove, turn); return; }
    if (selected && selected[0] === row && selected[1] === col) { setSelected(null); return; }
    const belongsToTurn = turn === 1 ? board[row][col] === 1 || board[row][col] === 3 : board[row][col] === 2 || board[row][col] === 4;
    if (belongsToTurn) {
      const hasMove = legalMoves.some((move) => move.from[0] === row && move.from[1] === col);
      setSelected(hasMove ? [row, col] : null);
      setStatus(hasMove ? "Leap path locked. Choose a highlighted landing node." : "That asset is gridlocked. Select another active asset.");
    } else setSelected(null);
  };

  useEffect(() => {
    if (mode !== "ai" || turn !== 2 || gameOver) return;
    const generation = gameGeneration.current;
    const timer = window.setTimeout(() => {
      if (generation !== gameGeneration.current) return;
      const move = forcedPiece ? getGroundsContinuationMoves(board, 2, forcedPiece)[0] : getGroundsAIMove(board, profile);
      if (move) executeMove(move, 2);
    }, predatorSpeed);
    return () => window.clearTimeout(timer);
  }, [mode, turn, gameOver, board, profile, forcedPiece]);

  const undoLastMove = () => {
    if (history.length === 0) return;
    gameGeneration.current += 1;
    const undoCount = mode === "ai" && turn === 1 && history.length >= 2 ? 2 : 1;
    const target = history[history.length - undoCount];
    if (!target) return;
    setBoard(cloneGrounds(target.board));
    setTurn(target.turn);
    setSelected(null);
    setHistory((previous) => previous.slice(0, -undoCount));
    setStatus(mode === "ai" && undoCount === 2 ? "Last exchange withdrawn. Operator initiative restored." : "Last move withdrawn. Select an active asset.");
  };

  const passDevice = () => {
    if (mode !== "pvp" || gameOver) return;
    gameGeneration.current += 1;
    setSelected(null);
    const nextTurn: GroundsPlayer = nextGroundsPlayer(turn);
    setTurn(nextTurn);
    setStatus(`${nextTurn === 1 ? playerOneName : playerTwoName} initiative. Device passed safely.`);
  };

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
      <header className="grounds-topbar"><Link href="/" className="grounds-back"><ArrowLeft size={16} /> Hub</Link><div className="grounds-brand"><img src={PACINLEAP_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PACIN<span>LEAP</span></span></div><span className="grounds-online">8×8 / LOCAL</span></header>
      <section className="grounds-intro"><div className="grounds-eyebrow"><Sparkles size={14} /> PACINLEAP / TACTICAL OVERRIDE</div><h1>Own the <strong>ground.</strong></h1><p>Classic checkers on an 8×8 board. Move diagonally on dark squares, capture whenever required, continue every available double jump, and crown pieces that reach the far back row.</p></section>
      <section id="levelHUD" className="grounds-level-hud" aria-label="PacinGrounds level status"><div>LEVEL <b>{level}</b> / ∞</div><div>PREDATORS <b>{predatorCount}</b> × <b>{predatorSpeed ? `${predatorSpeed}ms` : "PVP"}</b></div><div>NODES <b>{nodesLeft}</b> LEFT</div><div>KC BANK <b>${kcBank.toLocaleString()}</b></div></section>
      {gameOver && <div id="nextLevelScreen" className="grounds-next-level" role="dialog" aria-modal="true" aria-labelledby="grounds-win-title"><div><div id="grounds-win-title" className="grounds-win-title">{draw ? "DRAW DECLARED" : "GRID SECURED"}</div><div className="grounds-win-stats">{draw ? "No capture or promotion for 40 moves, or the same position repeated three times." : `${winner === 1 ? playerOneName : mode === "ai" ? aiProfile.name : playerTwoName} secured the board with ${board.flat().filter((piece) => piece > 0).length} active pieces remaining.`}</div><div className="grounds-win-evolution">{draw ? "RESET THE BOARD TO RUN IT AGAIN" : "OPPONENT EVOLVING · SPEED TIGHTENS EACH LEVEL"}</div><button type="button" onPointerUp={(event) => { event.preventDefault(); handleOverlayAction(); }} onClick={handleOverlayAction}>{draw ? "Restart match" : `Start level ${level + 1}`}</button></div></div>}
      <section className="grounds-control-panel">
        <div className="grounds-mode-tabs"><button type="button" className={mode === "ai" ? "is-selected" : ""} onClick={() => { setMode("ai"); restart("ai"); }}>Practice vs Virtual Opponent</button><button type="button" className={mode === "pvp" ? "is-selected" : ""} onClick={() => { setMode("pvp"); restart("pvp"); }}>Local 1-on-1</button></div>
        {mode === "ai" && <div className="grounds-ai-select"><span className="grounds-panel-label">5-TIER ADVERSARY MATRIX</span><div className="grounds-ai-grid">{GROUNDS_AI_PROFILES.map((item) => <button type="button" key={item.id} className={profile === item.id ? "grounds-ai-card is-selected" : "grounds-ai-card"} onClick={() => { setProfile(item.id); restart(); }}><img src={GROUNDS_AI_ART[item.id]} alt="PacinGuy Productions- PcinGame Universe" /><span className="grounds-ai-copy"><b>{item.name}</b><small>DEPTH {item.depth} / {item.subtitle}</small><span>{item.description}</span></span></button>)}</div></div>}
        {mode === "pvp" && <div className="grounds-local-players"><span className="grounds-panel-label">PASS-AND-PLAY IDENTITIES</span><p className="grounds-mode-copy">Choose a name and a standard PacinGame emoji for each operator. After every move, use Pass device to hand the same screen to the next player.</p><div className="grounds-player-grid"><div className="grounds-player-card operator-card"><label htmlFor="grounds-player-one">GREEN OPERATOR</label><input id="grounds-player-one" value={playerOneName} maxLength={20} autoComplete="nickname" onChange={(event) => setPlayerOneName(event.target.value)} onBlur={() => { if (!playerOneName.trim()) setPlayerOneName("Operator 1"); }} /><div className="grounds-emoji-row">{PROFILE_AVATARS.map((avatar) => <button type="button" key={avatar.id} title={avatar.name} aria-label={`Choose ${avatar.name} for ${playerOneName}`} className={playerOneAvatarId === avatar.id ? "is-selected" : ""} onClick={() => setPlayerOneAvatarId(avatar.id)}>{avatar.emoji}</button>)}</div></div><div className="grounds-player-card saboteur-card"><label htmlFor="grounds-player-two">CRIMSON OPERATOR</label><input id="grounds-player-two" value={playerTwoName} maxLength={20} autoComplete="nickname" onChange={(event) => setPlayerTwoName(event.target.value)} onBlur={() => { if (!playerTwoName.trim()) setPlayerTwoName("Operator 2"); }} /><div className="grounds-emoji-row">{PROFILE_AVATARS.map((avatar) => <button type="button" key={avatar.id} title={avatar.name} aria-label={`Choose ${avatar.name} for ${playerTwoName}`} className={playerTwoAvatarId === avatar.id ? "is-selected" : ""} onClick={() => setPlayerTwoAvatarId(avatar.id)}>{avatar.emoji}</button>)}</div></div></div></div>}
        <div className="grounds-actions"><button type="button" onClick={shareWhatsApp}><Share2 size={15} /> WhatsApp state</button><button type="button" onClick={copyStateLink}>{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy state link"}</button>{mode === "pvp" && <button type="button" onClick={passDevice}>Pass device</button>}<button type="button" onClick={undoLastMove} disabled={history.length === 0}><History size={15} /> Take back</button><button type="button" onClick={() => restart()}><RotateCcw size={15} /> Restart</button></div>
      </section>
      <section className="grounds-layout">
        <div className="grounds-board-wrap"><div className="grounds-board-head"><span>{winner ? `${winner === 1 ? playerOneName : mode === "ai" ? aiProfile.name : playerTwoName} wins the matrix.` : `${activeAvatar.emoji} ${activeName} initiative`}</span><small>{forcedPiece ? "DOUBLE JUMP REQUIRED" : legalMoves.some((move) => move.capture) ? "CAPTURE REQUIRED" : "DIAGONAL STEP"}</small></div><div className="grounds-board" role="grid" aria-label="PacinLeap 8 by 8 leap board">{board.map((row, rowIndex) => row.map((piece, colIndex) => { const isDark = (rowIndex + colIndex) % 2 === 1; const isSelected = selected?.[0] === rowIndex && selected?.[1] === colIndex; const move = selectedMoves.find((candidate) => candidate.to[0] === rowIndex && candidate.to[1] === colIndex); const pieceOwner = piece === 1 || piece === 3 ? 1 : piece === 2 || piece === 4 ? 2 : null; return <button type="button" role="gridcell" key={`${rowIndex}-${colIndex}`} className={`grounds-square ${isDark ? "is-dark" : "is-light"} ${isSelected ? "is-selected" : ""} ${move ? "is-target" : ""}`} onClick={() => chooseSquare(rowIndex, colIndex)} aria-label={`${rowIndex + 1}, ${colIndex + 1}${pieceOwner ? ` ${PLAYER_LABEL[pieceOwner]}` : " empty"}`}>{piece > 0 && <span className={`grounds-piece ${pieceOwner === 1 ? "operator-piece" : "saboteur-piece"} ${piece === 3 || piece === 4 ? "sovereign-piece" : ""}`}>{pieceGlyph(piece)}</span>}{move && <i className={move.capture ? "capture-hint" : "move-hint"}>{move.capture ? "×" : ""}</i>}</button>; }))}</div><div className="grounds-legend"><span><i className="legend-node operator-node">{playerOneAvatar.emoji}</i> {playerOneName}</span><span><i className="legend-node saboteur-node">{playerTwoAvatar.emoji}</i> {mode === "ai" ? aiProfile.name : playerTwoName}</span><span><i className="legend-node sovereign-node">✦</i> Sovereign</span></div></div>
        <aside className="grounds-report"><span className="grounds-panel-label">OPERATIONAL REPORT</span><h2>{winner ? "Matrix resolved" : "Leap protocol"}</h2><p>{status}</p><div className="grounds-turn-chip">{activeAvatar.emoji} {activeName}{mode === "pvp" ? " · pass-and-play" : " · local Virtual Opponent"}</div><div className="grounds-stat"><span>GREEN ASSETS</span><b>{board.flat().filter((piece) => piece === 1 || piece === 3).length}</b></div><div className="grounds-stat"><span>CRIMSON ASSETS</span><b>{board.flat().filter((piece) => piece === 2 || piece === 4).length}</b></div><div className="grounds-rules"><strong>Rules of engagement</strong><p>Diagonal steps move one node. A jump over an opposing asset captures it, and any available jump is mandatory. Reach the far baseline to become a Sovereign that can move in either direction.</p></div></aside>
      </section>
      <footer className="grounds-footer">PacinLeap · state compression is local and share-ready</footer>
    </main>
  );
}
