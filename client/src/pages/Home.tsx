import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { ArrowUpRight, Crown, ExternalLink, LoaderCircle, MapPin, Plus, RotateCcw, Send, Share2, ShieldCheck, Sparkles, Swords, WifiOff, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import ChessPiece from "@/components/ChessPiece";
import ProductionCredit from "@/components/ProductionCredit";
import { PACICHESS_LOGO, PACINGAME_LOGO, PACINGUY_PRODUCTIONS_LOGO } from "@/const";
import { writePacingStorage } from "../../../shared/storage";

const accessStorageSuffix = (code: string) => `${code}:seat`;

export default function Home() {
  const [, navigate] = useLocation();
  const [selectedOpponent, setSelectedOpponent] = useState<string | null>(null);
  const [playerColor, setPlayerColor] = useState<"white" | "black">("white");
  const opponents = trpc.ai.opponents.useQuery();
  const createAIGame = trpc.ai.create.useMutation({
    onSuccess: (game) => {
      writePacingStorage(window.localStorage, `ai:${game.code}:seat`, game.accessToken);
      window.location.href = `/ai/${game.code}`;
    },
    onError: (error) => toast.error(error.message),
  });

  const handlePlayAI = (opponentId: string) => {
    createAIGame.mutate({ opponent: opponentId as any, playerColor });
  };

  const createGame = trpc.game.create.useMutation({
    onSuccess: (game) => {
      writePacingStorage(window.localStorage, accessStorageSuffix(game.code), game.accessToken);
      window.location.href = `/g/${game.code}`;
    },
    onError: (error) => toast.error(error.message),
  });

  const showOpponentSelector = selectedOpponent === null;

  return (
    <main className="app-shell landing-page">
      <div className="memphis-field" aria-hidden="true"><i className="shape shape-circle" /><i className="shape shape-triangle" /><i className="shape shape-lilac" /><i className="shape shape-squiggle">〰</i><i className="shape shape-lines" /><i className="shape shape-dots">•••</i></div>
      <nav className="landing-nav"><a className="brand-lockup" href="/"><img className="brand-logo brand-logo-compact" src={PACINGUY_PRODUCTIONS_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PacinChess</span></a><span className="nav-note">PLAY. SHARE. CHECKMATE.</span></nav>
      <nav className="landing-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 2rem', background: '#ffffff', borderBottom: '3px solid #ff6600' }}>
        <a className="brand-lockup" href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', textDecoration: 'none' }}>
          <img className="brand-logo brand-logo-large" src={PACINGUY_PRODUCTIONS_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#000', textTransform: 'uppercase', letterSpacing: '0.1em' }}>PacinChess</span>
        </a>
        <span className="nav-note" style={{ color: '#ff6600', fontWeight: 700 }}>PLAY. SHARE. CHECKMATE.</span>
      </nav>
      <section className="landing-hero twinkling-main-frame">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><Sparkles size={15} /> Chess for the group chat</p>
          <h1>YOUR NEXT <span>MOVE</span> <i>IS</i> <em>ONE LINK AWAY.</em></h1>
          <p className="hero-description">Start a board, pop it into WhatsApp, and play at your own pace. Your game stays right where you left it.</p>
          <button type="button" className="create-action" onClick={() => createGame.mutate()} disabled={createGame.isPending}><Swords size={21} /> {createGame.isPending ? "Creating board…" : "Create new game"}<ArrowUpRight size={20} /></button>
          <button type="button" className="create-action" style={{ marginTop: "0.7rem", background: "#ff6600", color: "#ffffff", border: "2px solid #000" }} onClick={() => setSelectedOpponent("select")} disabled={createAIGame.isPending}><Sparkles size={21} /> {createAIGame.isPending ? "Starting practice…" : "Practice vs Virtual Opponent"}<ArrowUpRight size={20} /></button>
          <button type="button" className="offline-home-action" onClick={() => navigate("/offline")}><WifiOff size={19} /> Offline practice <span>No signal needed</span></button>
          <button type="button" className="offline-home-action toronto-home-action" onClick={() => navigate("/toronto")}><MapPin size={19} /> PacinPoly <span>40-node real-estate engine</span></button>
          <button type="button" className="offline-home-action mymy-home-action" style={{ background: '#121212', color: '#ff6600', borderColor: '#ff6600' }} onClick={() => navigate("/mymy")}><Zap size={19} /> PacinRally <span>PacinGame cognitive drill</span></button>
          <div className="trust-row"><span><ShieldCheck size={17} /> Your game is saved</span><span><Send size={16} /> One-tap sharing</span></div>
        </div>
        {selectedOpponent === "select" && opponents.data && (
          <div style={{ marginTop: "1.5rem", padding: "1rem", border: "2px solid #171717", background: "#fff8f2", boxShadow: "4px 4px 0 #171717" }}>
            <p style={{ margin: "0 0 0.7rem", fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em" }}>Choose your opponent:</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "0.8rem" }}>
              {Object.entries(opponents.data as any).map(([id, opp]: any) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handlePlayAI(id)}
                  disabled={createAIGame.isPending}
                  style={{
                    padding: "0.6rem",
                    border: "2px solid #171717",
                    background: "#b8f0d5",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                >
                  <div>{opp.name}</div>
                  <div style={{ fontSize: "0.65rem", marginTop: "0.2rem" }}>{opp.description}</div>
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.7rem" }}>
              <label style={{ fontSize: "0.7rem", fontWeight: 700 }}>Play as: </label>
              <select value={playerColor} onChange={(e) => setPlayerColor(e.target.value as any)} style={{ padding: "0.3rem", fontSize: "0.7rem" }}>
                <option value="white">White</option>
                <option value="black">Black</option>
              </select>
            </div>
            <button type="button" onClick={() => setSelectedOpponent(null)} style={{ width: "100%", padding: "0.5rem", border: "2px solid #171717", background: "#fff", fontSize: "0.7rem", fontWeight: 700 }}>Cancel</button>
          </div>
        )}
        <div className="hero-board-art" aria-label="Decorative chess board illustration">
          <div className="art-tag tag-one">YOUR TURN!</div><div className="art-tag tag-two">CHALLENGE ON</div>
          <div className="mini-board"><span><ChessPiece type="r" color="b" /></span><span><ChessPiece type="p" color="b" /></span><span><ChessPiece type="n" color="b" /></span><span><ChessPiece type="p" color="b" /></span><span><ChessPiece type="p" color="b" /></span><span><ChessPiece type="p" color="w" /></span><span><ChessPiece type="n" color="w" /></span><span><ChessPiece type="p" color="w" /></span><span><ChessPiece type="q" color="b" /></span><span><ChessPiece type="p" color="w" /></span><span><ChessPiece type="p" color="w" /></span><span><ChessPiece type="k" color="w" /></span><span><ChessPiece type="p" color="w" /></span><span><ChessPiece type="p" color="w" /></span><span><ChessPiece type="p" color="w" /></span><span><ChessPiece type="p" color="w" /></span></div>
          <div className="art-crown"><Crown size={46} /></div>
        </div>
      </section>
      <section className="how-it-works"><div><span>01</span><strong>Make a board</strong><p>A private game link, ready in a beat.</p></div><div><span>02</span><strong>Drop it in WhatsApp</strong><p>Invite your rival with one tap.</p></div><div><span>03</span><strong>Play when it suits</strong><p>Every move stays saved and synced.</p></div></section>
      <ProductionCredit />
    </main>
  );
}
