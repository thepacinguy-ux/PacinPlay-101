import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Activity, ArrowUpRight, BookOpen, Brain, CalendarDays, Check, ChevronDown, ChevronRight, CircleDot, Coins, Compass, Crown, Download, Gamepad2, Gauge, Grid3X3, HeartPulse, MapPin, Moon, Puzzle, Radar, RefreshCw, ScanSearch, ShieldCheck, Share2, Sparkles, Spade, Sun, Swords, Table2, Trophy, TreePalm, Utensils, Users, Volume2, VolumeX, type LucideIcon } from "lucide-react";
 import { PACICHESS_LOGO, PACIN3_LOGO, PACINCARD_LOGO, PACINCONQUEST_LOGO, PACINDROP_LOGO, PACINGLEICH_LOGO, PACINGAME_HUB_ART, PACINGRID_LOGO, PACINGRAPH_LOGO, PACINGPOLY_LOGO, PACIN_GROUNDS_ARBITRAGE_LOGO, PACINPATH_LOGO, PACINPATCH_LOGO, PACINPETS_LOGO, PACINPERIMETER_LOGO, PACINPOKER_LOGO, PACINPONG_LOGO, PACINPUZZLE_LOGO, PACIN_RIPOSTE_LOGO, PACINHOCKEY_LOGO, PACINLEAP_LOGO, PACINYARD_LOGO, PACINFLOW_LOGO, PACINSOLITAIRE_LOGO, PACINGIN_LOGO, PACINPULSE_LOGO, PACINSPADES_LOGO, PACINMEMO_LOGO, PACINVAULT_LOGO, PACINTRACK_LOGO, PACINPORTAL_LOGO, PACINCANTINA_LOGO, PACINLOG_LOGO, PACINPOP_LOGO, PACINDOODLE_LOGO, PACINSORT_LOGO, PACINBOUNCE_LOGO, PACINBREATHE_LOGO, PACINDRUM_LOGO, PACINARK_LOGO, PACINCAR_LOGO, PACINSCRIBE_LOGO, PACINAUCTION_LOGO, PACINDRONE_LOGO, PACINTRUCK_LOGO, PACINRC_LOGO, PACINHOPPER_LOGO, PACINCHEF_LOGO, PACINWORDS_LOGO, PACINSHADOW_LOGO, PACINGARDEN_LOGO, MYMY123_HUB_ART, PACEPOINT_LOGO } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";
import UserProfileEditor from "@/components/UserProfileEditor";
import LeaderboardModal from "@/components/LeaderboardModal";
import RulesManualModal from "@/components/RulesManualModal";
import OfflineInstallModal from "@/components/OfflineInstallModal";
import { getUserAvatar, LOADOUT_MODULES, readLoadout, readUserProfile, type UserProfile } from "@shared/userProfile";
import { playEcosystemSound, triggerHapticFeedback } from "@shared/leaderboardAndFeedback";
import { buildPacinGameSharePayload } from "@shared/shareLink";

type SectorId = "arcade" | "boardroom" | "brain" | "cards" | "life";
type ModuleItem = { number: number; name: string; route: string; note: string; icon: LucideIcon; image: string };
type Sector = { id: SectorId; title: string; icon: LucideIcon; accent: string; description: string; modules: ModuleItem[] };

const sectors: Sector[] = [
  { id: "arcade", title: "Arcade", icon: Gamepad2, accent: "#f97316", description: "Fast reaction, timing, physics, and swipe protocols.", modules: [
    { number: 1, name: "PacinDrop", route: "/drop", note: "Stack and Pop arcade", icon: CircleDot, image: PACINDROP_LOGO },
    { number: 2, name: "PacinHockey", route: "/hockey", note: "60FPS air hockey", icon: Activity, image: PACINHOCKEY_LOGO },
    { number: 3, name: "PacinPath", route: "/path", note: "Kinetic maze", icon: Compass, image: PACINPATH_LOGO },
    { number: 4, name: "PacinPong", route: "/pong", note: "Local two-player defense", icon: CircleDot, image: PACINPONG_LOGO },
    { number: 5, name: "PacinRiposte", route: "/riposte", note: "Swipe fencing", icon: Swords, image: PACIN_RIPOSTE_LOGO },
    { number: 32, name: "PacinPortal", route: "/portal", note: "Ghost arcade simulations", icon: Gamepad2, image: PACINPORTAL_LOGO },
    { number: 35, name: "PacinPop", route: "/pop", note: "Tactile bubble decompression", icon: CircleDot, image: PACINPOP_LOGO },
    { number: 38, name: "PacinBounce", route: "/bounce", note: "Angle-and-parabola bumper field", icon: Activity, image: PACINBOUNCE_LOGO },
    { number: 42, name: "PacinCar", route: "/car", note: "60FPS pursuit simulator", icon: Activity, image: PACINCAR_LOGO },
    { number: 45, name: "PacinDRONE", route: "/drone", note: "Sky parcel delivery", icon: Radar, image: PACINDRONE_LOGO },
    { number: 46, name: "PacinTRUCK", route: "/truck", note: "Dock cargo driving", icon: Activity, image: PACINTRUCK_LOGO },
    { number: 47, name: "PacinRC", route: "/rc", note: "Radio-control garage and racing", icon: Gauge, image: PACINRC_LOGO },
    { number: 48, name: "PacinHopper", route: "/hopper", note: "Hop, dodge, and ride the logs", icon: Gamepad2, image: PACINHOPPER_LOGO },
    { number: 49, name: "PacinChef", route: "/chef", note: "Exact-order ghost kitchen rush", icon: Utensils, image: PACINCHEF_LOGO },
    { number: 50, name: "PacinWords", route: "/words", note: "Premium-tile word arcade", icon: BookOpen, image: PACINWORDS_LOGO },
    { number: 51, name: "PacinShadow", route: "/shadow", note: "Guess the grayscale silhouette", icon: ScanSearch, image: PACINSHADOW_LOGO },
  ] },
  { id: "boardroom", title: "Boardroom", icon: Table2, accent: "#3b82f6", description: "Competitive control rooms, markets, boards, and tactical grids.", modules: [
    { number: 6, name: "PacinChess", route: "/chess", note: "WhatsApp turn play", icon: Swords, image: PACICHESS_LOGO },
    { number: 7, name: "PacinConquest", route: "/conquest", note: "North America world domination skirmish", icon: MapPin, image: PACINCONQUEST_LOGO },
    { number: 8, name: "PacinGrid", route: "/pacingrid", note: "3×3 tactical lock", icon: Grid3X3, image: PACINGRID_LOGO },
    { number: 9, name: "PacinGrounds", route: "/arbitrage", note: "GTA market survival", icon: Activity, image: PACIN_GROUNDS_ARBITRAGE_LOGO },
    { number: 10, name: "PacinLeap", route: "/grounds", note: "8×8 tactical override", icon: Sparkles, image: PACINLEAP_LOGO },
    { number: 11, name: "PacinPerimeter", route: "/pacinperimeter", note: "10×10 fog of war", icon: Radar, image: PACINPERIMETER_LOGO },
    { number: 12, name: "PacinPoint", route: "/pacepoint", note: "4-point hard-lock", icon: CircleDot, image: PACEPOINT_LOGO },
    { number: 13, name: "PacinPoly", route: "/toronto", note: "GTA Edition · 40-node property trading", icon: MapPin, image: PACINGPOLY_LOGO },
    { number: 44, name: "PacinAUCTION", route: "/auction", note: "Master vault lot flipping", icon: Coins, image: PACINAUCTION_LOGO },
  ] },
  { id: "brain", title: "Brain & Puzzle", icon: Brain, accent: "#ec4899", description: "Recall, assembly, matching, and flexible pattern recognition.", modules: [
    { number: 14, name: "Pacin3", route: "/pacin3", note: "8×8 match-3 puzzle", icon: Puzzle, image: PACIN3_LOGO },
    { number: 15, name: "PacinCrypt", route: "/puzzle", note: "Three-mode cognitive puzzle matrix", icon: Puzzle, image: PACINPUZZLE_LOGO },
    { number: 16, name: "PacinGleich", route: "/matching", note: "Image and emoji recall", icon: Grid3X3, image: PACINGLEICH_LOGO },
    { number: 17, name: "PacinGraph", route: "/pacingraph", note: "World Sudoku protocol", icon: Grid3X3, image: PACINGRAPH_LOGO },
    { number: 18, name: "PacinVault", route: "/vault", note: "Encrypted local vault", icon: ShieldCheck, image: PACINVAULT_LOGO },
    { number: 36, name: "PacinDoodle", route: "/doodle", note: "Freehand ghost canvas", icon: Sparkles, image: PACINDOODLE_LOGO },
    { number: 37, name: "PacinSort", route: "/sort", note: "Keep-or-trash swipe protocol", icon: Puzzle, image: PACINSORT_LOGO },
    { number: 40, name: "PacinDrum", route: "/drum", note: "Rich texture rhythm memory", icon: Sparkles, image: PACINDRUM_LOGO },
    { number: 43, name: "PacinScribe", route: "/scribe", note: "Sticky notes and cursive motor lab", icon: BookOpen, image: PACINSCRIBE_LOGO },
  ] },
  { id: "cards", title: "Card Table", icon: Spade, accent: "#eab308", description: "Capital, hierarchy, and traditional card-table decisions.", modules: [
    { number: 19, name: "PacinPoker", route: "/poker", note: "Play-money training table", icon: Coins, image: PACINPOKER_LOGO },
    { number: 20, name: "PacinTrio", route: "/trio", note: "Presidents, Hearts, and Big Two", icon: Crown, image: PACINCARD_LOGO },
    { number: 21, name: "PacinSolitaire", route: "/solitaire", note: "Frictionless Klondike focus table", icon: Spade, image: PACINSOLITAIRE_LOGO },
    { number: 22, name: "PacinGin", route: "/gin", note: "Frictionless pattern-recognition table", icon: Spade, image: PACINGIN_LOGO },
    { number: 23, name: "PacinSpades", route: "/spades", note: "Solo strategic rhythm table", icon: Spade, image: PACINSPADES_LOGO },
    { number: 33, name: "PacinCantina", route: "/cantina", note: "Italian Briscola and Scopone archive", icon: Spade, image: PACINCANTINA_LOGO },
  ] },
  { id: "life", title: "Life & Wellness", icon: HeartPulse, accent: "#fef3c7", description: "Pacing, companionship, and restorative operator routines.", modules: [
    { number: 24, name: "PacinPatch", route: "/patch", note: "Point Protocol · instant calm", icon: HeartPulse, image: PACINPATCH_LOGO },
    { number: 25, name: "PacinPets", route: "/pets", note: "Digital companionship", icon: HeartPulse, image: PACINPETS_LOGO },
    { number: 26, name: "PacinRally", route: "/mymy", note: "Cognitive pacing drill", icon: Activity, image: MYMY123_HUB_ART },
    { number: 27, name: "PacinYard", route: "/caribbean", note: "Dominoes, Ludi, Cee-lo, and Find the Lady", icon: TreePalm, image: PACINYARD_LOGO },
    { number: 28, name: "PacinFlow", route: "/flow", note: "Breath, task, and yoga flow protocols", icon: HeartPulse, image: PACINFLOW_LOGO },
    { number: 29, name: "PacinPulse", route: "/pulse", note: "Cognitive resonance pause", icon: HeartPulse, image: PACINPULSE_LOGO },
    { number: 30, name: "PacinMemo", route: "/memo", note: "Private notebook vault on device", icon: Brain, image: PACINMEMO_LOGO },
    { number: 31, name: "PacinTrack", route: "/track", note: "Local time, mileage, and operator reports", icon: CalendarDays, image: PACINTRACK_LOGO },
    { number: 34, name: "PacinLog", route: "/log", note: "Offline operator journal and sticky board", icon: BookOpen, image: PACINLOG_LOGO },
    { number: 39, name: "PacinBreathe", route: "/breathe", note: "Guided breath synchronization", icon: HeartPulse, image: PACINBREATHE_LOGO },
    { number: 52, name: "PacinGarden", route: "/garden", note: "Front-yard design and raised-bed grow loop", icon: TreePalm, image: PACINGARDEN_LOGO },
  ] },
];

const pacinArkTop: ModuleItem = { number: 41, name: "PacinARK", route: "/ark", note: "Market Hustle · Driving Car · 7 Boroughs", icon: ShieldCheck, image: PACINARK_LOGO };
const allModules = [pacinArkTop, ...sectors.flatMap((sector) => sector.modules)];

export default function PacinGameHub() {
  const [, navigate] = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem("pacingame:sound") !== "false");
  const [profile, setProfile] = useState<UserProfile>(() => readUserProfile());
  const [loadout, setLoadout] = useState<string[]>(() => readLoadout());
  const [shareMessage, setShareMessage] = useState("");
  const [booting, setBooting] = useState<ModuleItem | null>(null);
  const [collapsedSectors, setCollapsedSectors] = useState<Record<SectorId, boolean>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pacingame:collapsed-sectors") || "null");
      return saved && typeof saved === "object" ? saved as Record<SectorId, boolean> : { arcade: false, boardroom: false, brain: false, cards: false, life: false };
    } catch {
      return { arcade: false, boardroom: false, brain: false, cards: false, life: false };
    }
  });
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

  const toggleSector = (sectorId: SectorId) => {
    setCollapsedSectors((current) => {
      const next = { ...current, [sectorId]: !current[sectorId] };
      localStorage.setItem("pacingame:collapsed-sectors", JSON.stringify(next));
      return next;
    });
    tap();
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

      {profileOpen && <div className="hub-profile-overlay" role="dialog" aria-modal="true" aria-label="Player profile"><div className="hub-profile-card"><button type="button" className="hub-profile-close" onClick={() => setProfileOpen(false)} aria-label="Close player profile">×</button><UserProfileEditor compact onSaved={(nextProfile) => { setProfile(nextProfile); setLoadout(readLoadout()); setProfileOpen(false); tap("success"); }} /></div></div>}
      {leaderboardOpen && <LeaderboardModal onClose={() => setLeaderboardOpen(false)} />}
      {rulesOpen && <RulesManualModal onClose={() => setRulesOpen(false)} />}
      {installModalOpen && <OfflineInstallModal onClose={() => setInstallModalOpen(false)} />}

      <section className="operator-hub-top-hero" aria-label="PacinARK top sector">
        <button id="pacinArk-hero" type="button" className="operator-ark-hero" onClick={() => launchModule(pacinArkTop)} aria-label="Open PacinARK Market Hustle">
          <span className="operator-ark-hero-icon"><img src={PACINGAME_HUB_ART} alt="PacinGame original orange ghost" /></span>
          <span className="operator-ark-hero-copy"><b>PACINARK</b><small>Market Hustle · Driving Car · 7 Boroughs</small><em>Buy low in Scarborough → Sell high in Mississauga</em></span>
          <span className="operator-ark-hero-arrow" aria-hidden="true">›</span>
          <span className="operator-ark-live">LIVE</span>
          <span className="operator-ark-road" aria-hidden="true" />
        </button>
      </section>
      <section className="operator-hub-intro"><div className="operator-kicker"><Sparkles size={14} /> Main page map · ecosystem overview</div><h1>PacinGuy <span>UNIVERSE</span></h1><p>Select a sector to explore the PacinGame module system.</p>{shareMessage && <div className="operator-share-feedback" role="status">{shareMessage}</div>}</section>
      {loadout.length > 0 && <section className="operator-loadout" aria-label="Favorite module shortcuts"><div className="operator-loadout-heading"><strong>⚡ LOADOUT</strong><small>Favorite shortcuts · {loadout.length}/5</small><button type="button" onClick={() => { setProfileOpen(true); tap(); }}>EDIT</button></div><div className="operator-loadout-grid">{loadout.map((id) => { const module = LOADOUT_MODULES.find((item) => item.id === id); const target = module ? allModules.find((candidate) => candidate.route === module.route) : null; if (!module || !target) return null; return <button type="button" key={module.id} onClick={() => launchModule(target)} style={{ borderColor: module.color }}><span>{module.icon}</span><span><b>{module.name}</b><small>{module.description}</small></span><ArrowUpRight size={14} /></button>; })}</div></section>}

      <section className="operator-sector-grid" aria-label="PacinGame module sectors">
        {sectors.map((sector) => {
          const SectorIcon = sector.icon;
          const isCollapsed = Boolean(collapsedSectors[sector.id]);
          return <article key={sector.id} className={`operator-sector operator-sector-${sector.id} ${isCollapsed ? "is-collapsed" : ""}`} style={{ "--sector-accent": sector.accent } as React.CSSProperties}>
            <button type="button" className="operator-sector-heading" onClick={() => toggleSector(sector.id)} aria-expanded={!isCollapsed} aria-controls={`sector-list-${sector.id}`}>
              <span className="operator-sector-icon"><SectorIcon size={22} /></span><span className="operator-sector-heading-copy"><h2>{sector.title}</h2><p>{sector.description}</p></span><span className="operator-sector-toggle" aria-hidden="true">{isCollapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}</span>
            </button>
            {!isCollapsed && <div id={`sector-list-${sector.id}`} className="operator-module-list">{sector.modules.map((module) => { const ModuleIcon = module.icon; return <button key={module.route} type="button" className="operator-module-btn" onClick={() => launchModule(module)} aria-label={`Module ${module.number} of ${allModules.length}: ${module.name}`}><span className="operator-module-icon"><img src={module.image} alt="" aria-hidden="true" /><ModuleIcon className="operator-module-icon-fallback" size={15} aria-hidden="true" /></span><span className="operator-module-copy"><b>{module.name}</b><small>{module.note}</small></span><span className="operator-module-status" aria-hidden="true"><Check size={12} /></span></button>; })}</div>}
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
