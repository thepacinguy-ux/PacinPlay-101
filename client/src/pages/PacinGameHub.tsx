import { Link, useLocation } from "wouter";
import { Zap, Swords, MapPin, Sparkles, Trophy, ArrowUpRight } from "lucide-react";
import { PACINGAME_LOGO, PACICHESS_LOGO, PACINGPOLY_LOGO } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";

export default function PacinGameHub() {
  const [, navigate] = useLocation();

  return (
    <main className="hub-game-shell">
      <header className="hub-topbar">
        <div className="hub-wordmark">
          <img className="hub-logo-img" src={PACINGAME_LOGO} alt="PacinGame Logo" />
          <span>PACINGAME <b>ECOSYSTEM</b></span>
        </div>
        <span className="hub-badge">OFFLINE READY</span>
      </header>

      <section className="hub-hero">
        <div className="hub-hero-badge"><Sparkles size={14} /> Official Game Suite</div>
        <h1>PLAY THE <span>PACINGAME</span> UNIVERSE</h1>
        <p>Choose your module. Fast-paced cognitive drills, shareable group-chat chess, and Toronto property trading.</p>
      </section>

      <section className="hub-grid">
        <div className="hub-card mymy-card">
          <div className="hub-card-header">
            <span className="card-tag">NEW MODULE</span>
            <Zap size={24} color="#ff6600" />
          </div>
          <h2>MyMy123 Rally</h2>
          <p>A brutalist, dark-mode cognitive pacing drill. Alternate counting 1, 2, 3 with MyMy while dodging the saboteur trap (4).</p>
          <button type="button" className="hub-launch-btn mymy-btn" onClick={() => navigate("/mymy")}>
            <Zap size={18} /> Launch MyMy123 <ArrowUpRight size={18} />
          </button>
        </div>

        <div className="hub-card chess-card">
          <div className="hub-card-header">
            <span className="card-tag">MULTIPLIER & AI</span>
            <img src={PACICHESS_LOGO} alt="PacingChess" style={{ width: "28px", height: "28px", borderRadius: "50%" }} />
          </div>
          <h2>PacingChess</h2>
          <p>Mobile-first turn-based chess for WhatsApp users with 10 distinct AI practice opponents, solid SVG pieces, and persistent rooms.</p>
          <button type="button" className="hub-launch-btn chess-btn" onClick={() => navigate("/chess")}>
            <Swords size={18} /> Open PacingChess <ArrowUpRight size={18} />
          </button>
        </div>

        <div className="hub-card toronto-card">
          <div className="hub-card-header">
            <span className="card-tag">TORONTO EDITION</span>
            <img src={PACINGPOLY_LOGO} alt="PacingPoly" style={{ width: "28px", height: "28px", borderRadius: "6px" }} />
          </div>
          <h2>PacinPoly: GTA Edition</h2>
          <p>The 40-node Greater Toronto Area operational real-estate engine. Deploy Solar Nodes, manage Kinetic Capital ($KC), and command transit hubs.</p>
          <button type="button" className="hub-launch-btn toronto-btn" onClick={() => navigate("/toronto")}>
            <MapPin size={18} /> Open PacingPoly <ArrowUpRight size={18} />
          </button>
        </div>
      </section>

      <ProductionCredit />
    </main>
  );
}
