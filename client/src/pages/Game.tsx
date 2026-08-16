import ChessBoard from "@/components/ChessBoard";
import { trpc } from "@/lib/trpc";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { Copy, Crown, ExternalLink, LoaderCircle, Plus, RotateCcw, Send, Share2, Swords } from "lucide-react";
import { toast } from "sonner";
import { PACICHESS_LOGO, PACINGUY_PRODUCTIONS_LOGO, PACINGUY_PRODUCTIONS_GIF } from "@/const";
import MoveSuggestions from "@/components/MoveSuggestions";
import { readPacingStorage, writePacingStorage } from "../../../shared/storage";
import { PIECE_STYLES, DEFAULT_PIECE_STYLE, type PieceStyleId, type PieceStyleOption } from "../../../shared/pieceStyles";

const accessStorageSuffix = (code: string) => `${code}:seat`;

function appLink(code: string) {
  return `${window.location.origin}/g/${code}`;
}

function invitationText(code: string) {
  return `Your move is waiting. Join my PacingChess game: ${appLink(code)}`;
}

export default function Game() {
  const [, params] = useRoute("/g/:code");
  const [, navigate] = useLocation();
  const code = params?.code?.toUpperCase() ?? "";
  const [seatToken, setSeatToken] = useState<string | undefined>();
  const [playerColor, setPlayerColor] = useState<"white" | "black" | "spectator">("spectator");
  const [selected, setSelected] = useState<string | null>(null);
  const [pieceStyle, setPieceStyle] = useState<PieceStyleId>(() => {
    try {
      return (readPacingStorage(window.localStorage, "piece:style") as PieceStyleId) ?? DEFAULT_PIECE_STYLE;
    } catch {
      return DEFAULT_PIECE_STYLE;
    }
  });

  useEffect(() => {
    try {
      writePacingStorage(window.localStorage, "piece:style", pieceStyle);
    } catch {}
  }, [pieceStyle]);
  const utils = trpc.useUtils();

  const joinMutation = trpc.game.join.useMutation({
    onSuccess: (data) => {
      if (data.accessToken) {
        writePacingStorage(window.localStorage, accessStorageSuffix(code), data.accessToken);
        setSeatToken(data.accessToken);
      }
      setPlayerColor(data.playerColor);
      void utils.game.get.invalidate({ code });
    },
    onError: (error) => toast.error(error.message),
  });

  useEffect(() => {
    if (!code) return;
    const storedSeat = readPacingStorage(window.localStorage, accessStorageSuffix(code)) ?? undefined;
    setSeatToken(storedSeat);
    setPlayerColor("spectator");
    setSelected(null);
    joinMutation.mutate({ code, accessToken: storedSeat });
    // A new route must claim or restore its game seat exactly once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const gameQuery = trpc.game.get.useQuery(
    { code },
    {
      enabled: Boolean(code) && joinMutation.isSuccess,
      refetchInterval: 1300,
      refetchIntervalInBackground: true,
    },
  );

  const moveMutation = trpc.game.move.useMutation({
    onSuccess: () => {
      setSelected(null);
      void utils.game.get.invalidate({ code });
    },
    onError: (error) => {
      setSelected(null);
      toast.error(error.message);
      void utils.game.get.invalidate({ code });
    },
  });

  const rematchMutation = trpc.game.rematch.useMutation({
    onSuccess: (game) => {
      writePacingStorage(window.localStorage, accessStorageSuffix(game.code), game.accessToken);
      navigate(`/g/${game.code}`);
    },
    onError: (error) => toast.error(error.message),
  });

  const game = gameQuery.data;
  const isPlayer = playerColor === "white" || playerColor === "black";
  const yourTurn = Boolean(game && isPlayer && game.turn === playerColor && game.status === "active");
  const statusText = useMemo(() => {
    if (!game) return "Opening the board…";
    if (game.status === "waiting") return "Invite your challenger";
    if (game.status === "checkmate" || game.status === "stalemate" || game.status === "draw") return game.result ?? "Match complete";
    if (game.isCheck) return `${game.turn === "white" ? "White" : "Black"} is in check`;
    return `${game.turn === "white" ? "White" : "Black"} to move`;
  }, [game]);

  const handleSquareClick = (square: string) => {
    if (!game || !yourTurn || moveMutation.isPending) return;
    if (!selected) {
      setSelected(square);
      return;
    }
    if (selected === square) {
      setSelected(null);
      return;
    }
    moveMutation.mutate({ code, accessToken: seatToken!, from: selected, to: square, promotion: "q" });
  };

  const shareToWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(invitationText(code))}`, "_blank", "noopener,noreferrer");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(appLink(code));
      toast.success("Invite link copied");
    } catch {
      toast.error("Unable to copy the link in this browser");
    }
  };

  if (joinMutation.isPending || (joinMutation.isSuccess && gameQuery.isLoading)) {
    return <LoadingScene label="Setting up your board…" />;
  }

  if (joinMutation.isError || gameQuery.isError || !game) {
    return (
      <main className="app-shell error-scene">
        <div className="memphis-dot dot-one" />
        <div className="error-card">
          <Swords size={32} />
          <p className="eyebrow">Game unavailable</p>
          <h1>That board is not here.</h1>
          <p>The invite may be incomplete, or the game may no longer exist.</p>
          <Link href="/" className="primary-action">Create a new game <Plus size={18} /></Link>
        </div>
      </main>
    );
  }

  const matchComplete = ["checkmate", "stalemate", "draw"].includes(game.status);
  const statusClass = matchComplete ? "status-complete" : yourTurn ? "status-your-turn" : game.isCheck ? "status-check" : "";

  return (
    <main className="app-shell game-page">
      <MemphisField />
      <section className="game-topbar">
        <Link href="/" className="brand-mark" aria-label="PacingChess home"><img className="brand-mark-image" src={PACINGUY_PRODUCTIONS_LOGO} alt="PacinGuy Productions logo" /></Link>
        <div className="topbar-copy">
          <p className="eyebrow">Game room</p>
          <strong>#{game.code}</strong>
        </div>
        <button type="button" className="icon-action" onClick={shareToWhatsApp} aria-label="Share game on WhatsApp"><Send size={19} /></button>
      </section>

      <section className="game-layout">
        <div className="game-stage">
          <div className="players-strip" aria-label="Players">
            <PlayerBadge color="black" active={game.turn === "black" && game.status === "active"} label={playerColor === "black" ? "You" : playerColor === "white" ? "Challenger" : game.opponentJoined ? "Black player" : "Waiting"} />
            <span className="versus">VS</span>
            <PlayerBadge color="white" active={game.turn === "white" && game.status === "active"} label={playerColor === "white" ? "You" : playerColor === "black" ? "Challenger" : game.opponentJoined ? "White player" : "Waiting"} />
          </div>

          <div className={`status-ribbon ${statusClass}`}>
            <span className="status-orb" />
            <strong>{statusText}</strong>
            {yourTurn && <span className="turn-tag">YOUR TURN</span>}
          </div>

          <div className="piece-style-selector-bar" aria-label="Piece style selector">
            <span className="style-label">Piece Design:</span>
            <div className="style-buttons">
              {Object.values(PIECE_STYLES).map((style: PieceStyleOption) => (
                <button
                  key={style.id}
                  type="button"
                  className={`style-btn ${pieceStyle === style.id ? "is-active" : ""}`}
                  onClick={() => setPieceStyle(style.id)}
                  title={style.description}
                >
                  {style.name}
                </button>
              ))}
            </div>
          </div>

          <ChessBoard
            fen={game.fen}
            orientation={playerColor === "black" ? "black" : "white"}
            selected={selected}
            onSquareClick={handleSquareClick}
            disabled={!yourTurn || moveMutation.isPending}
            pieceStyle={pieceStyle}
          />

          {!matchComplete && <MoveSuggestions fen={game.fen} disabled={!yourTurn || moveMutation.isPending} />}

          {game.status === "waiting" && (
            <div className="invite-panel">
              <div><p className="eyebrow">Ready when you are</p><strong>Send your friend the invite.</strong></div>
              <button type="button" className="whatsapp-action" onClick={shareToWhatsApp}><Send size={17} /> Invite on WhatsApp</button>
            </div>
          )}

          {matchComplete && (
            <div className="finish-panel">
              <div className="finish-icon"><Crown size={29} /></div>
              <p className="eyebrow">Game over</p>
              <h2>{game.result ?? "Match complete"}</h2>
              <p>Another great game? Create a fresh board and pass the invite on.</p>
              <div className="finish-actions">
                <button type="button" className="primary-action" onClick={() => rematchMutation.mutate()} disabled={rematchMutation.isPending}><RotateCcw size={17} /> Rematch</button>
                <button type="button" className="secondary-action" onClick={() => rematchMutation.mutate()} disabled={rematchMutation.isPending}><Share2 size={17} /> New shareable game</button>
              </div>
            </div>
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

          <section className="share-card">
            <div className="share-icon"><Share2 size={19} /></div>
            <div><p className="eyebrow">Pass the board</p><h2>Invite a friend</h2></div>
            <button type="button" className="link-row" onClick={copyLink}><span>{appLink(game.code)}</span><Copy size={16} /></button>
            <button type="button" className="whatsapp-action full" onClick={shareToWhatsApp}><Send size={17} /> Share on WhatsApp <ExternalLink size={14} /></button>
          </section>
        </aside>
      </section>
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
            alt="PacinGuy Productions animation"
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
