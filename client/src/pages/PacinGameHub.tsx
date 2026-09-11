import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Zap, Swords, MapPin, Sparkles, Trophy, ArrowUpRight, Grid3X3, Radar, CircleDot, BookOpen, Volume2, VolumeX, Compass, Puzzle, Download, TrendingUp, Crown, Share2, Coins, Activity, HeartPulse, RefreshCw, Moon, Sun } from "lucide-react";
import { PACINGAME_HUB_ART, PACICHESS_LOGO, PACINPOLY_HUB_ART, MYMY123_HUB_ART, PACINGRID_LOGO, PACINPERIMETER_LOGO, PACEPOINT_LOGO, PACINGLEICH_LOGO, PACIN_RIPOSTE_LOGO, PACINPONG_LOGO, PACINGROUNDS_LOGO, PACINLEAP_LOGO, PACIN_GROUNDS_ARBITRAGE_LOGO, PACINYARD_LOGO, PACINPRESIDENTS_LOGO, PACINPOKER_LOGO, PACINPATH_LOGO, PACINPATCH_LOGO, PACINPETS_LOGO, PACINPUZZLE_LOGO, PACINHOCKEY_LOGO, PACINDROP_LOGO, PACIN3_LOGO } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";
import UserProfileEditor from "@/components/UserProfileEditor";
import LeaderboardModal from "@/components/LeaderboardModal";
import RulesManualModal from "@/components/RulesManualModal";
import OfflineInstallModal from "@/components/OfflineInstallModal";
import { getUserAvatar, readUserProfile, type UserProfile } from "@shared/userProfile";
import { playEcosystemSound, triggerHapticFeedback } from "@shared/leaderboardAndFeedback";
import { buildPacinGameSharePayload } from "@shared/shareLink";

export default function PacinGameHub() {
  const [, navigate] = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem("pacingame:sound") !== "false");
  const [profile, setProfile] = useState<UserProfile>(() => readUserProfile());
  const [shareMessage, setShareMessage] = useState("");
  const profileAvatar = getUserAvatar(profile.avatarId);
  const { theme, setTheme } = useTheme();

  const refreshApp = async () => {
    try {
      const registrations = await navigator.serviceWorker?.getRegistrations?.();
      await Promise.all((registrations ?? []).map(registration => registration.update()));
    } catch {
      // A normal reload remains a safe fallback when service-worker APIs are unavailable.
    }
    window.location.reload();
  };

  const shareAppLink = async () => {
    const url = window.location.href;
    const payload = buildPacinGameSharePayload(url);
    try {
      if (navigator.share) {
        await navigator.share(payload);
        setShareMessage("Share sheet ready");
      } else {
        await navigator.clipboard.writeText(url);
        setShareMessage("Link copied");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        setShareMessage("Link copied");
      } catch {
        setShareMessage("Copy the address bar link");
      }
    }
    window.setTimeout(() => setShareMessage(""), 2400);
  };

  return (
    <main className="hub-game-shell">
      <header className="hub-topbar">
        <div className="hub-wordmark">
          <img className="hub-logo-img" src={PACINGAME_HUB_ART} alt="PacinGame crowned mascot logo" />
          <span>PACINGAME <b>ECOSYSTEM</b></span>
        </div>
        <div className="hub-header-actions flex items-center gap-2">
          <button type="button" className="px-3 py-1.5 text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border-2 border-black rounded-lg shadow-[2px_2px_0px_#000] flex items-center gap-1.5 transition" onClick={() => { setLeaderboardOpen(true); playEcosystemSound("click"); triggerHapticFeedback("light"); }}>
            <Trophy size={14} className="text-amber-500" /> Leaderboard
          </button>
          <button type="button" className="px-3 py-1.5 text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border-2 border-black rounded-lg shadow-[2px_2px_0px_#000] flex items-center gap-1.5 transition" onClick={() => { setRulesOpen(true); playEcosystemSound("click"); triggerHapticFeedback("light"); }}>
            <BookOpen size={14} className="text-orange-600" /> Rules
          </button>
          <button type="button" className="hub-refresh-btn" onClick={() => { refreshApp(); playEcosystemSound("click"); triggerHapticFeedback("light"); }} title="Refresh PacinGame and check for updates">
            <RefreshCw size={14} /> Refresh App
          </button>
          <div className="hub-theme-pair" aria-label="Background theme">
            <button type="button" className={`hub-theme-btn ${theme === "light" ? "active" : ""}`} onClick={() => { setTheme?.("light"); playEcosystemSound("click"); triggerHapticFeedback("light"); }} aria-pressed={theme === "light"} title="Use bright backgrounds"><Sun size={14} /> Bright</button>
            <button type="button" className={`hub-theme-btn ${theme === "dark" ? "active" : ""}`} onClick={() => { setTheme?.("dark"); playEcosystemSound("click"); triggerHapticFeedback("light"); }} aria-pressed={theme === "dark"} title="Use dark backgrounds"><Moon size={14} /> Dark</button>
            <button type="button" className={`hub-theme-btn ${theme === "optimal" ? "active" : ""}`} onClick={() => { setTheme?.("optimal"); playEcosystemSound("click"); triggerHapticFeedback("light"); }} aria-pressed={theme === "optimal"} title="Use warm paper backgrounds for lower visual fatigue"><Sparkles size={14} /> Optimal</button>
          </div>
          <button type="button" className="hub-progress-nav-btn" onClick={() => { navigate("/progress"); playEcosystemSound("click"); triggerHapticFeedback("light"); }} title="Open Kinetic Progress Report">
            <Activity size={14} /> Progress Report
          </button>
          <button type="button" className="hub-oracle-nav-btn" onClick={() => { navigate("/oracle"); playEcosystemSound("click"); triggerHapticFeedback("light"); }} title="Open The Kinetic Oracle">
            <Compass size={14} /> Kinetic Oracle
          </button>
          <button type="button" className="px-3 py-1.5 text-xs font-bold bg-sky-100 hover:bg-sky-200 text-neutral-900 border-2 border-black rounded-lg shadow-[2px_2px_0px_#000] flex items-center gap-1.5 transition" onClick={() => { shareAppLink(); playEcosystemSound("click"); triggerHapticFeedback("light"); }} title="Share PacinGame with another device"><Share2 size={14} /> Share App</button>
          <button type="button" className="px-3 py-1.5 text-xs font-bold bg-orange-500 hover:bg-orange-600 text-black border-2 border-black rounded-lg shadow-[2px_2px_0px_#000] flex items-center gap-1.5 transition" onClick={() => { setInstallModalOpen(true); playEcosystemSound("click"); triggerHapticFeedback("light"); }} title="Download App for Offline Device Play">
            <Download size={14} /> Download App
          </button>
          <button
            type="button"
            className="px-2.5 py-1.5 text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border-2 border-black rounded-lg shadow-[2px_2px_0px_#000] flex items-center gap-1 transition"
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              localStorage.setItem("pacingame:sound", String(next));
              if (next) playEcosystemSound("success");
              triggerHapticFeedback("light");
            }}
            title={soundOn ? "Mute Ecosystem Audio" : "Enable Ecosystem Audio"}
          >
            {soundOn ? <Volume2 size={14} className="text-orange-600" /> : <VolumeX size={14} className="text-neutral-400" />}
          </button>
          <button type="button" className="hub-profile-btn" onClick={() => { setProfileOpen(true); playEcosystemSound("click"); triggerHapticFeedback("light"); }} aria-label="Open player profile">
            <span className="hub-profile-avatar" style={{ borderColor: profile.badgeColor, backgroundColor: `${profile.badgeColor}18` }}>{profileAvatar.emoji}</span>
            <span>{profile.name}</span>
          </button>
          <button type="button" className="hub-offline-cta" onClick={() => { setInstallModalOpen(true); playEcosystemSound("click"); triggerHapticFeedback("light"); }} title="Install PacinGame for offline play"><Download size={15} /> <span>Offline Play</span></button>
          <span className="hub-badge">OFFLINE READY</span>
        </div>
      </header>

      {profileOpen && (
        <div className="hub-profile-overlay" role="dialog" aria-modal="true" aria-label="Player profile">
          <div className="hub-profile-card">
            <button type="button" className="hub-profile-close" onClick={() => setProfileOpen(false)} aria-label="Close player profile">×</button>
            <UserProfileEditor compact onSaved={(nextProfile) => { setProfile(nextProfile); setProfileOpen(false); playEcosystemSound("success"); triggerHapticFeedback("success"); }} />
          </div>
        </div>
      )}

      {leaderboardOpen && <LeaderboardModal onClose={() => setLeaderboardOpen(false)} />}
      {rulesOpen && <RulesManualModal onClose={() => setRulesOpen(false)} />}
      {installModalOpen && <OfflineInstallModal onClose={() => setInstallModalOpen(false)} />}

      <section className="hub-hero">
        <div className="hub-hero-badge"><Sparkles size={14} /> Official Game Suite</div>
        <h1>PLAY THE <span>PACINGAME</span> UNIVERSE</h1>
        <p>Choose your module. Fast-paced cognitive drills, shareable group-chat chess, Toronto property trading, and recall training.</p>
          <div className="hub-hero-actions"><button type="button" className="hub-offline-hero-cta" onClick={() => { setInstallModalOpen(true); playEcosystemSound("click"); triggerHapticFeedback("light"); }}><Download size={17} /> Install for offline play</button><button type="button" className="hub-share-hero-cta" onClick={() => { shareAppLink(); playEcosystemSound("click"); triggerHapticFeedback("light"); }}><Share2 size={17} /> Share App Link</button></div>
          {shareMessage && <div className="hub-share-feedback" role="status">{shareMessage}</div>}
      </section>

      <section className="hub-grid">
        <div className="hub-card mymy-card"><span className="module-counter" aria-label="Module 2 of 21">02</span>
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

        <div className="hub-card chess-card"><span className="module-counter" aria-label="Module 15 of 21">15</span>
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

        <div className="hub-card hockey-card"><span className="module-counter" aria-label="Module 19 of 21">19</span>
          <div className="hub-card-art-wrap hub-card-art-wrap-hockey"><img className="hockey-card-art" src={PACINHOCKEY_LOGO} alt="PacinHockey crossed hockey logo" /><span className="card-tag">CANVAS PHYSICS</span></div>
          <div className="hub-card-header"><span className="card-kicker">60FPS AIR HOCKEY</span><Activity size={24} color="#2563eb" /></div>
          <h2>PacinHockey</h2>
          <p>Drag the blue paddle, track the puck, and outpace a local AI opponent in a first-to-seven kinetic table.</p>
          <button type="button" className="hub-launch-btn hockey-btn" onClick={() => navigate("/hockey")}><Activity size={18} /> Launch PacinHockey <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card toronto-card"><span className="module-counter" aria-label="Module 11 of 21">11</span>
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

        <div className="hub-card grid-card"><span className="module-counter" aria-label="Module 5 of 21">05</span>
          <div className="hub-card-art-wrap">
            <img className="hub-card-art" src={PACINGRID_LOGO} alt="PacinGrid" />
            <span className="card-tag">MODULE 4</span>
          </div>
          <div className="hub-card-header"><span className="card-kicker">3×3 TACTICAL LOCK</span><Grid3X3 size={24} color="#16a34a" /></div>
          <h2>PacinGrid</h2>
          <p>A clean Tic Tac Toe baseline-control drill. Secure three aligned nodes before the Crimson Saboteur blocks your perimeter.</p>
          <button type="button" className="hub-launch-btn grid-btn" onClick={() => navigate("/pacingrid")}><Grid3X3 size={18} /> Open PacinGrid <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card perimeter-card"><span className="module-counter" aria-label="Module 9 of 21">09</span>
          <div className="hub-card-art-wrap">
            <img className="hub-card-art" src={PACINPERIMETER_LOGO} alt="PacinPerimeter" />
            <span className="card-tag">MODULE 6</span>
          </div>
          <div className="hub-card-header"><span className="card-kicker">10×10 FOG OF WAR</span><Radar size={24} color="#7c3aed" /></div>
          <h2>PacinPerimeter</h2>
          <p>Search the blind perimeter, locate hidden hardware, and secure all 17 occupied nodes with precise coordinate strikes.</p>
          <button type="button" className="hub-launch-btn perimeter-btn" onClick={() => navigate("/pacinperimeter")}><Radar size={18} /> Open PacinPerimeter <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card pacepoint-card"><span className="module-counter" aria-label="Module 3 of 21">03</span>
          <div className="hub-card-art-wrap">
            <img className="hub-card-art" src={PACEPOINT_LOGO} alt="PacePoint" />
            <span className="card-tag">MODULE 5</span>
          </div>
          <div className="hub-card-header"><span className="card-kicker">4-POINT HARD-LOCK</span><CircleDot size={24} color="#ea580c" /></div>
          <h2>PacePoint</h2>
          <p>Drop heavy tokens into a gravitational array and cut the Saboteur’s momentum before four points align.</p>
          <button type="button" className="hub-launch-btn pacepoint-btn" onClick={() => navigate("/pacepoint")}><CircleDot size={18} /> Open PacePoint <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card matching-card"><span className="module-counter" aria-label="Module 4 of 21">04</span>
          <div className="hub-card-art-wrap">
            <img className="hub-card-art" src={PACINGLEICH_LOGO} alt="PacinGleich logo" />
            <span className="card-tag">NEW MODULE</span>
          </div>
          <div className="hub-card-header"><span className="card-kicker">IMAGE & EMOJI RECALL</span><Puzzle size={24} color="#0ea5e9" /></div>
          <h2>PacinGleich</h2>
          <p>Pair standard emojis and supplied PacinGuy Productions artwork across three escalating levels, built for quick offline play.</p>
          <button type="button" className="hub-launch-btn matching-btn" onClick={() => navigate("/matching")}><Puzzle size={18} /> Launch PacinGleich <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card riposte-hub-card"><span className="module-counter" aria-label="Module 14 of 21">14</span>
          <div className="hub-card-art-wrap">
            <img className="hub-card-art" src={PACIN_RIPOSTE_LOGO} alt="PacinRiposte swipe fencing" />
            <span className="card-tag">MODULE 9</span>
          </div>
          <div className="hub-card-header"><span className="card-kicker">REAL-TIME SWIPE FENCING</span><Swords size={24} color="#ff6600" /></div>
          <h2>PacinRiposte</h2>
          <p>Read the incoming line, then swipe to block or strike. Fast local rounds turn familiar mobile gestures into a focused fencing drill.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/riposte")} style={{ backgroundColor: "#ff6600", color: "#000", fontWeight: "700" }}><Swords size={18} /> Launch PacinRiposte <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card pong-hub-card"><span className="module-counter" aria-label="Module 12 of 21">12</span>
          <div className="hub-card-art-wrap">
            <img className="hub-card-art" src={PACINPONG_LOGO} alt="PacinPong logo" />
            <span className="card-tag">MODULE 10</span>
          </div>
          <div className="hub-card-header"><span className="card-kicker">KINETIC DEFENSE / LOCAL PVP</span><CircleDot size={24} color="#ff7a18" /></div>
          <h2>PacinPong</h2>
          <p>Defend the baseline in a portrait air-hockey arena. Two operators can drag their neon shields at once on the same device.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/pong")} style={{ backgroundColor: "#ff7a18", color: "#050505", fontWeight: "700" }}><CircleDot size={18} /> Launch PacinPong <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card grounds-card"><span className="module-counter" aria-label="Module 6 of 21">06</span>
          <div className="hub-card-art-wrap">
            <img className="hub-card-art" src={PACINLEAP_LOGO} alt="PacinLeap orange and blue leap mascots" />
            <span className="card-tag">MODULE 11</span>
          </div>
          <div className="hub-card-header"><span className="card-kicker">8×8 TACTICAL OVERRIDE</span><Sparkles size={24} color="#f97316" /></div>
          <h2>PacinLeap</h2>
          <p>Leap across the operational matrix, capture opposing assets, and promote standard nodes into Sovereign Assets.</p>
          <button type="button" className="hub-launch-btn grounds-btn" onClick={() => navigate("/grounds")}><Sparkles size={18} /> Launch PacinLeap <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card arbitrage-hub-card"><span className="module-counter" aria-label="Module 1 of 21">01</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACIN_GROUNDS_ARBITRAGE_LOGO} alt="PacinGrounds" /><span className="card-tag">NODE 13</span></div>
          <div className="hub-card-header"><span className="card-kicker">GTA MARKET SURVIVAL</span><TrendingUp size={24} color="#ff6600" /></div>
          <h2>PacinGrounds</h2>
          <p>Trade volatile grid-node assets, outrun Sludge Decay, manage compounding debt, and survive the TTC Algorithmic Auditor across a 30-day cycle.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/arbitrage")} style={{ backgroundColor: "#ff6600", color: "#000", fontWeight: "700" }}><TrendingUp size={18} /> Launch PacinGrounds <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card presidents-hub-card"><span className="module-counter" aria-label="Module 13 of 21">13</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACINPRESIDENTS_LOGO} alt="PacinPresidents Sovereign Hierarchy" /><span className="card-tag">MODULE 12</span></div>
          <div className="hub-card-header"><span className="card-kicker">SOVEREIGN CARD HIERARCHY</span><Crown size={24} color="#f59e0b" /></div>
          <h2>PacinPresidents</h2>
          <p>Deploy kinetic assets, flush the sludge with a System Override, and climb from Sludge to Sovereign across a local card table.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/presidents")} style={{ backgroundColor: "#f59e0b", color: "#111827", fontWeight: "700" }}><Crown size={18} /> Launch PacinPresidents <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card poker-hub-card"><span className="module-counter" aria-label="Module 10 of 21">10</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACINPOKER_LOGO} alt="PacinPoker Kinetic Capital Management" /><span className="card-tag">MODULE 13</span></div>
          <div className="hub-card-header"><span className="card-kicker">PLAY-MONEY TRAINING TABLE</span><Coins size={24} color="#f59e0b" /></div>
          <h2>PacinPoker</h2>
          <p>Practice five poker variants with local AI Saboteurs, disciplined learner guidance, and psychological telemetry tells.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/poker")} style={{ backgroundColor: "#f59e0b", color: "#111827", fontWeight: "700" }}><Coins size={18} /> Launch PacinPoker <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card path-hub-card"><span className="module-counter" aria-label="Module 8 of 21">08</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACINPATH_LOGO} alt="PacinPath kinetic maze" /><span className="card-tag">MODULE 16</span></div>
          <div className="hub-card-header"><span className="card-kicker">KINETIC MAZE / GTA NODE</span><Zap size={24} color="#ff6f31" /></div>
          <h2>PacinPath</h2>
          <p>Swipe through a 19×19 operational maze, collect Kinetic Nodes, trigger System Overrides, and outmaneuver four Saboteur Matrix agents.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/path")} style={{ backgroundColor: "#ff6f31", color: "#050505", fontWeight: "700" }}><Zap size={18} /> Launch PacinPath <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card patch-hub-card"><span className="module-counter" aria-label="Module 7 of 21">07</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACINPATCH_LOGO} alt="PacinPatch Alignment Grid" /><span className="card-tag">NODE 17</span></div>
          <div className="hub-card-header"><span className="card-kicker">TRUTH PERIMETER / 4-4-4</span><CircleDot size={24} color="#06b6d4" /></div>
          <h2>PacinPatch</h2>
          <p>Lock Dream / Desire, Positive, Now, and Real inside the Truth perimeter, then ignite a guided 4-4-4 breathing cycle.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/patch")} style={{ backgroundColor: "#06b6d4", color: "#031318", fontWeight: "700" }}><CircleDot size={18} /> Launch PacinPatch <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card caribbean-hub-card"><span className="module-counter" aria-label="Module 16 of 21">16</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACINYARD_LOGO} alt="PacinYard Caribbean Dominoes Cricket" /><span className="card-tag">CARIBBEAN CRICKET</span></div>
          <div className="hub-card-header"><span className="card-kicker">CARIBBEAN DOMINOES CRICKET</span><Coins size={24} color="#00ffff" /></div>
          <h2>PacinYard</h2>
          <p>Play Caribbean Dominoes Cricket with pip or number faces, spinner bones, themed tiles, and a tactical local AI against the shared Kinetic Capital economy.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/caribbean")} style={{ backgroundColor: "#00ffff", color: "#061318", fontWeight: "700" }}><Coins size={18} /> Launch PacinYard <ArrowUpRight size={18} /></button>
        </div>
        <div className="hub-card pacin3-hub-card"><span className="module-counter" aria-label="Module 21 of 21">21</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACIN3_LOGO} alt="Pacin3 Match 3 Puzzle" /><span className="card-tag">NEW SUBMODULE</span></div>
          <div className="hub-card-header"><span className="card-kicker">8×8 MATCH 3 PUZZLE</span><Puzzle size={24} color="#f59e0b" /></div>
          <h2>Pacin3</h2>
          <p>Navigate an 8×8 candy matrix, make adjacent swaps, trigger cascades, and build a bright kinetic chain with optional minimal electronic BGM.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/pacin3")} style={{ backgroundColor: "#fbbf24", color: "#111827", fontWeight: "700" }}><Puzzle size={18} /> Launch Pacin3 <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card pacindrop-hub-card"><span className="module-counter" aria-label="Module 20 of 21">20</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACINDROP_LOGO} alt="PacinDrop Drop Stack Pop" /><span className="card-tag">NEW MODULE</span></div>
          <div className="hub-card-header"><span className="card-kicker">DROP · STACK · POP</span><CircleDot size={24} color="#f97316" /></div>
          <h2>PacinDrop</h2>
          <p>Choose PacinStack for tactical falling blocks or PacinPop for precision bubble clears in a best-of-three arcade protocol.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/drop")} style={{ backgroundColor: "#f97316", color: "#111827", fontWeight: "700" }}><CircleDot size={18} /> Launch PacinDrop <ArrowUpRight size={18} /></button>
        </div>

        <div className="hub-card pacinpets-hub-card"><span className="module-counter" aria-label="Module 17 of 21">17</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACINPETS_LOGO} alt="PacinPets pixel companions" /><span className="card-tag">NEW MODULE</span></div>
          <div className="hub-card-header"><span className="card-kicker">DIGITAL COMPANIONSHIP</span><HeartPulse size={24} color="#0891b2" /></div>
          <h2>PacinPets</h2>
          <p>Care for a local digital companion through energy, mood, hygiene, health, training, and playful kinetic tricks.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/pets")} style={{ backgroundColor: "#67e8f9", color: "#082f49", fontWeight: "700" }}><HeartPulse size={18} /> Launch PacinPets <ArrowUpRight size={18} /></button>
        </div>
        <div className="hub-card pacinpuzzle-hub-card"><span className="module-counter" aria-label="Module 18 of 21">18</span>
          <div className="hub-card-art-wrap"><img className="hub-card-art" src={PACINPUZZLE_LOGO} alt="PacinPuzzle Cognitive Crypt" /><span className="card-tag">NEW MODULE</span></div>
          <div className="hub-card-header"><span className="card-kicker">THREE-MODE PUZZLE MATRIX</span><Puzzle size={24} color="#0891b2" /></div>
          <h2>PacinPuzzle: Cognitive Crypt</h2>
          <p>Switch between Crossword, Word Search, and Assembly modes with Knight-Vanguard hints for focused offline puzzle practice.</p>
          <button type="button" className="hub-launch-btn" onClick={() => navigate("/puzzle")} style={{ backgroundColor: "#67e8f9", color: "#082f49", fontWeight: "700" }}><Puzzle size={18} /> Launch PacinPuzzle <ArrowUpRight size={18} /></button>
        </div>
      </section>

      <ProductionCredit />
    </main>
  );
}
