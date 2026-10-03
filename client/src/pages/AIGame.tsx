import ChessBoard from "@/components/ChessBoard";
import MoveSuggestions from "@/components/MoveSuggestions";
import { trpc } from "@/lib/trpc";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { Copy, Crown, ExternalLink, LoaderCircle, Plus, RotateCcw, Send, Share2, Swords } from "lucide-react";
import { toast } from "sonner";
import { Chess } from "chess.js";
import { sounds } from "@/lib/sounds";
import { PACICHESS_LOGO, PACINGUY_PRODUCTIONS_LOGO, PACINGUY_PRODUCTIONS_GIF } from "@/const";
import { readPacingStorage, writePacingStorage } from "../../../shared/storage";
import { DEFAULT_PIECE_STYLE, type BoardThemeId, type PieceStyleId } from "../../../shared/pieceStyles";
import ChessFloatingControls from "@/components/ChessFloatingControls";

const accessStorageSuffix = (code: string) => `ai:${code}:seat`;

export default function AIGame() {
  const [, params] = useRoute("/ai/:code");
  const [, navigate] = useLocation();
  const code = params?.code?.toUpperCase() ?? "";
  const [seatToken, setSeatToken] = useState<string | undefined>();
  const [selected, setSelected] = useState<string | null>(null);
  const [animatingMove, setAnimatingMove] = useState<{ from: string; to: string } | null>(null);
  const [promotionData, setPromotionData] = useState<{ from: string; to: string } | null>(null);
  const celebratedResultRef = useRef<string | null>(null);
  const [pieceStyle, setPieceStyle] = useState<PieceStyleId>(() => {
    try {
      return (readPacingStorage(window.localStorage, "piece:style") as PieceStyleId) ?? DEFAULT_PIECE_STYLE;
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
      writePacingStorage(window.localStorage, "piece:style", pieceStyle);
      writePacingStorage(window.localStorage, "board:theme", boardTheme);
    } catch {}
  }, [pieceStyle, boardTheme]);
  const utils = trpc.useUtils();

  const gameQuery = trpc.ai.get.useQuery(
    { code, accessToken: seatToken! },
    {
      enabled: Boolean(code) && Boolean(seatToken),
      refetchInterval: 1300,
      refetchIntervalInBackground: true,
    },
  );

  useEffect(() => {
    if (!code) return;
    const storedSeat = readPacingStorage(window.localStorage, accessStorageSuffix(code)) ?? undefined;
    setSeatToken(storedSeat);
    setSelected(null);
  }, [code]);

  const moveMutation = trpc.ai.move.useMutation({
    onSuccess: (data: any) => {
      setSelected(null);
      setAnimatingMove(null);
      setTimeout(() => {
        void utils.ai.get.invalidate({ code, accessToken: seatToken });
      }, 800);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const undoMutation = trpc.ai.undo.useMutation({
    onSuccess: (data: any) => {
      setSelected(null);
      void utils.ai.get.invalidate({ code, accessToken: seatToken });
      toast.success("Move undone!");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const game = gameQuery.data;
  const yourTurn = Boolean(game && game.turn === game.playerColor && game.status === "active");
  useEffect(() => {
    if (!game || !["checkmate", "stalemate", "draw"].includes(game.status)) return;
    const marker = `${game.status}:${game.result ?? ""}`;
    if (celebratedResultRef.current === marker) return;
    celebratedResultRef.current = marker;
    const playerWon = game.result?.toLowerCase().includes(`${game.playerColor} wins`);
    if (playerWon) sounds.playWin();
    else sounds.playLoss();
  }, [game?.status, game?.result, game?.playerColor]);

  const statusText = useMemo(() => {
    if (!game) return "Opening the board…";
    if (game.status === "checkmate" || game.status === "stalemate" || game.status === "draw") return game.result ?? "Match complete";
    if (game.status === "active" && game.turn === game.playerColor) return "Your turn";
    return `${game.turn === "white" ? "White" : "Black"} to move`;
  }, [game]);

  useEffect(() => {
    if (game && game.status === "active" && game.turn !== game.playerColor) {
      const timer = setTimeout(() => {
        void utils.ai.get.invalidate({ code, accessToken: seatToken });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [game?.moveHistory.length, game?.turn, game?.status, game?.playerColor, code, seatToken, utils]);

  const board = useMemo(() => {
    if (!game) return null;
    return new Chess(game.fen);
  }, [game?.fen]);

  const handleSquareClick = (square: string) => {
    if (!game || !yourTurn || moveMutation.isPending || !board) return;
    if (!selected) {
      setSelected(square);
      sounds.playPieceSelect();
      return;
    }
    const moves = board.moves({ square: selected as any, verbose: true });
    const isLegalMove = moves.some((m: any) => m.to === square);
    if (selected === square || !isLegalMove) {
      setSelected(square);
      sounds.playPieceSelect();
      return;
    }
    const promotionMove = moves.find((m: any) => m.to === square && m.promotion);
    if (promotionMove) {
      setSelected(null);
      setPromotionData({ from: selected, to: square });
      sounds.playMove();
    } else {
      const moveObj = moves.find((m: any) => m.to === square);
      if (moveObj?.captured) {
        sounds.playCapture();
      } else {
        sounds.playMove();
      }
      moveMutation.mutate({ code, accessToken: seatToken!, from: selected, to: square, promotion: "q" });
    }
  };

  const handlePromotion = (piece: "q" | "r" | "b" | "n") => {
    if (!promotionData) return;
    sounds.playPromotion();
    setPromotionData(null);
    moveMutation.mutate({ code, accessToken: seatToken!, from: promotionData.from, to: promotionData.to, promotion: piece });
  };

  if (!seatToken || (seatToken && gameQuery.isLoading)) {
    return <LoadingScene label="Loading your practice game…" />;
  }

  if (gameQuery.isError || !game) {
    return (
      <main className="app-shell error-scene">
        <div className="memphis-dot dot-one" />
        <div className="error-card">
          <Swords size={32} />
          <p className="eyebrow">Game unavailable</p>
          <h1>That board is not here.</h1>
          <Link href="/" className="primary-action">Create a new game <Plus size={18} /></Link>
        </div>
      </main>
    );
  }

  const matchComplete = ["checkmate", "stalemate", "draw"].includes(game.status);
  const statusClass = matchComplete ? "status-complete" : yourTurn ? "status-your-turn" : "";

  return (
    <main className="app-shell game-page">
      <MemphisField />
      <section className="game-topbar">
        <Link href="/" className="brand-mark" aria-label="PacinChess home"><img className="brand-mark-image" src={PACINGUY_PRODUCTIONS_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></Link>
        <div className="topbar-copy">
          <p className="eyebrow">Practice vs</p>
          <strong>{game.opponentName}</strong>
        </div>
        <button type="button" className="icon-action" aria-label="Share game"><Send size={19} /></button>
      </section>

      {game && (
        <div style={{ padding: "0.8rem 1rem", background: "#f5f5f5", border: "2px solid #000", marginBottom: "1rem", textAlign: "center" }}>
          <p style={{ margin: "0 0 0.3rem", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", color: "#ff6600" }}>{game.opponentSubtitle}</p>
          <p style={{ margin: "0", fontSize: "0.8rem", lineHeight: 1.3, color: "#000" }}>{game.opponentDescription}</p>
        </div>
      )}

      <section className="game-layout">
        <div className="game-stage">
          <div className="players-strip" aria-label="Players">
            <PlayerBadge color={game.playerColor === "black" ? "black" : "white"} active={game.turn === game.playerColor && game.status === "active"} label="You" />
            <span className="versus">VS</span>
            <PlayerBadge color={game.playerColor === "black" ? "white" : "black"} active={game.turn !== game.playerColor && game.status === "active"} label={game.opponent} />
            <PlayerBadge color={game.playerColor === "black" ? "white" : "black"} active={game.turn !== game.playerColor && game.status === "active"} label={game.opponentName} />
          </div>

          <div className={`status-ribbon ${statusClass}`}>
            <span className="status-orb" />
            <strong>{statusText}</strong>
            {yourTurn && <span className="turn-tag">YOUR TURN</span>}
          </div>

          <ChessFloatingControls pieceStyle={pieceStyle} boardTheme={boardTheme} onPieceStyleChange={setPieceStyle} onBoardThemeChange={setBoardTheme} />

          <ChessBoard
            fen={game.fen}
            orientation={game.playerColor === "black" ? "black" : "white"}
            selected={selected}
            onSquareClick={handleSquareClick}
            disabled={!yourTurn || moveMutation.isPending}
            pieceStyle={pieceStyle}
            boardTheme={boardTheme}
          />

          {!matchComplete && <MoveSuggestions fen={game.fen} disabled={!yourTurn || moveMutation.isPending} />}

          {matchComplete && !game.analysis && (
            <div className="finish-panel">
              <div className="finish-icon"><Crown size={29} /></div>
              <p className="eyebrow">Game over</p>
              <h2>{game.result ?? "Match complete"}</h2>
              <div className="finish-actions">
                <Link href="/" className="primary-action"><RotateCcw size={17} /> Play again</Link>
              </div>
            </div>
          )}

          {matchComplete && game.analysis && (
            <div className="finish-panel celebration-panel">
              <div className="finish-icon celebration-icon">
                {game.result?.toLowerCase().includes("white") && game.playerColor === "white" ? "🎉" : game.result?.toLowerCase().includes("black") && game.playerColor === "black" ? "🎉" : game.result?.toLowerCase().includes("stalemate") ? "🤝" : "💪"}
              </div>
              <h2 className="celebration-title">
                {game.result?.toLowerCase().includes("white") && game.playerColor === "white" ? "Congratulations! You've Won!" : game.result?.toLowerCase().includes("black") && game.playerColor === "black" ? "Congratulations! You've Won!" : game.result?.toLowerCase().includes("stalemate") ? "You've Achieved a Stalemate!" : "Sorry, You Lost"}
              </h2>
              <div className="game-summary">
                <p>{game.analysis.summary}</p>
              </div>
              <div className="feedback-section">
                <div className="successes">
                  <h3>✨ What You Did Well:</h3>
                  <ul>
                    {game.analysis.successes.map((success, i) => <li key={i}>{success}</li>)}
                  </ul>
                </div>
                <div className="improvements">
                  <h3>💡 Areas to Improve:</h3>
                  <ol>
                    {game.analysis.improvements.map((improvement, i) => <li key={i}>{improvement}</li>)}
                  </ol>
                </div>
              </div>
              <div className="finish-actions">
                <Link href="/" className="primary-action"><RotateCcw size={17} /> Play Again</Link>
              </div>
            </div>
          )}

          {!matchComplete && game.moveHistory.length >= 2 && (
            <button
              type="button"
              onClick={() => undoMutation.mutate({ code, accessToken: seatToken! })}
              disabled={undoMutation.isPending}
              style={{
                width: "100%",
                padding: "0.7rem",
                marginTop: "0.8rem",
                border: "2px solid #000",
                background: "#ffa500",
                color: "#000",
                fontWeight: 700,
                fontSize: "0.85rem",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              {undoMutation.isPending ? "Undoing..." : "↶ Undo Last 2 Moves"}
            </button>
          )}
        </div>

        <aside className="side-stack">
          <section className="history-card">
            <div className="card-heading"><div><p className="eyebrow">The story so far</p><h2>Move log</h2></div><span className="move-count">{game.moveHistory.length}</span></div>
            {game.moveHistory.length === 0 ? (
              <div className="empty-history">First move gets the party started.</div>
            ) : (
              <ol className="move-list">
                {Array.from({ length: Math.ceil(game.moveHistory.length / 2) }, (_, index) => {
                  const white = game.moveHistory[index * 2];
                  const black = game.moveHistory[index * 2 + 1];
                  return <li key={index}><span>{index + 1}.</span><strong>{white?.san}</strong><strong>{black?.san ?? "—"}</strong></li>;
                })}
              </ol>
            )}
          </section>
        </aside>
      </section>

      {promotionData && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", padding: "2rem", border: "3px solid #000", borderRadius: "8px", textAlign: "center" }}>
            <p style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "1rem", textTransform: "uppercase" }}>Promote your pawn!</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.8rem" }}>
              <button onClick={() => handlePromotion("q")} style={{ padding: "0.8rem", border: "2px solid #000", background: "#ff6600", fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}>♕ Queen</button>
              <button onClick={() => handlePromotion("r")} style={{ padding: "0.8rem", border: "2px solid #000", background: "#ff6600", fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}>♖ Rook</button>
              <button onClick={() => handlePromotion("b")} style={{ padding: "0.8rem", border: "2px solid #000", background: "#ff6600", fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}>♗ Bishop</button>
              <button onClick={() => handlePromotion("n")} style={{ padding: "0.8rem", border: "2px solid #000", background: "#ff6600", fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}>♘ Knight</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function PlayerBadge({ color, active, label }: { color: "white" | "black"; active: boolean; label: string }) {
  return <div className={`player-badge ${active ? "is-active" : ""}`}><span className={`player-piece ${color}`}>{color === "white" ? "♔" : "♚"}</span><span><small>{color}</small><strong>{label}</strong></span></div>;
}

function MemphisField() {
  return <div className="memphis-field" aria-hidden="true"><i className="shape shape-circle" /><i className="shape shape-triangle" /><i className="shape shape-lilac" /><i className="shape shape-squiggle">〰</i><i className="shape shape-lines" /><i className="shape shape-dots">•••</i></div>;
}

function LoadingScene({ label }: { label: string }) {
  return (
    <main className="app-shell loading-scene" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0a0a0a", color: "#fff" }}>
      <MemphisField />
      <div className="loading-card" style={{ background: "#161616", border: "3px solid #ff6600", borderRadius: "16px", padding: "2rem", maxWidth: "420px", width: "100%", textAlign: "center", boxShadow: "0 12px 40px rgba(255,102,0,0.3)" }}>
        <div style={{ marginBottom: "1.2rem", borderRadius: "10px", overflow: "hidden", border: "2px solid rgba(255,102,0,0.5)", background: "#000" }}>
          <img
            src={PACINGUY_PRODUCTIONS_GIF}
            alt="PacinGuy Productions- PcinGame Universe"
            style={{ width: "100%", height: "auto", display: "block", maxHeight: "220px", objectFit: "cover" }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
          <LoaderCircle className="spin" size={22} style={{ color: "#ff6600" }} />
          <strong style={{ fontSize: "1.05rem", color: "#fff", letterSpacing: "0.05em" }}>{label}</strong>
        </div>
        <p style={{ fontSize: "0.75rem", color: "#ff9933", margin: 0, textTransform: "uppercase", fontWeight: 700 }}>
          PacinGuy Productions Ecosystem
        </p>
      </div>
    </main>
  );
}
