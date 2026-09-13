import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Activity, ArrowUpRight, BookOpen, Brain, Check, CircleDot, Coins, Compass, Crown, Download, Gamepad2, Grid3X3, HeartPulse, MapPin, Moon, Puzzle, Radar, RefreshCw, Share2, Sparkles, Spade, Sun, Swords, Table2, Trophy, TreePalm, Users, Volume2, VolumeX, type LucideIcon } from "lucide-react";
import { PACINGAME_HUB_ART } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";
import UserProfileEditor from "@/components/UserProfileEditor";
import LeaderboardModal from "@/components/LeaderboardModal";
import RulesManualModal from "@/components/RulesManualModal";
import OfflineInstallModal from "@/components/OfflineInstallModal";
import { getUserAvatar, readUserProfile, type UserProfile } from "@shared/userProfile";
import { playEcosystemSound, triggerHapticFeedback } from "@shared/leaderboardAndFeedback";
import { buildPacinGameSharePayload } from "@shared/shareLink";

type SectorId = "arcade" | "boardroom" | "brain" | "cards" | "life";
type ModuleItem = { number: number; name: string; route: string; note: string; icon: LucideIcon };
type Sector = { id: SectorId; title: string; icon: LucideIcon; accent: string; description: string; modules: ModuleItem[] };

const sectors: Sector[] = [
  {
    id: "arcade",
    title: "Arcade",
    icon: Gamepad2,
    accent: "#f97316",
    description: "Fast reaction, timing, physics, and swipe protocols.",
    modules: [
      { number: 19, name: "PacinHockey", route: "/hockey", note: "60FPS air hockey", icon: Activity },
      { number: 20, name: "PacinDrop", route: "/drop", note: "Stack and Pop arcade", icon: CircleDot },
      { number: 14, name: "PacinRiposte", route: "/riposte", note: "Swipe fencing", icon: Swords },
      { number: 8, name: "PacinPath", route: "/path", note: "Kinetic maze", icon: Compass },
      { number: 12, name: "PacinPong", route: "/pong", note: "Local two-player defense", icon: CircleDot },
    ],
  },
  {
    id: "boardroom",
    title: "Boardroom",
    icon: Table2,
    accent: "#3b82f6",
    description: "Competitive control rooms, markets, boards, and tactical grids.",
    modules: [
      { number: 15, name: "PacingChess", route: "/chess", note: "WhatsApp turn play", icon: Swords },
      { number: 24, name: "PacinConquest", route: "/conquest", note: "North America world domination skirmish", icon: MapPin },
      { number: 11, name: "PacinPoly: GTA Edition", route: "/toronto", note: "40-node property trading", icon: MapPin },
      { number: 9, name: "PacinPerimeter", route: "/pacinperimeter", note: "10×10 fog of war", icon: Radar },
      { number: 3, name: "PacePoint", route: "/pacepoint", note: "4-point hard-lock", icon: CircleDot },
      { number: 5, name: "PacinGrid", route: "/pacingrid", note: "3×3 tactical lock", icon: Grid3X3 },
      { number: 6, name: "PacinLeap", route: "/grounds", note: "8×8 tactical override", icon: Sparkles },
      { number: 1, name: "PacinGrounds", route: "/arbitrage", note: "GTA market survival", icon: Activity },
    ],
  },
  {
    id: "brain",
    title: "Brain & Puzzle",
    icon: Brain,
    accent: "#ec4899",
    description: "Recall, assembly, matching, and flexible pattern recognition.",
    modules: [
      { number: 21, name: "Pacin3", route: "/pacin3", note: "8×8 match-3 puzzle", icon: Puzzle },
      { number: 22, name: "PacinGraph", route: "/pacingraph", note: "Tactical Sudoku protocol", icon: Grid3X3 },
      { number: 18, name: "PacinPuzzle: Cognitive Crypt", route: "/puzzle", note: "Three-mode puzzle matrix", icon: Puzzle },
      { number: 4, name: "PacinGleich", route: "/matching", note: "Image and emoji recall", icon: Grid3X3 },
    ],
  },
  {
    id: "cards",
    title: "Card Table",
    icon: Spade,
    accent: "#eab308",
    description: "Capital, hierarchy, and traditional card-table decisions.",
    modules: [
      { number: 23, name: "PacinCards", route: "/cards", note: "World card table and solitaire", icon: Spade },
      { number: 10, name: "PacinPoker", route: "/poker", note: "Play-money training table", icon: Coins },
      { number: 13, name: "PacinPresidents", route: "/presidents", note: "Sovereign card hierarchy", icon: Crown },
    ],
  },
  {
    id: "life",
    title: "Life & Wellness",
    icon: HeartPulse,
    accent: "#fef3c7",
    description: "Pacing, companionship, and restorative operator routines.",
    modules: [
      { number: 16, name: "PacinYard", route: "/caribbean", note: "Dominoes, Ludi, Cee-lo, and Find the Lady", icon: TreePalm },
      { number: 7, name: "PacinPatch", route: "/patch", note: "Truth perimeter and 4-4-4", icon: HeartPulse },
      { number: 17, name: "PacinPets", route: "/pets", note: "Digital companionship", icon: HeartPulse },
      { number: 2, name: "MyMy123 Rally", route: "/mymy", note: "Cognitive pacing drill", icon: Activity },
    ],
  },
];

const allModules = sectors.flatMap((sector) => sector.modules);

export default function PacinGameHub() {
  const [, navigate] = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem("pacingame:sound") !== "false");
  const [profile, setProfile] = useState<UserProfile>(() => readUserProfile());
  const [shareMessage, setShareMessage] = useState("");
  const [booting, setBooting] = useState<ModuleItem | null>(null);
  const profileAvatar = getUserAvatar(profile.avatarId);
  const { theme, setTheme } = useTheme();

  const tap = (kind: "click" | "success" = "click") => {
    if (soundOn) playEcosystemSound(kind);
    triggerHapticFeedback("light");
  };

  const refreshApp = async () => {
    try {
      const registrations = await navigator.serviceWorker?.getRegistrations?.();
      await Promise.all((registrations ?? []).map((registration) => registration.update()));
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

  const launchModule = (module: ModuleItem) => {
    tap();
    setBooting(module);
    window.setTimeout(() => navigate(module.route), 360);
  };

  return (
    <main className="operator-hub-shell">
      <header className="operator-hub-header">
        <Link className="operator-brand" href="/" aria-label="Return to PacinGame Operator Hub">
          <img src={PACINGAME_HUB_ART} alt="PacinGame operator mascot" />
          <span><strong>PacinGuy</strong><b>UNIVERSE</b></span>
        </Link>
        <div className="operator-header-actions">
          <button type="button" className="operator-utility-btn" onClick={() => { setLeaderboardOpen(true); tap(); }}><Trophy size={14} /> Leaderboard</button>
          <button type="button" className="operator-utility-btn" onClick={() => { setRulesOpen(true); tap(); }}><BookOpen size={14} /> Rules</button>
          <button type="button" className="operator-utility-btn" onClick={() => { void refreshApp(); tap(); }} title="Refresh PacinGame and check for updates"><RefreshCw size={14} /> Refresh App</button>
          <div className="operator-theme-controls" aria-label="Background theme">
            <button type="button" className={theme === "light" ? "active" : ""} onClick={() => { setTheme?.("light"); tap(); }} aria-pressed={theme === "light"}><Sun size={14} /> Bright</button>
            <button type="button" className={theme === "dark" ? "active" : ""} onClick={() => { setTheme?.("dark"); tap(); }} aria-pressed={theme === "dark"}><Moon size={14} /> Dark</button>
            <button type="button" className={theme === "optimal" ? "active" : ""} onClick={() => { setTheme?.("optimal"); tap(); }} aria-pressed={theme === "optimal"}><Sparkles size={14} /> Optimal</button>
          </div>
          <button type="button" className="operator-utility-btn" onClick={() => { navigate("/progress"); tap(); }} title="Open Kinetic Progress Report"><Activity size={14} /> Progress Report</button>
          <button type="button" className="operator-utility-btn" onClick={() => { navigate("/oracle"); tap(); }} title="Open The Kinetic Oracle"><Compass size={14} /> Kinetic Oracle</button>
          <button type="button" className="operator-utility-btn operator-share-btn" onClick={() => { void shareAppLink(); tap(); }}><Share2 size={14} /> Share App</button>
          <button type="button" className="operator-utility-btn operator-install-btn" onClick={() => { setInstallModalOpen(true); tap(); }}><Download size={14} /> Install</button>
          <button type="button" className="operator-sound-btn" onClick={() => { const next = !soundOn; setSoundOn(next); localStorage.setItem("pacingame:sound", String(next)); if (next) playEcosystemSound("success"); triggerHapticFeedback("light"); }} aria-label={soundOn ? "Mute Operator Hub audio" : "Enable Operator Hub audio"}>{soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
          <button type="button" className="operator-profile-btn" onClick={() => { setProfileOpen(true); tap(); }} aria-label="Open player profile"><span style={{ borderColor: profile.badgeColor, backgroundColor: `${profile.badgeColor}28` }}>{profileAvatar.emoji}</span><b>{profile.name}</b></button>
        </div>
      </header>

      {profileOpen && <div className="hub-profile-overlay" role="dialog" aria-modal="true" aria-label="Player profile"><div className="hub-profile-card"><button type="button" className="hub-profile-close" onClick={() => setProfileOpen(false)} aria-label="Close player profile">×</button><UserProfileEditor compact onSaved={(nextProfile) => { setProfile(nextProfile); setProfileOpen(false); tap("success"); }} /></div></div>}
      {leaderboardOpen && <LeaderboardModal onClose={() => setLeaderboardOpen(false)} />}
      {rulesOpen && <RulesManualModal onClose={() => setRulesOpen(false)} />}
      {installModalOpen && <OfflineInstallModal onClose={() => setInstallModalOpen(false)} />}

      <section className="operator-hub-intro"><div className="operator-kicker"><Sparkles size={14} /> Main page map · ecosystem overview</div><h1>PacinGuy <span>UNIVERSE</span></h1><p>Select a sector to explore the PacinGame module system.</p>{shareMessage && <div className="operator-share-feedback" role="status">{shareMessage}</div>}</section>

      <section className="operator-sector-grid" aria-label="PacinGame module sectors">
        {sectors.map((sector) => {
          const SectorIcon = sector.icon;
          return <article key={sector.id} className={`operator-sector operator-sector-${sector.id}`} style={{ "--sector-accent": sector.accent } as React.CSSProperties}>
            <div className="operator-sector-heading"><span className="operator-sector-icon"><SectorIcon size={22} /></span><div><h2>{sector.title}</h2><p>{sector.description}</p></div></div>
            <div className="operator-module-list">{sector.modules.map((module) => { const ModuleIcon = module.icon; return <button key={module.route} type="button" className="operator-module-btn" onClick={() => launchModule(module)} aria-label={`Module ${module.number} of ${allModules.length}: ${module.name}`}><span className="operator-module-icon"><ModuleIcon size={15} /></span><span className="operator-module-copy"><b>{module.name}</b><small>{module.note}</small></span><span className="operator-module-status" aria-hidden="true"><Check size={12} /></span></button>; })}</div>
          </article>;
        })}
        <article className="operator-core" aria-label={`Operator core with ${allModules.length} active modules`}><div className="operator-core-orbit"><div className="operator-core-avatar"><img src={PACINGAME_HUB_ART} alt="PacinGame operator core" /></div></div><strong>SYSTEM ACTIVE</strong><span>OPERATOR CORE · {allModules.length} MODULES ONLINE</span><small>Select a sector to explore</small></article>
      </section>

      <nav className="operator-bottom-nav" aria-label="Operator navigation"><button type="button" onClick={() => { setRulesOpen(true); tap(); }}><BookOpen size={17} /> <span>MISSIONS</span></button><button type="button" className="active" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><Crown size={17} /> <span>HOME</span></button><button type="button" onClick={() => { setProfileOpen(true); tap(); }}><Users size={17} /> <span>LOADOUT</span></button></nav>
      <ProductionCredit />

      {booting && <div className="operator-boot-screen" role="status" aria-live="polite"><div className="operator-boot-panel"><span className="operator-boot-mark"><ArrowUpRight size={20} /></span><b>ESTABLISHING UPLINK</b><strong>[ {booting.name.toUpperCase()} ]</strong><div className="operator-boot-track"><span /></div><small>Operator protocol loading…</small></div></div>}
    </main>
  );
}
