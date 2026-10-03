import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Crown, LoaderCircle, RotateCcw, ShieldCheck, Sparkles, WifiOff } from "lucide-react";
import { Link } from "wouter";
import { Chess } from "chess.js";
import ChessBoard from "@/components/ChessBoard";
import MoveSuggestions from "@/components/MoveSuggestions";
import ProductionCredit from "@/components/ProductionCredit";
import { sounds } from "@/lib/sounds";
import { getAIMove, OPPONENTS, resolveOpponentId, type OpponentId } from "../../../shared/aiEngine";
import { readPacingStorage, writePacingStorage } from "../../../shared/storage";
import { DEFAULT_PIECE_STYLE, type BoardThemeId, type PieceStyleId } from "../../../shared/pieceStyles";
import ChessFloatingControls from "@/components/ChessFloatingControls";
import { PACICHESS_LOGO, PACINGUY_PRODUCTIONS_LOGO } from "@/const";

 type PlayerColor = "white" | "black";
type MatchStatus = "active" | "checkmate" | "stalemate" | "draw";
type MoveRecord = { san: string; from: string; to: string; color: "w" | "b"; moveNumber: number };
type Snapshot = { fen: string; moveHistory: MoveRecord[]; status: MatchStatus; result: string | null };
type PersistedMatch = {
  opponent: OpponentId;
  playerColor: PlayerColor;
  fen: string;
  moveHistory: MoveRecord[];
  undoStack: Snapshot[];
  status: MatchStatus;
  result: string | null;
};

const STORAGE_SUFFIX = "offline:practice";
const STYLE_STORAGE_SUFFIX = "piece:style";
const AI_DELAY_MS = 1100;

function cap(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getOutcome(board: Chess): { status: MatchStatus; result: string | null } {
  if (board.isCheckmate()) {
    const winner = board.turn() === "w" ? "black" : "white";
    return { status: "checkmate", result: `${cap(winner)} wins by checkmate` };
  }
  if (board.isStalemate()) return { status: "stalemate", result: "You’ve achieved a stalemate" };
  if (board.isDraw()) return { status: "draw", result: "The game ended in a draw" };
  return { status: "active", result: null };
}

function loadSavedMatch(): PersistedMatch | null {
  try {
    const saved = readPacingStorage(window.localStorage, STORAGE_SUFFIX);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as PersistedMatch & { opponent?: string };
    if (!parsed?.opponent || !parsed?.fen || !parsed?.playerColor) return null;
    return { ...parsed, opponent: resolveOpponentId(parsed.opponent) } as PersistedMatch;
  } catch {
    return null;
  }
}

function makeInitialMatch(opponent: OpponentId, playerColor: PlayerColor): PersistedMatch {
  const board = new Chess();
  const history: MoveRecord[] = [];
  if (playerColor === "black") {
    const aiMove = getAIMove(board, opponent);
    const played = board.move({ from: aiMove.from, to: aiMove.to, promotion: aiMove.promotion ?? "q" });
    history.push({ san: played.san, from: played.from, to: played.to, color: played.color, moveNumber: 1 });
  }
  const outcome = getOutcome(board);
  return { opponent, playerColor, fen: board.fen(), moveHistory: history, undoStack: [], ...outcome };
}

function buildAnalysis(history: MoveRecord[], playerColor: PlayerColor, opponentName: string, matchStatus: MatchStatus, result: string | null) {
  const playerMoves = history.filter((move) => move.color === (playerColor === "white" ? "w" : "b"));
  const captures = playerMoves.filter((move) => move.san.includes("x")).length;
  const checks = playerMoves.filter((move) => move.san.includes("+") || move.san.includes("#")).length;
  const castles = playerMoves.some((move) => move.san.startsWith("O-O"));
  const minorDevelopments = playerMoves.filter((move) => /^[NB]/.test(move.san)).length;
  const openingNeedsWork = playerMoves.length < 6;
  const summary = matchStatus === "stalemate"
    ? `Against ${opponentName}, you held the position together for ${playerMoves.length} moves before it became a stalemate. You created ${captures} capture${captures === 1 ? "" : "s"} and ${checks} check${checks === 1 ? "" : "s"}; next, practice keeping a useful legal move available while converting space or material.`
    : matchStatus === "checkmate" && result?.toLowerCase().includes(`${playerColor} wins`)
      ? `You finished ${opponentName} after ${playerMoves.length} moves. The game featured ${captures} capture${captures === 1 ? "" : "s"}, ${checks} check${checks === 1 ? "" : "s"}, and ${castles ? "a castled king" : "an exposed king plan"}. Replaying the decisive sequence can help you reproduce the same clarity under pressure.`
      : matchStatus === "checkmate"
        ? `${opponentName} found checkmate after a ${history.length}-move practice battle. You still created ${captures} capture${captures === 1 ? "" : "s"} and ${checks} check${checks === 1 ? "" : "s"}, giving you concrete moments to study. Start your review at the first forcing sequence that narrowed your king’s escape squares.`
        : `This ${history.length}-move practice game against ${opponentName} gave you a clear training position. You made ${captures} capture${captures === 1 ? "" : "s"} and ${checks} check${checks === 1 ? "" : "s"}; use the move log to revisit one turning point and compare your idea with the opponent’s strongest reply.`;

  const successes = [
    playerMoves.length > 0 ? `You kept the position moving with ${playerMoves.length} deliberate player turns.` : "You opened the practice board and reviewed the starting position.",
    captures > 0 ? `You recognized ${captures} material-winning moment${captures === 1 ? "" : "s"}.` : "You avoided careless exchanges and protected your material.",
    checks > 0 ? `You created ${checks} forcing check${checks === 1 ? "" : "s"} to make the opponent respond.` : "You stayed patient and continued building board awareness.",
    minorDevelopments >= 2 ? "Your knights and bishops participated instead of leaving the work to one piece." : castles ? "You improved king safety by castling at a useful moment." : "You kept making legal decisions against a specialized opponent.",
  ];

  const improvements = [
    ...(openingNeedsWork ? ["Use the first phase to develop both knights and a bishop before moving the same piece again."] : []),
    ...(minorDevelopments < 2 ? ["Bring more minor pieces to active squares so your plan has enough support."] : []),
    ...(!castles && playerMoves.length >= 6 ? ["Plan king safety earlier: castle when practical or create a clear shelter before opening the center."] : []),
    ...(captures === 0 ? ["After every opponent move, scan checks, captures, and threats before choosing a quiet move."] : []),
    ...(checks === 0 && playerMoves.length >= 5 ? ["Look for forcing checks that gain a tempo and turn your idea into the opponent’s problem."] : []),
    ...(captures >= 3 ? ["Before exchanging again, compare king safety, activity, and the resulting endgame—not just the capture count."] : []),
    "Review one turning point in the move log and name the opponent’s strongest reply before choosing your next plan.",
    "Practice converting extra space or material in simplified positions instead of rushing for a flashy finish.",
  ];

  return {
    summary,
    successes: Array.from(new Set(successes)).slice(0, 4),
    improvements: Array.from(new Set(improvements)).slice(0, 3),
  };
}

export default function OfflineGame() {
  const [savedMatch, setSavedMatch] = useState<PersistedMatch | null>(() => loadSavedMatch());
  const [opponent, setOpponent] = useState<OpponentId>(() => loadSavedMatch()?.opponent ?? "demmy");
  const [playerColor, setPlayerColor] = useState<PlayerColor>(() => loadSavedMatch()?.playerColor ?? "white");
  const [fen, setFen] = useState(() => savedMatch?.fen ?? new Chess().fen());
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>(() => savedMatch?.moveHistory ?? []);
  const [undoStack, setUndoStack] = useState<Snapshot[]>(() => savedMatch?.undoStack ?? []);
  const [status, setStatus] = useState<MatchStatus>(() => savedMatch?.status ?? "active");
  const [result, setResult] = useState<string | null>(() => savedMatch?.result ?? null);
  const celebratedResultRef = useRef<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [promotionData, setPromotionData] = useState<{ from: string; to: string } | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [showSetup, setShowSetup] = useState(!savedMatch);
  const [pieceStyle, setPieceStyle] = useState<PieceStyleId>(() => {
    try {
      return (readPacingStorage(window.localStorage, STYLE_STORAGE_SUFFIX) as PieceStyleId) ?? DEFAULT_PIECE_STYLE;
    } catch {
      return DEFAULT_PIECE_STYLE;
    }
  });
  const [boardTheme, setBoardTheme] = useState<BoardThemeId>(() => {
    try {
      return (readPacingStorage(window.localStorage, "board:theme") as BoardThemeId) ?? "traditional";
    } catch {
      return "traditional";
    }
  });

  useEffect(() => {
    try {
      writePacingStorage(window.localStorage, STYLE_STORAGE_SUFFIX, pieceStyle);
      writePacingStorage(window.localStorage, "board:theme", boardTheme);
    } catch {}
  }, [pieceStyle, boardTheme]);
  const aiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const board = useMemo(() => new Chess(fen), [fen]);
  const opponentProfile = OPPONENTS[opponent];
  const playerTurn = playerColor === "white" ? "w" : "b";
  const yourTurn = status === "active" && board.turn() === playerTurn && !aiThinking;
  const matchComplete = status !== "active";
  const analysis = useMemo(() => matchComplete ? buildAnalysis(moveHistory, playerColor, opponentProfile.name, status, result) : null, [matchComplete, moveHistory, playerColor, opponentProfile.name, status, result]);

  useEffect(() => {
    if (!matchComplete) return;
    const marker = `${status}:${result ?? ""}`;
    if (celebratedResultRef.current === marker) return;
    celebratedResultRef.current = marker;
    if (result?.toLowerCase().includes(`${playerColor} wins`)) sounds.playWin();
    else sounds.playLoss();
  }, [matchComplete, status, result, playerColor]);

  useEffect(() => {
    const persisted: PersistedMatch = { opponent, playerColor, fen, moveHistory, undoStack, status, result };
    writePacingStorage(window.localStorage, STORAGE_SUFFIX, JSON.stringify(persisted));
  }, [opponent, playerColor, fen, moveHistory, undoStack, status, result]);

  useEffect(() => () => {
    if (aiTimer.current) clearTimeout(aiTimer.current);
  }, []);

  const startMatch = (nextOpponent: OpponentId = opponent, nextColor: PlayerColor = playerColor) => {
    if (aiTimer.current) clearTimeout(aiTimer.current);
    const next = makeInitialMatch(nextOpponent, nextColor);
    setOpponent(nextOpponent);
    setPlayerColor(nextColor);
    setFen(next.fen);
    setMoveHistory(next.moveHistory);
    setUndoStack([]);
    setStatus(next.status);
    setResult(next.result);
    setSelected(null);
    setPromotionData(null);
    setAiThinking(false);
    setSavedMatch(next);
    setShowSetup(false);
  };

  const applyAiTurn = (position: string, currentHistory: MoveRecord[]) => {
    const aiBoard = new Chess(position);
    if (aiBoard.isGameOver() || aiBoard.turn() === playerTurn) {
      const outcome = getOutcome(aiBoard);
      setFen(aiBoard.fen());
      setStatus(outcome.status);
      setResult(outcome.result);
      setAiThinking(false);
      return;
    }
    const aiMove = getAIMove(aiBoard, opponent);
    const played = aiBoard.move({ from: aiMove.from, to: aiMove.to, promotion: aiMove.promotion ?? "q" });
    const nextHistory = [...currentHistory, { san: played.san, from: played.from, to: played.to, color: played.color, moveNumber: Math.ceil((currentHistory.length + 1) / 2) }];
    const outcome = getOutcome(aiBoard);
    setFen(aiBoard.fen());
    setMoveHistory(nextHistory);
    setStatus(outcome.status);
    setResult(outcome.result);
    setAiThinking(false);
    if (played.captured) sounds.playCapture(); else sounds.playMove();
    if (outcome.status === "checkmate") sounds.playCheckmate();
  };

  const performPlayerMove = (from: string, to: string, promotion?: "q" | "r" | "b" | "n") => {
    const nextBoard = new Chess(fen);
    const played = nextBoard.move({ from, to, promotion });
    if (!played) return;
    const snapshot: Snapshot = { fen, moveHistory, status, result };
    const nextHistory = [...moveHistory, { san: played.san, from: played.from, to: played.to, color: played.color, moveNumber: Math.ceil((moveHistory.length + 1) / 2) }];
    const nextOutcome = getOutcome(nextBoard);
    setUndoStack((current) => [...current, snapshot].slice(-3));
    setFen(nextBoard.fen());
    setMoveHistory(nextHistory);
    setStatus(nextOutcome.status);
    setResult(nextOutcome.result);
    setSelected(null);
    if (played.captured) sounds.playCapture(); else sounds.playMove();
    if (nextOutcome.status !== "active") {
      if (nextOutcome.status === "checkmate") sounds.playCheckmate();
      return;
    }
    setAiThinking(true);
    aiTimer.current = setTimeout(() => applyAiTurn(nextBoard.fen(), nextHistory), AI_DELAY_MS);
  };

  const handleSquareClick = (square: string) => {
    if (!yourTurn || matchComplete) return;
    const piece = board.get(square as any);
    if (!selected) {
      if (piece?.color !== playerTurn) return;
      setSelected(square);
      sounds.playPieceSelect();
      return;
    }
    if (piece?.color === playerTurn) {
      setSelected(square);
      sounds.playPieceSelect();
      return;
    }
    const legalMoves = board.moves({ square: selected as any, verbose: true }) as any[];
    const move = legalMoves.find((candidate) => candidate.to === square);
    if (!move) {
      setSelected(null);
      return;
    }
    if (move.promotion) {
      setPromotionData({ from: selected, to: square });
      setSelected(null);
      sounds.playMove();
      return;
    }
    performPlayerMove(selected, square);
  };

  const handlePromotion = (piece: "q" | "r" | "b" | "n") => {
    if (!promotionData) return;
    const pending = promotionData;
    setPromotionData(null);
    sounds.playPromotion();
    performPlayerMove(pending.from, pending.to, piece);
  };

  const undo = () => {
    if (aiThinking || undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setFen(previous.fen);
    setMoveHistory(previous.moveHistory);
    setStatus(previous.status);
    setResult(previous.result);
    setUndoStack((current) => current.slice(0, -1));
    setSelected(null);
    setPromotionData(null);
    sounds.playMove();
  };

  const resultTitle = result?.toLowerCase().includes(`${playerColor} wins`) ? "Congratulations! You’ve Won!" : status === "stalemate" ? "You’ve Achieved a Stalemate!" : "Sorry, You Lost";

  return (
    <main className="app-shell game-page offline-game-page">
      <div className="memphis-field" aria-hidden="true"><i className="shape shape-circle" /><i className="shape shape-triangle" /><i className="shape shape-lilac" /><i className="shape shape-squiggle">〰</i><i className="shape shape-lines" /><i className="shape shape-dots">•••</i></div>
      <section className="game-topbar">
        <Link href="/" className="brand-mark" aria-label="PacinChess home"><img className="brand-mark-image" src={PACINGUY_PRODUCTIONS_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></Link>
        <div className="topbar-copy"><p className="eyebrow">Offline practice</p><strong>{opponentProfile.name}</strong></div>
        <span className="offline-pill"><WifiOff size={15} /> No network</span>
      </section>

      <section className="offline-intro">
        <div><p className="eyebrow"><Sparkles size={15} /> PacinGuy Practice Protocol</p><h1>Practice anywhere.</h1><p>Play against all 10 PacinChess personalities even when your phone has no signal. Your current practice match is saved on this device.</p></div>
        <div className="offline-save-note"><ShieldCheck size={18} /><span>Saved locally in this browser</span></div>
      </section>

      {showSetup && (
        <section className="offline-setup" aria-label="Choose an offline opponent">
          <div className="card-heading"><div><p className="eyebrow">Offline roster</p><h2>Choose your opponent</h2></div><WifiOff size={19} /></div>
          <div className="offline-opponent-grid">
            {(Object.entries(OPPONENTS) as [OpponentId, (typeof OPPONENTS)[OpponentId]][]).map(([id, profile]) => (
              <button key={id} type="button" className={`offline-opponent ${opponent === id ? "is-selected" : ""}`} onClick={() => setOpponent(id)}>
                <span className="offline-opponent-name">{profile.name}</span><span className="offline-opponent-subtitle">{profile.subtitle}</span><span className="offline-opponent-description">{profile.description}</span>
              </button>
            ))}
          </div>
          <div className="offline-options"><label>Play as <select value={playerColor} onChange={(event) => setPlayerColor(event.target.value as PlayerColor)}><option value="white">White</option><option value="black">Black</option></select></label><button type="button" className="primary-action" onClick={() => startMatch()}><Sparkles size={17} /> Start offline match</button></div>
        </section>
      )}

      <section className="game-layout">
        <div className="game-stage">
          <div className="players-strip" aria-label="Players"><PlayerBadge color={playerColor} active={yourTurn} label="You" /><span className="versus">VS</span><PlayerBadge color={playerColor === "white" ? "black" : "white"} active={aiThinking} label={opponentProfile.name} /></div>
          <div className={`status-ribbon ${matchComplete ? "status-complete" : yourTurn ? "status-your-turn" : ""}`}><span className="status-orb" /><strong>{matchComplete ? result : aiThinking ? `${opponentProfile.name} is thinking…` : "Your turn"}</strong>{yourTurn && <span className="turn-tag">YOUR TURN</span>}</div>
          <ChessFloatingControls pieceStyle={pieceStyle} boardTheme={boardTheme} onPieceStyleChange={setPieceStyle} onBoardThemeChange={setBoardTheme} />

          <ChessBoard fen={fen} orientation={playerColor} selected={selected} onSquareClick={handleSquareClick} disabled={!yourTurn || aiThinking || matchComplete} pieceStyle={pieceStyle} boardTheme={boardTheme} />

          {!matchComplete && <MoveSuggestions fen={fen} disabled={!yourTurn || aiThinking} />}

          {!matchComplete && undoStack.length > 0 && <button type="button" className="offline-undo" onClick={undo} disabled={aiThinking}><RotateCcw size={17} /> Undo last turn <span>{undoStack.length}/3</span></button>}

          {matchComplete && analysis && <div className="finish-panel celebration-panel"><div className="finish-icon celebration-icon">{status === "stalemate" ? "🤝" : resultTitle.startsWith("Congratulations") ? "🎉" : "💪"}</div><h2 className="celebration-title">{resultTitle}</h2><div className="game-summary"><p>{analysis.summary}</p></div><div className="feedback-section"><div className="successes"><h3>What You Did Well</h3><ul>{analysis.successes.map((success) => <li key={success}>{success}</li>)}</ul></div><div className="improvements"><h3>Areas to Improve</h3><ol>{analysis.improvements.map((improvement) => <li key={improvement}>{improvement}</li>)}</ol></div></div><div className="finish-actions"><button type="button" className="primary-action" onClick={() => setShowSetup(true)}><RotateCcw size={17} /> Play again</button></div></div>}
        </div>

        <aside className="side-stack"><section className="history-card"><div className="card-heading"><div><p className="eyebrow">The story so far</p><h2>Move log</h2></div><span className="move-count">{moveHistory.length}</span></div>{moveHistory.length === 0 ? <div className="empty-history">First move gets the party started.</div> : <ol className="move-list">{Array.from({ length: Math.ceil(moveHistory.length / 2) }, (_, index) => { const white = moveHistory[index * 2]; const black = moveHistory[index * 2 + 1]; return <li key={index}><span>{index + 1}.</span><strong>{white?.san ?? "—"}</strong><strong>{black?.san ?? "—"}</strong></li>; })}</ol>}</section><button type="button" className="secondary-action offline-new-match" onClick={() => setShowSetup((value) => !value)}>{showSetup ? "Hide opponent roster" : "New offline match"}</button><Link href="/" className="back-home-link"><ArrowLeft size={16} /> Back to PacinChess home</Link></aside>
      </section>

      <ProductionCredit />

      {promotionData && <div className="promotion-overlay"><div className="promotion-card"><p>Promote your pawn</p><div className="promotion-options"><button type="button" onClick={() => handlePromotion("q")}>♕ Queen</button><button type="button" onClick={() => handlePromotion("r")}>♖ Rook</button><button type="button" onClick={() => handlePromotion("b")}>♗ Bishop</button><button type="button" onClick={() => handlePromotion("n")}>♘ Knight</button></div></div></div>}
    </main>
  );
}

function PlayerBadge({ color, active, label }: { color: PlayerColor; active: boolean; label: string }) {
  return <div className={`player-badge ${active ? "is-active" : ""}`}><span className={`player-piece ${color}`}>{color === "white" ? "♔" : "♚"}</span><span><small>{color}</small><strong>{label}</strong></span></div>;
}
