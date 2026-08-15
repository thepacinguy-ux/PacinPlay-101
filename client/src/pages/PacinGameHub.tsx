import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Zap, Swords, MapPin, Sparkles, Trophy, ArrowUpRight } from "lucide-react";
import { PACINGAME_HUB_ART, PACICHESS_LOGO, PACINPOLY_HUB_ART, MYMY123_HUB_ART } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";
import UserProfileEditor from "@/components/UserProfileEditor";
import { getUserAvatar, readUserProfile, type UserProfile } from "@shared/userProfile";

export default function PacinGameHub() {
  const [, navigate] = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(() => readUserProfile());
  const profileAvatar = getUserAvatar(profile.avatarId);

  return (
    <main className="hub-game-shell">
      <header className="hub-topbar">
        <div className="hub-wordmark">
          <img className="hub-logo-img" src={PACINGAME_HUB_ART} alt="PacinGame crowned mascot logo" />
          <span>PACINGAME <b>ECOSYSTEM</b></span>
        </div>
        <div className="hub-header-actions">
          <button type="button" className="hub-profile-btn" onClick={() => setProfileOpen(true)} aria-label="Open player profile">
            <span className="hub-profile-avatar" style={{ borderColor: profileAvatar.color, backgroundColor: `${profileAvatar.color}18` }}>{profileAvatar.emoji}</span>
            <span>{profile.name}</span>
          </button>
          <span className="hub-badge">OFFLINE READY</span>
        </div>
      </header>

      {profileOpen && (
        <div className="hub-profile-overlay" role="dialog" aria-modal="true" aria-label="Player profile">
          <div className="hub-profile-card">
            <button type="button" className="hub-profile-close" onClick={() => setProfileOpen(false)} aria-label="Close player profile">×</button>
            <UserProfileEditor compact onSaved={(nextProfile) => { setProfile(nextProfile); setProfileOpen(false); }} />
          </div>
        </div>
      )}

      <section className="hub-hero">
        <div className="hub-hero-badge"><Sparkles size={14} /> Official Game Suite</div>
        <h1>PLAY THE <span>PACINGAME</span> UNIVERSE</h1>
        <p>Choose your module. Fast-paced cognitive drills, shareable group-chat chess, and Toronto property trading.</p>
      </section>

      <section className="hub-grid">
        <div className="hub-card mymy-card">
          <div className="hub-card-art-wrap">
            <img className="hub-card-art" src={MYMY123_HUB_ART} alt="MyMy123 crowned orange mascot" />
            <span className="card-tag">NEW MODULE</span>
          </div>
          <div className="hub-card-header">
            <span className="card-kicker">COGNITIVE PACING DRILL</span>
            <Zap size={24} color="#0ea5e9" />
          </div>
          <h2>MyMy123 Rally</h2>
          <p>A brutalist, dark-mode cognitive pacing drill. Alternate counting 1, 2, 3 with MyMy while dodging the saboteur trap (4).</p>
          <button type="button" className="hub-launch-btn mymy-btn" onClick={() => navigate("/mymy")}>
            <Zap size={18} /> Launch MyMy123 <ArrowUpRight size={18} />
          </button>
        </div>

        <div className="hub-card chess-card">
          <div className="hub-card-art-wrap hub-card-art-wrap-chess">
            <img className="hub-card-art hub-card-art-chess" src={PACICHESS_LOGO} alt="PacingChess" />
            <span className="card-tag">MULTIPLIER & AI</span>
          </div>
          <div className="hub-card-header">
            <span className="card-kicker">WHATSAPP TURN PLAY</span>
            <Swords size={24} color="#2563eb" />
          </div>
          <h2>PacingChess</h2>
          <p>Mobile-first turn-based chess for WhatsApp users with 10 distinct AI practice opponents, solid SVG pieces, and persistent rooms.</p>
          <button type="button" className="hub-launch-btn chess-btn" onClick={() => navigate("/chess")}>
            <Swords size={18} /> Open PacingChess <ArrowUpRight size={18} />
          </button>
        </div>

        <div className="hub-card toronto-card">
          <div className="hub-card-art-wrap hub-card-art-wrap-poly">
            <img className="hub-card-art" src={PACINPOLY_HUB_ART} alt="PacinPoly geometric orange mascot" />
            <span className="card-tag">TORONTO EDITION</span>
          </div>
          <div className="hub-card-header">
            <span className="card-kicker">40-NODE GTA BOARD</span>
            <MapPin size={24} color="#dc2626" />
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
