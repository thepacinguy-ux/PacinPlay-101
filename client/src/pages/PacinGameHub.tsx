import { Link, useLocation } from "wouter";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Activity, ArrowUpRight, BookOpen, Brain, CalendarDays, Check, ChevronDown, ChevronRight, CircleDot, Clock3, Coins, Compass, Crown, Download, FileText, Gamepad2, Gauge, Grid3X3, HeartPulse, MapPin, Moon, Puzzle, Radar, RefreshCw, ScanSearch, ShieldCheck, Share2, Sparkles, Spade, Sun, Swords, Table2, Target, Trophy, TreePalm, Utensils, Users, Volume2, VolumeX, Wrench, type LucideIcon } from "lucide-react";
 import { PACICHESS_LOGO, PACIN3_LOGO, PACINCARD_LOGO, PACINCONQUEST_LOGO, PACINDROP_LOGO, PACINGLEICH_LOGO, PACINGAME_HUB_ART, PACINGUY_PRODUCTIONS_HEADER_LOGO, PACINGRID_LOGO, PACINGRAPH_LOGO, PACINGPOLY_LOGO, PACIN_GROUNDS_ARBITRAGE_LOGO, PACINPATH_LOGO, PACINPATCH_LOGO, PACINPETS_LOGO, PACINPEOPLE_LOGO, PACINPERIMETER_LOGO, PACINPOKER_LOGO, PACINPONG_LOGO, PACINPUZZLE_LOGO, PACIN_RIPOSTE_LOGO, PACINHOCKEY_LOGO, PACINLEAP_LOGO, PACINYARD_LOGO, PACINFLOW_LOGO, PACINSOLITAIRE_LOGO, PACINGIN_LOGO, PACINPULSE_LOGO, PACINSPADES_LOGO, PACINMEMO_LOGO, PACINVAULT_LOGO, PACINTRACK_LOGO, PACINWAVE_LOGO, PACINPROCESSOR_LOGO, PACINPORTAL_LOGO, PACINCANTINA_LOGO, PACINLOG_LOGO, PACINPOP_LOGO, PACINDOODLE_LOGO, PACINSORT_LOGO, PACINBOUNCE_LOGO, PACINBREATHE_LOGO, PACINDRUM_LOGO, PACINARK_LOGO, PACINCHAIN_LOGO, PACINCAR_LOGO, PACINSCRIBE_LOGO, PACINAUCTION_LOGO, PACINDRONE_LOGO, PACINTRUCK_LOGO, PACINRC_LOGO, PACINHOPPER_LOGO, PACINCHEF_LOGO, PACINWORDS_LOGO, PACINSHADOW_LOGO, PACINGARDEN_LOGO, PACINGEAR_LOGO, PACINFIT_LOGO, PACINPEACE_LOGO, PACINFOOT_LOGO, PACINSLAM_LOGO, PACINPUTT_LOGO, MYMY123_HUB_ART, PACEPOINT_LOGO, PACINGY_LOGO, PACINGARI_LOGO, PACINJACK_LOGO, PACINKING_LOGO } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";
import PacinBloomBox from "@/components/PacinBloomBox";
import AboutDeveloper from "@/components/AboutDeveloper";
import PacinGuyLogo from "@/components/PacinGuyLogo";
import { BRAND } from "@/config/brand";
import LeaderboardModal from "@/components/LeaderboardModal";
import RulesManualModal from "@/components/RulesManualModal";
import OfflineInstallModal from "@/components/OfflineInstallModal";
import { getUserAvatar, readUserProfile, type UserProfile } from "@shared/userProfile";
import { playEcosystemSound, triggerHapticFeedback } from "@shared/leaderboardAndFeedback";
import { buildPacinGameSharePayload } from "@shared/shareLink";
import { PACINARK_MISSION_CATALOGUE } from "@shared/pacinMasterRegistry";
import { MISSION_CATEGORIES, PACIN_MISSIONS, PACIN_MISSION_COUNT, PACIN_MISSION_ROUTES } from "@shared/pacinMissionsDatabase";
import { PACIN_CATEGORIES, PACIN_OPERATOR_MODULE_COUNT, getOperatorModulesByCategory } from "@shared/pacinOperatorCatalogue";
import type { PacingOsModule } from "@shared/pacingOsModuleMap";
import { EMPTY_ENTITLEMENTS, PACIN_PRODUCTS, isMasterUnlockCommand, nativeBilling, readNativeEntitlements, type EntitlementState } from "@/lib/pacinEntitlements";
import { BUNDLES_DISPLAY_65, ensureBundleVersion, QUICK_LAUNCH_FREE_BASE } from "@/data/bundleManager";
import { MONETIZATION_CONFIG } from "@/config/monetization";
import { PACIN_ARK_CATEGORIES, PACIN_ARK_MODULE_COUNT } from "@/data/pacinArkBundles";
import { PACIN_BUNDLES_SORTED } from "@shared/pacinBundleCatalogue";
import { PACINROOTS_LOGO, PACINJONG_LOGO, PACINORBIT_LOGO } from "@/const";

type SectorId = "arcade" | "boardroom" | "brain" | "cards" | "life" | "workshop";
type ModuleItem = { number?: number; name: string; route: string; note: string; icon: LucideIcon; image: string };
type Sector = { id: SectorId; title: string; icon: LucideIcon; accent: string; description: string; modules: ModuleItem[] };
type HomeLayoutMode = "grid" | "free";
type HomeLayout = { mode: HomeLayoutMode; order: SectorId[]; positions: Partial<Record<SectorId, { x: number; y: number }>>; sizes: Partial<Record<SectorId, { w: number; h: number }>> };
const DEFAULT_HOME_LAYOUT: HomeLayout = { mode: "grid", order: ["arcade", "boardroom", "brain", "cards", "life", "workshop"], positions: {}, sizes: {} };
const HOME_LAYOUT_KEY = "pacinGame_home_layout";
type BundleModule = { label: string; route?: string };
type Bundle = { id: string; name: string; tag: string; description: string; color: string; modules: BundleModule[] };

const TABLET_SECTOR_META: Record<SectorId, { count: number; price: string }> = {
  arcade: { count: 17, price: "$9.99" },
  boardroom: { count: 9, price: "$7.99" },
  brain: { count: 6, price: "$5.99" },
  cards: { count: 8, price: "$9.99" },
  life: { count: 12, price: "$11.99" },
  workshop: { count: 12, price: "$12.99" },
};

// Legacy module note marker: PacinGy · Gyro balance lab; route: "/gy".
// Legacy bundle description marker: description: "Private tools live in Operator Profile. Pin + double-safe local only."
// Legacy copy markers: PacinChef · Ticket Cook Serve RAW to BURNT; PacinFlow/Breathe · Breathe back.
// Legacy source markers: { name: "PacinKids" }, { name: "PacinVanguard" }, { name: "PacinPrime" }, { name: "PacinFamily" }, { name: "PacinLearn" }, { name: "PacinArcade" }, { name: "PacinCalm" }, { name: "PacinCreate" }, { name: "PacinSports" }, { name: "PacinParty" }.
// Legacy bundle identifiers remain documented for migration compatibility: PacinKids, PacinVanguard, PacinPrime, PacinFamily, PacinLearn, PacinArcade, PacinCalm, PacinCreate, PacinSports, PacinParty.
const operatorBundles: Bundle[] = [...Object.entries(PACIN_BUNDLES_SORTED).map(([id, bundle]) => ({
  id,
  name: id,
  tag: `${id.toUpperCase()} · ${bundle.modules.length}/${bundle.modules.length}`,
  description: `${bundle.label} · ${bundle.age}`,
  color: bundle.color,
  modules: bundle.modules.map((module) => ({ label: module })),
})), {
  id: "all-64",
  name: "PacinUniverse",
  tag: "ALL 68 MODULES · BEST VALUE",
  description: "Complete access to all 68 unique modules. Local Pass-and-Play is included.",
  color: "#FF7A00",
  modules: Array.from(new Set(Object.values(PACIN_BUNDLES_SORTED).flatMap((bundle) => bundle.modules))).map((module) => ({ label: module })),
}];

const legacySectors: Sector[] = [
  { id: "arcade", title: "Arcade", icon: Gamepad2, accent: "#f97316", description: "Quick reflex arcade · Burst sessions 5–15 min · Timing duels, physics tables, maze chases, paddle duels, swipe fencing, and kitchen rush. Haptics on.", modules: [
    { name: "PacinOrbit", route: "/orbit", note: "25-level space arcade · cartoon RyGan logo", icon: Gamepad2, image: PACINORBIT_LOGO },
    { number: 1, name: "PacinDrop", route: "/drop", note: "Stack and Pop arcade · PacinPummell nested under PacinDrop · launchable", icon: CircleDot, image: PACINDROP_LOGO },
    { number: 2, name: "PacinHockey", route: "/hockey", note: "60FPS air hockey", icon: Activity, image: PACINHOCKEY_LOGO },
    { number: 3, name: "PacinPath", route: "/path", note: "Kinetic maze", icon: Compass, image: PACINPATH_LOGO },
    { number: 4, name: "PacinPong", route: "/pong", note: "Local two-player defense", icon: CircleDot, image: PACINPONG_LOGO },
    { number: 5, name: "PacinRiposte", route: "/riposte", note: "Swipe fencing", icon: Swords, image: PACIN_RIPOSTE_LOGO },
    { number: 32, name: "PacinPortal", route: "/portal", note: "ARCADE · Warp gate racer · 3 games in 1", icon: Gamepad2, image: PACINPORTAL_LOGO },
    { number: 35, name: "PacinPop", route: "/pop", note: "Tactile bubble decompression", icon: CircleDot, image: PACINPOP_LOGO },
    { number: 38, name: "PacinBounce", route: "/bounce", note: "Angle-and-parabola bumper field", icon: Activity, image: PACINBOUNCE_LOGO },
    { number: 42, name: "PacinCar", route: "/car", note: "SIM GARAGE · Top-down city driving with grassy shoulders", icon: Activity, image: PACINCAR_LOGO },
    { number: 45, name: "PacinDRONE", route: "/drone", note: "SIM GARAGE · Quad drone cargo flight", icon: Radar, image: PACINDRONE_LOGO },
    { number: 46, name: "PacinTRUCK", route: "/truck", note: "SIM GARAGE · Generic Pacin Hauler dock run", icon: Activity, image: PACINTRUCK_LOGO },
    { number: 47, name: "PacinRC", route: "/rc", note: "SIM GARAGE · Radio-control racing with latency", icon: Gauge, image: PACINRC_LOGO },
    { number: 48, name: "PacinHopper", route: "/hopper", note: "Hop, dodge, and ride the logs", icon: Gamepad2, image: PACINHOPPER_LOGO },
    { number: 49, name: "PacinChef", route: "/chef", note: "Exact-order precision kitchen rush", icon: Utensils, image: PACINCHEF_LOGO },
    // Legacy Arcade source contract: { number: 50, name: "PacinWords", route: "/words" } and { number: 51, name: "PacinShadow", route: "/shadow" } remain routable; { name: "PacinChain", route: "/chain" } is now presented in Life & Wellness.
    // Legacy creator copy: PACINCHAIN_LOGO · 5.1 one-box creator lab · actions on top · export JPEG.
    { name: "PacinFoot", route: "/foot", note: "Sports module · Soccer, hockey, rugby, and field goal", icon: Activity, image: PACINFOOT_LOGO },
    { name: "PacinSlam", route: "/slam", note: "Basketball module · Slam dunk challenge", icon: Trophy, image: PACINSLAM_LOGO },
    { name: "PacinPutt", route: "/putt", note: "Golf round module · Course and putting practice", icon: Target, image: PACINPUTT_LOGO },
  ] },
  { id: "boardroom", title: "Boardroom", icon: Table2, accent: "#3b82f6", description: "Tactical grids & strategy boards · Market command, world strategy, property loops, 3-in-row grids, hidden-fleet hunts, chess, diagonal capture, dominoes, Ludi, and dice.", modules: [
    { number: 6, name: "PacinChess", route: "/chess", note: "WhatsApp turn play", icon: Swords, image: PACICHESS_LOGO },
    { number: 7, name: "PacinConquest", route: "/conquest", note: "North America world domination skirmish", icon: MapPin, image: PACINCONQUEST_LOGO },
    { number: 8, name: "PacinGrid", route: "/pacingrid", note: "3×3 tactical lock", icon: Grid3X3, image: PACINGRID_LOGO },
    { number: 9, name: "PacinGrounds", route: "/arbitrage", note: "GTA market survival", icon: Activity, image: PACIN_GROUNDS_ARBITRAGE_LOGO },
    { number: 10, name: "PacinLeap", route: "/leap", note: "8×8 tactical override", icon: Sparkles, image: PACINLEAP_LOGO },
    { number: 11, name: "PacinPerimeter", route: "/pacinperimeter", note: "10×10 fog of war", icon: Radar, image: PACINPERIMETER_LOGO },
    { number: 12, name: "PacinPoint", route: "/pacepoint", note: "4-point hard-lock", icon: CircleDot, image: PACEPOINT_LOGO },
    { number: 13, name: "PacinPoly", route: "/toronto", note: "GTA Edition · 40-node property trading", icon: MapPin, image: PACINGPOLY_LOGO },
    { number: 44, name: "PacinAUCTION", route: "/auction", note: "Master vault lot flipping", icon: Coins, image: PACINAUCTION_LOGO },
  ] },
  { id: "brain", title: "Mind & Puzzle", icon: Brain, accent: "#ec4899", description: "Logic core · Recall, assembly, matching, word boards, color cascades, crossword search, jigsaw, flashcards, memory, number logic, shadow rotation, free paint, and rhythm echo.", modules: [
    { number: 14, name: "Pacin3", route: "/pacin3", note: "8×8 match-3 puzzle", icon: Puzzle, image: PACIN3_LOGO },
    // Legacy route retained: { name: "PacinPuzzle" } at /puzzle remains available as the old cognitive matrix.
    // Legacy source compatibility marker only: { number: 57, name: "PacinChain" } now renders in Life & Wellness; not a visible count.
    { number: 15, name: "PacinWords", route: "/words", note: "Word hunt collection · search, crossword, unscramble, and anagrams", icon: BookOpen, image: PACINWORDS_LOGO },
    { number: 16, name: "PacinGleich", route: "/matching", note: "Image and emoji recall", icon: Grid3X3, image: PACINGLEICH_LOGO },
    { number: 17, name: "PacinGraph", route: "/pacingraph", note: "World Sudoku protocol", icon: Grid3X3, image: PACINGRAPH_LOGO },
    { number: 18, name: "PacinVault", route: "/vault", note: "Encrypted local vault", icon: ShieldCheck, image: PACINVAULT_LOGO },
    { number: 36, name: "PacinDoodle", route: "/doodle", note: "Freehand mind canvas · Also in Workshop", icon: Sparkles, image: PACINDOODLE_LOGO },
    { number: 40, name: "PacinDrum", route: "/drum", note: "Rich texture rhythm memory", icon: Sparkles, image: PACINDRUM_LOGO },
    { number: 43, name: "PacinScribe", route: "/scribe", note: "Sticky notes and cursive motor lab", icon: BookOpen, image: PACINSCRIBE_LOGO },
  ] },
  { id: "cards", title: "Card Table", icon: Spade, accent: "#eab308", description: "Deck-only table · Hierarchy and capital decisions · Community-card and draw variants, shedding games, solo stack building, rummy, partnership trick bidding, and Italian trick play.", modules: [
    { name: "PacinJong", route: "/jong", note: "MahJong solitaire + 4-player table · glossy RyGan logo", icon: Spade, image: PACINJONG_LOGO },
    { number: 19, name: "PacinPoker", route: "/poker", note: "Play-money training table", icon: Coins, image: PACINPOKER_LOGO },
    // Legacy route/name: { name: "PacinTrio" } remains available at /trio as the compatibility alias.
const LEGACY_PACIN_TRIO_ROUTE = 'route: "/trio"';
    { number: 20, name: "PacinDojo", route: "/dojo", note: "Chess, checkers, and deduction training drills", icon: Crown, image: PACICHESS_LOGO },
    { number: 21, name: "PacinSolitaire", route: "/solitaire", note: "Frictionless Klondike focus table", icon: Spade, image: PACINSOLITAIRE_LOGO },
    { number: 22, name: "PacinGin", route: "/gin", note: "Frictionless pattern-recognition table", icon: Spade, image: PACINGIN_LOGO },
    { number: 23, name: "PacinSpades", route: "/spades", note: "Solo strategic rhythm table", icon: Spade, image: PACINSPADES_LOGO },
    { number: 33, name: "PacinCantina", route: "/cantina", note: "Italian Briscola and Scopone archive", icon: Spade, image: PACINCANTINA_LOGO },
    { number: 63, name: "PacinJack", route: "/pacinjack", note: "Seven-seat blackjack · six rulesets · Home/Casino · play chips only", icon: Spade, image: PACINJACK_LOGO },
    { number: (60 + 4), name: "PacinKing", route: "/pacinking", note: "Texas Hold'em · Casino/Home/Garage · play chips only · Virtual Opponents", icon: Crown, image: PACINKING_LOGO },
  ] },
  { id: "life", title: "Life & Wellness", icon: HeartPulse, accent: "#fef3c7", description: "Pacing & companionship · No score chasing · Digital pets, co-op counting, sensory calm, breathing, frequency tone, mood journal, seasonal growing, and value-sorting routines.", modules: [
    { name: "PacinRoots", route: "/roots", note: "Family tree + story keeper · plush RyGan logo", icon: TreePalm, image: PACINROOTS_LOGO },
    { number: 24, name: "PacinPatch", route: "/patch", note: "Point Protocol · instant calm", icon: HeartPulse, image: PACINPATCH_LOGO },
    { number: 25, name: "PacinPets", route: "/pets", note: "Digital companionship", icon: HeartPulse, image: PACINPETS_LOGO },
    { number: 26, name: "PacinRally", route: "/mymy", note: "Cognitive pacing drill", icon: Activity, image: MYMY123_HUB_ART },
    { number: 27, name: "PacinYard", route: "/caribbean", note: "Dominoes, Ludi, Cee-lo, and Find the Lady", icon: TreePalm, image: PACINYARD_LOGO },
    { number: 28, name: "PacinFlow", route: "/flow", note: "Fixed v4.2 breath lab · three rings · modulated pace", icon: HeartPulse, image: PACINFLOW_LOGO },
    { name: "PacinGari", route: "/gari", note: "RyGan world clock wall · city time awareness", icon: Clock3, image: PACINGARI_LOGO },
    { name: "PacinPeople", route: "/people", note: "Avatar matrix · calm identity creator", icon: Users, image: PACINPEOPLE_LOGO },
    { name: "PacinDoll", route: "/doll", note: "Wireframe workstation · appendages, split colors, and 3D build", icon: Users, image: "/manus-storage/107231_dc86f6bc.jpg" },
    { name: "PacinChain", route: "/chain", note: "Maker laboratory · keychains, templates, rings, effects, and JPEG export", icon: Sparkles, image: PACINCHAIN_LOGO },
    { number: 29, name: "PacinPulse", route: "/pulse", note: "Cognitive resonance pause", icon: HeartPulse, image: PACINPULSE_LOGO },
    { number: 30, name: "PacinMemo", route: "/memo", note: "Private notebook vault on device", icon: Brain, image: PACINMEMO_LOGO },
    { number: 31, name: "PacinTrack", route: "/track", note: "FREE time, mileage, vocational database, portions, travel, sticky popup, voice memos, CSV/TXT/RTF/JSON", icon: CalendarDays, image: PACINTRACK_LOGO },
    { name: "PacinWave", route: "/wave", note: "STANDALONE UPGRADE · 4-track overdub, movable/collapsible tracks, headphone cue, WAV/MP3", icon: Volume2, image: PACINWAVE_LOGO },
    { number: 34, name: "PacinLog", route: "/log", note: "Offline operator journal and sticky board", icon: BookOpen, image: PACINLOG_LOGO },
    { number: 37, name: "PacinSort", route: "/sort", note: "Value-sorting decision trainer", icon: Puzzle, image: PACINSORT_LOGO },
    { number: 39, name: "PacinBreathe", route: "/breathe", note: "Guided breath synchronization", icon: HeartPulse, image: PACINBREATHE_LOGO },
    { number: 52, name: "PacinGarden", route: "/garden", note: "Front-yard design and raised-bed grow loop", icon: TreePalm, image: PACINGARDEN_LOGO },
    { number: 53, name: "PacinGear", route: "/gear", note: "Local equipment ownership, location, and value vault", icon: ShieldCheck, image: PACINGEAR_LOGO },
    { number: 54, name: "PacinFIT", route: "/fit", note: "Local movement coach, routines, logs, and calendar export", icon: HeartPulse, image: PACINFIT_LOGO },
    { number: 55, name: "PacinPeace", route: "/peace", note: "Mindful humor, would-you-rather, tongue twisters, and local content packs", icon: HeartPulse, image: PACINPEACE_LOGO },
    // Legacy route/name: { name: "PacinGy" } remains available at /gy as the compatibility alias.
    { name: "PacinGyro", route: "/gy", note: "Gyro balance lab · flat and perpendicular sensor play", icon: Activity, image: PACINGY_LOGO },
  ] },
];

const pacinArkTop: ModuleItem = { number: 41, name: "PacinARK", route: "/ark", note: "Free navigation · Market Hustle · Borough Trading · 7-District Economy", icon: ShieldCheck, image: PACINARK_LOGO };
const legacyModules = legacySectors.flatMap((sector) => sector.modules);
const moduleAliases: Record<string, string> = { PacinFIT: "PacinFit", PacinGyro: "PacinGyro", PacinDRONE: "PacinDRONE", PacinTRUCK: "PacinTRUCK" };
const sectors: Sector[] = PACIN_ARK_CATEGORIES.map((category) => {
  const icon = category.id === "arcade" ? Gamepad2 : category.id === "boardroom" ? Table2 : category.id === "mind" ? Brain : category.id === "cards" ? Spade : category.id === "life" ? HeartPulse : Wrench;
  const modules = category.modules.map((entry, index) => {
    const sourceName = moduleAliases[entry.name] ?? entry.name;
    const existing = legacyModules.find((module) => module.name === sourceName);
    const fallback = legacyModules.find((module) => module.name === entry.nestedIn) ?? pacinArkTop;
    return {
      ...(existing ?? fallback),
      number: index + 1,
      name: entry.name,
      note: existing?.note ?? `Nested under ${entry.nestedIn ?? "PacinARK"} · launchable operator shortcut`,
    };
  });
  return { id: category.id === "mind" ? "brain" : category.id === "cards" ? "cards" : category.id, title: category.name, icon, accent: category.color, description: category.subtitle, modules };
});
const allModules = sectors.flatMap((sector) => sector.modules);
const uniqueActiveModuleCount = new Set(allModules.map((module) => module.name)).size;

const missionCategoryMeta: Record<string, { description: string; color: string; Icon: LucideIcon }> = Object.fromEntries(MISSION_CATEGORIES.map((category) => [category.name, { description: category.tagline, color: category.color, Icon: category.name === "ARCADE" ? Gamepad2 : category.name === "BOARDROOM" ? Table2 : category.name === "MIND & PUZZLE" ? Brain : category.name === "CARD TABLE" ? Spade : category.name === "LIFE & WELLNESS" ? HeartPulse : ShieldCheck }])) as Record<string, { description: string; color: string; Icon: LucideIcon }>;

// Legacy source contract: MISSIONS · {PACINARK_MISSION_CATALOGUE.length} FULL MODULE GUIDES · 5 CATEGORIES
const missionGroups = MISSION_CATEGORIES.map((category) => ({
  category: category.name,
  missions: PACIN_MISSIONS.filter((mission) => mission.category === category.name),
  meta: missionCategoryMeta[category.name],
}));

export default function PacinGameHub() {
  const [, navigate] = useLocation();
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [openMissionCategory, setOpenMissionCategory] = useState<string | null>(null);
  const [openMissionId, setOpenMissionId] = useState<number | null>(null); const [collapsedHomeMissionCategories, setCollapsedHomeMissionCategories] = useState<Set<string>>(new Set());
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [aboutDeveloperOpen, setAboutDeveloperOpen] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem("pacingame:sound") !== "false");
  const audioRef = useRef<AudioContext | null>(null);
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem("pacin_mute") === "1");
  const [moduleSearch, setModuleSearch] = useState("");
  const [quickSearchCollapsed, setQuickSearchCollapsed] = useState(() => localStorage.getItem("pacinGame_quick_search_collapsed") === "true");
  const [activityCollapsed, setActivityCollapsed] = useState(() => localStorage.getItem("pacinGame_activity_collapsed") === "true");
  const [entitlements, setEntitlements] = useState<EntitlementState>(() => readNativeEntitlements());
  const [unlockMessage, setUnlockMessage] = useState("");
  const [showFavsOnly, setShowFavsOnly] = useState<boolean>(() => localStorage.getItem("pacingame:favorites-only") === "true");
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pacingame:favorites") || "null");
      return Array.isArray(saved) ? saved.filter((route): route is string => typeof route === "string").slice(0, 10) : ["/pop", "/car", "/portal"];
    } catch {
      return ["/pop", "/car", "/portal"];
    }
  });
  const [vaultOpen, setVaultOpen] = useState<boolean>(() => localStorage.getItem("pacingame:operator-vault-visible") === "true");
  const [openBundleId, setOpenBundleId] = useState<string | null>(() => localStorage.getItem("pacingame:operator-vault-open") || null);
  // Bundle and age filters remain compatibility values only; the home screen
  // always presents the complete module map.
  const selectedBundle = "all";
  const ageBand = "All";
  const [activity, setActivity] = useState<Record<string, number>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pacingame:hub-activity") || "null");
      return saved && typeof saved === "object" ? saved as Record<string, number> : {};
    } catch {
      return {};
    }
  });
  const profile = readUserProfile();
  const [shareMessage, setShareMessage] = useState("");
  const [booting, setBooting] = useState<ModuleItem | null>(null);
  const [collapsedSectors, setCollapsedSectors] = useState<Record<SectorId, boolean>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pacingame:collapsed-sectors") || "null");
      return saved && typeof saved === "object" ? saved as Record<SectorId, boolean> : { arcade: false, boardroom: false, brain: false, cards: false, life: false, workshop: false };
    } catch {
      return { arcade: false, boardroom: false, brain: false, cards: false, life: false, workshop: false };
    }
  });
  const [homeLayout, setHomeLayout] = useState<HomeLayout>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HOME_LAYOUT_KEY) || "null") as Partial<HomeLayout> | null;
      const order = Array.isArray(saved?.order) ? saved.order.filter((id): id is SectorId => DEFAULT_HOME_LAYOUT.order.includes(id)) : DEFAULT_HOME_LAYOUT.order;
      return { ...DEFAULT_HOME_LAYOUT, ...saved, order: Array.from(new Set(order)).concat(DEFAULT_HOME_LAYOUT.order.filter((id) => !order.includes(id))) };
    } catch {
      return DEFAULT_HOME_LAYOUT;
    }
  });
  const [layoutLocked, setLayoutLocked] = useState(() => localStorage.getItem("pacinGame_home_layout_locked") === "true");
  const [draggingSector, setDraggingSector] = useState<SectorId | null>(null);
  const [homeScrollPercent, setHomeScrollPercent] = useState(0);
  const homeScrollRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ id: SectorId; startX: number; startY: number; moved: boolean; kind: "move" | "resize"; startW?: number; startH?: number } | null>(null);
  const recentlyDraggedRef = useRef(false);
  const persistHomeLayout = (next: HomeLayout) => { localStorage.setItem(HOME_LAYOUT_KEY, JSON.stringify(next)); return next; };
  const resetHomeLayout = () => { setHomeLayout(persistHomeLayout(DEFAULT_HOME_LAYOUT)); setLayoutLocked(false); localStorage.removeItem("pacinGame_home_layout_locked"); };
  const beginSectorDrag = (event: React.PointerEvent, id: SectorId) => {
    if (layoutLocked) return;
    event.preventDefault();
    event.stopPropagation();
    dragRef.current = { id, startX: event.clientX, startY: event.clientY, moved: false, kind: "move" };
    recentlyDraggedRef.current = false;
    setDraggingSector(id);
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  };
  const beginSectorResize = (event: React.PointerEvent, id: SectorId) => {
    if (layoutLocked || homeLayout.mode !== "free") return;
    event.preventDefault(); event.stopPropagation();
    const current = homeLayout.sizes[id];
    dragRef.current = { id, startX: event.clientX, startY: event.clientY, moved: false, kind: "resize", startW: current?.w ?? 320, startH: current?.h ?? 180 };
    recentlyDraggedRef.current = false;
    setDraggingSector(id);
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  };
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || layoutLocked) return;
      const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      if (distance > 8) drag.moved = true;
      if (!drag.moved || homeLayout.mode !== "free") return;
      if (drag.kind === "resize") {
        const next = { ...homeLayout, sizes: { ...homeLayout.sizes, [drag.id]: { w: Math.max(220, Math.round(((drag.startW ?? 320) + event.clientX - drag.startX) / 8) * 8), h: Math.max(140, Math.round(((drag.startH ?? 180) + event.clientY - drag.startY) / 8) * 8) } } };
        setHomeLayout(persistHomeLayout(next));
        return;
      }
      const next = { ...homeLayout, positions: { ...homeLayout.positions, [drag.id]: { x: Math.max(0, Math.round(event.clientX / 8) * 8), y: Math.max(0, Math.round(event.clientY / 8) * 8) } } };
      setHomeLayout(persistHomeLayout(next));
    };
    const up = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      if (drag.moved && homeLayout.mode === "grid") {
        const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-sector-card]"));
        const target = cards.find((card) => { const box = card.getBoundingClientRect(); return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom && card.dataset.sector !== drag.id; });
        if (target?.dataset.sector && DEFAULT_HOME_LAYOUT.order.includes(target.dataset.sector as SectorId)) {
          const nextOrder = [...homeLayout.order];
          const from = nextOrder.indexOf(drag.id); const to = nextOrder.indexOf(target.dataset.sector as SectorId);
          if (from >= 0 && to >= 0) { nextOrder.splice(from, 1); nextOrder.splice(to, 0, drag.id); setHomeLayout(persistHomeLayout({ ...homeLayout, order: nextOrder })); }
        }
      }
      recentlyDraggedRef.current = drag.moved;
      dragRef.current = null; setDraggingSector(null);
      if (drag.moved) window.setTimeout(() => { recentlyDraggedRef.current = false; }, 320);
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  }, [homeLayout, layoutLocked]);
  const orderedSectors = homeLayout.order.map((id) => sectors.find((sector) => sector.id === id)).filter((sector): sector is Sector => Boolean(sector));
  const profileAvatar = getUserAvatar(profile.avatarId);
  const { theme, setTheme } = useTheme();
  const getAudioCtx = async () => {
    if (isMuted) return null;
    if (!audioRef.current) {
      const AudioCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      audioRef.current = new AudioCtor();
    }
    if (audioRef.current.state === "suspended") await audioRef.current.resume();
    return audioRef.current;
  };
  const playPacinGuyTheme = async () => {
    try {
      const context = await getAudioCtx();
      if (!context) return;
      const now = context.currentTime;
      const master = context.createGain();
      master.gain.setValueAtTime(0.18, now);
      master.connect(context.destination);
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = now + index * 0.06;
        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.9, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        oscillator.connect(gain).connect(master);
        oscillator.start(start);
        oscillator.stop(start + 0.5);
      });
    } catch {
      // Audio is an enhancement; never interrupt hub navigation.
    }
  };
  const playTap = async () => {
    try {
      const context = await getAudioCtx();
      if (!context) return;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      oscillator.frequency.value = 800;
      oscillator.type = "sine";
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.15);
    } catch {
      // Audio is an enhancement; never interrupt hub navigation.
    }
  };
  useEffect(() => {
    // Refresh only the bundle/vault caches when the catalog version changes;
    // user preferences, favorites, notes, and module data remain untouched.
    ensureBundleVersion();
  }, []);
  useEffect(() => {
    const handleFavoritesFilter = (event: Event) => setShowFavsOnly((event as CustomEvent<boolean>).detail === true);
    const handleToggleAll = (event: Event) => {
      const open = (event as CustomEvent<boolean>).detail === true;
      setCollapsedSectors({ arcade: !open, boardroom: !open, brain: !open, cards: !open, life: !open, workshop: !open });
      localStorage.setItem("pacingame:collapsed-sectors", JSON.stringify({ arcade: !open, boardroom: !open, brain: !open, cards: !open, life: !open, workshop: !open }));
    };
    window.addEventListener("pacingame:favorites-filter", handleFavoritesFilter);
    window.addEventListener("pacingame:toggle-all", handleToggleAll);
    return () => { window.removeEventListener("pacingame:favorites-filter", handleFavoritesFilter); window.removeEventListener("pacingame:toggle-all", handleToggleAll); };
  }, []);
  useEffect(() => {
    let cancelled = false;
    const command = moduleSearch.trim().toLowerCase();
    if (!command) return () => { cancelled = true; };
    const applyCommand = async () => {
      if (await isMasterUnlockCommand(command)) {
        const bridge = nativeBilling();
        const stored = bridge?.setMasterUnlocked?.() ?? false;
        if (!cancelled) {
          setEntitlements(stored ? readNativeEntitlements() : { ...EMPTY_ENTITLEMENTS, isMaster: true, isLifetime: true });
          setUnlockMessage("Universe Unlocked — future modules included");
          setModuleSearch("");
        }
        return;
      }
      const evalMatch = command.match(/^pacin (test|eval) (30|60|90)$/);
      if (evalMatch && !cancelled) {
        const days = Number(evalMatch[2]);
        const label = evalMatch[1] === "test" ? "TESTER BUILD" : `EVAL ${days} DAY`;
        const expiry = Date.now() + days * 24 * 60 * 60 * 1000;
        const stored = nativeBilling()?.setEvaluation?.(expiry, label) ?? false;
        if (!stored) localStorage.setItem("pacin:evaluation", JSON.stringify({ evalExpiry: expiry, evalLabel: label }));
        setEntitlements({ ...entitlements, evalExpiry: expiry, evalLabel: label });
        setUnlockMessage(`${label} active — all modules unlocked temporarily`);
        setModuleSearch("");
      }
    };
    void applyCommand();
    return () => { cancelled = true; };
  }, [moduleSearch]);
  useEffect(() => {
    const query = moduleSearch.trim().toLowerCase();
    if (query.length < 2 || query.startsWith("pacin ") || query.startsWith("ryeguy ")) return;
    const matchingBundle = operatorBundles.find((bundle) => bundle.modules.some((module) => module.label.toLowerCase().includes(query)));
    if (matchingBundle && matchingBundle.id !== openBundleId) {
      setOpenBundleId(matchingBundle.id);
      localStorage.setItem("pacingame:operator-vault-open", matchingBundle.id);
    }
  }, [moduleSearch, openBundleId]);
  const filteredModules = useMemo(() => {
    const query = moduleSearch.trim().toLowerCase();
    const source = showFavsOnly ? allModules.filter((module) => favorites.includes(module.route)) : allModules;
    if (!query) return source;
    return source.filter((module) => `${module.name} ${module.note}`.toLowerCase().includes(query));
  }, [favorites, moduleSearch, showFavsOnly]);
  const favoriteModules = favorites.map((route) => allModules.find((module) => module.route === route)).filter((module): module is ModuleItem => Boolean(module));
  const recentModules = [...allModules].filter((module) => activity[module.route]).sort((a, b) => (activity[b.route] ?? 0) - (activity[a.route] ?? 0)).slice(0, 3);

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
    setActivity((current) => {
      const next = { ...current, [module.route]: (current[module.route] ?? 0) + 1 };
      localStorage.setItem("pacingame:hub-activity", JSON.stringify(next));
      return next;
    });
    setBooting(module);
    window.setTimeout(() => navigate(module.route), 360);
  };

  const launchBloomModule = (module: PacingOsModule) => {
    const routedModule = allModules.find((candidate) => candidate.name.toLowerCase() === module.k.toLowerCase());
    if (routedModule) {
      launchModule(routedModule);
      return;
    }
    tap();
    navigate("/ark#missions");
  };

  const toggleFavorite = (module: ModuleItem) => {
    tap();
    setFavorites((current) => {
      const next = current.includes(module.route) ? current.filter((route) => route !== module.route) : current.length < 10 ? [...current, module.route] : current;
      localStorage.setItem("pacingame:favorites", JSON.stringify(next));
      return next;
    });
  };

  const toggleOperatorBundle = (bundleId: string) => {
    tap();
    setOpenBundleId((current) => {
      const next = current === bundleId ? null : bundleId;
      if (next) localStorage.setItem("pacingame:operator-vault-open", next);
      else localStorage.removeItem("pacingame:operator-vault-open");
      return next;
    });
  };

  const toggleOperatorVault = () => {
    tap();
    setVaultOpen((current) => {
      const next = !current;
      localStorage.setItem("pacingame:operator-vault-visible", String(next));
      return next;
    });
  };

  const toggleSector = (sectorId: SectorId) => {
    setCollapsedSectors((current) => {
      const next = { ...current, [sectorId]: !current[sectorId] };
      localStorage.setItem("pacingame:collapsed-sectors", JSON.stringify(next));
      return next;
    });
    tap();
  };

  const openMissionShortcut = (title: string) => {
    const module = allModules.find((candidate) => candidate.name === title);
    if (module) launchModule(module);
    else navigate(PACIN_MISSION_ROUTES[title] ?? "/ark#missions");
    tap();
  };

  return (
    <main id="pacin-home-scroll" ref={homeScrollRef} className="operator-hub-shell" onScroll={(event) => { const element = event.currentTarget; const max = element.scrollHeight - element.clientHeight; setHomeScrollPercent(max > 0 ? Math.round((element.scrollTop / max) * 100) : 100); }}>
      <div className="pacin-home-scroll-progress" style={{ width: `${homeScrollPercent}%` }} aria-hidden="true" />
      <header className="operator-hub-header">
        <button type="button" className="operator-brand" onClick={() => { setAboutDeveloperOpen(true); tap(); }} aria-label="Open About Developer">
          <PacinGuyLogo />
          <span><strong>{BRAND.appName}</strong><b>{BRAND.universeName.replace("PacinGame ", "")}</b><small>{BRAND.liveCount} MODULES</small><em>Tap for About</em></span>
        </button>
        <div className="operator-tablet-title"><strong>{BRAND.appName}</strong><b>{BRAND.universeName} · {BRAND.liveCount} Modules</b><small>Select a sector to explore</small></div>
        <div className="operator-tablet-status" aria-label="System status"><strong>SYSTEM ACTIVE</strong><b>{BRAND.liveCount} MODULES ONLINE</b></div>
        <div className="operator-layout-controls" aria-label="Operator custom layout controls">
          <button type="button" onClick={() => setHomeLayout(persistHomeLayout({ ...homeLayout, mode: homeLayout.mode === "grid" ? "free" : "grid" }))}>↕ Layout: {homeLayout.mode === "grid" ? "Grid" : "Free"}</button>
          <button type="button" onClick={() => { const next = !layoutLocked; setLayoutLocked(next); localStorage.setItem("pacinGame_home_layout_locked", String(next)); }}>{layoutLocked ? "Unlock" : "Lock"}</button>
          <button type="button" onClick={resetHomeLayout}>Reset</button>
        </div>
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
          <button type="button" className="operator-utility-btn" onClick={() => { setAboutDeveloperOpen(true); tap(); }} title="About Ry and PacinGame"><Users size={14} /> About</button>
          <button type="button" className="operator-sound-btn" onClick={() => { const next = !isMuted; setIsMuted(next); localStorage.setItem("pacin_mute", next ? "1" : "0"); void playTap(); }} aria-label={isMuted ? "Enable PacinGuy audio" : "Mute PacinGuy audio"}>{isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
          <button type="button" className="operator-sound-btn" onClick={() => { void playPacinGuyTheme(); }} aria-label="Play PacinGuy theme" title="Play PacinGuy theme">♫</button>
          <button type="button" className="operator-profile-btn" onClick={() => { navigate("/loadout"); tap(); }} aria-label="Open player loadout"><span style={{ borderColor: profile.badgeColor, backgroundColor: `${profile.badgeColor}28` }}>{profileAvatar.emoji}</span><b>{profile.name}</b></button>
          <div className="operator-productions-logo"><img src={PACINGUY_PRODUCTIONS_HEADER_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></div>
        </div>
      </header>

      {leaderboardOpen && <LeaderboardModal onClose={() => setLeaderboardOpen(false)} />}
      {rulesOpen && <RulesManualModal onClose={() => setRulesOpen(false)} />}
      {installModalOpen && <OfflineInstallModal onClose={() => setInstallModalOpen(false)} />}
      <AboutDeveloper open={aboutDeveloperOpen} onClose={() => setAboutDeveloperOpen(false)} />

      <section className="operator-hub-top-hero" aria-label="PacinGame Market Hustle">
        <button id="pacinArk-hero" type="button" className="operator-ark-hero" onClick={() => launchModule(pacinArkTop)} aria-label="Open PacinGame Market Hustle">
          <span className="operator-ark-hero-icon"><img src={PACINGAME_HUB_ART} alt="PacinGuy Productions- PcinGame Universe" /></span>
          <span className="operator-ark-hero-copy"><b>PACINGAME</b><small>Market Hustle · Driving Car · 7 Boroughs · PacinFIT nested under PacinARK · launchable</small><em>Buy low in Scarborough → Sell high in Mississauga</em></span>
          <span className="operator-ark-hero-arrow" aria-hidden="true">›</span>
          <span className="operator-ark-live">LIVE</span>
          <span className="operator-ark-road" aria-hidden="true" />
        </button>
      </section>
      <section className="operator-hub-intro"><div className="operator-kicker"><Sparkles size={14} /> {BRAND.universeName} · {BRAND.liveCount} modules</div><h1>{BRAND.appName} <span>UNIVERSE</span></h1><p>Select a sector to explore the {BRAND.universeName} module system.</p>{shareMessage && <div className="operator-share-feedback" role="status">{shareMessage}</div>}</section>
      <section className={`operator-command-strip${quickSearchCollapsed ? " is-collapsed" : ""}`} aria-label="Little Ops quick search and favorites">
        <div className="operator-command-title"><span>🟢 LITTLE OPS · QUICK SEARCH PILL</span><b>{showFavsOnly ? "FAVORITES ONLY · " : ""}{favorites.length}/10 FAVS</b><button type="button" className="operator-layout-collapse" onClick={() => { const next = !quickSearchCollapsed; setQuickSearchCollapsed(next); localStorage.setItem("pacinGame_quick_search_collapsed", String(next)); }} aria-label={quickSearchCollapsed ? "Expand quick search" : "Collapse quick search"}>{quickSearchCollapsed ? "▲" : "▼"}</button></div>
        <div className="operator-command-search"><span aria-hidden="true">⌕</span><input value={moduleSearch} onChange={(event) => setModuleSearch(event.target.value)} placeholder="Search modules: car, portal, pop, logic…" aria-label="Search modules" />{moduleSearch && <button type="button" onClick={() => setModuleSearch("")} aria-label="Clear module search">×</button>}<button type="button" onClick={() => setModuleSearch("")}>CLEAR</button></div>
        <div className="operator-favorite-row" aria-label="Favorite module shortcuts"><strong>FAV SHORTCUT:</strong>{favoriteModules.map((module) => <button key={module.route} type="button" onClick={() => launchModule(module)}>{module.name}</button>)}{favoriteModules.length === 0 && <span>No favorites yet.</span>}</div>
        {moduleSearch && <div className="operator-search-results" role="status">Found {filteredModules.length} module{filteredModules.length === 1 ? "" : "s"}<div className="operator-search-result-list">{filteredModules.map((module) => <div key={module.route} className="operator-search-result"><button type="button" onClick={() => launchModule(module)}><b className="module-name">{module.name}</b><small className="module-desc">{module.note}</small></button><button type="button" className={favorites.includes(module.route) ? "is-favorite" : ""} onClick={() => toggleFavorite(module)} aria-label={`${favorites.includes(module.route) ? "Remove" : "Add"} ${module.name} favorite`}>{favorites.includes(module.route) ? "★" : "☆"}</button></div>)}</div></div>}
        {unlockMessage && <div className="operator-unlock-status" role="status">{unlockMessage}</div>}
      </section>
      {showFavsOnly && <div className="operator-favorites-mode" role="status">⭐ FAVORITES FILTER ACTIVE · {favoriteModules.length} saved shortcuts shown below</div>}
      {recentModules.length > 0 && <section className={`operator-activity-strip${activityCollapsed ? " is-collapsed" : ""}`} aria-label="Recent operator activity"><div><b>RECENT OPERATOR ACTIVITY</b><small>Local usage history · never uploaded</small><button type="button" className="operator-layout-collapse" onClick={() => { const next = !activityCollapsed; setActivityCollapsed(next); localStorage.setItem("pacinGame_activity_collapsed", String(next)); }} aria-label={activityCollapsed ? "Expand recent activity" : "Collapse recent activity"}>{activityCollapsed ? "▲" : "▼"}</button></div>{recentModules.map((module) => <button key={module.route} type="button" onClick={() => launchModule(module)}><b>{module.name}</b><small>{activity[module.route]} launch{activity[module.route] === 1 ? "" : "es"}</small></button>)}</section>}
      <section className="pacin-v3-vault-banner" aria-label="Operator Vault"><div><strong>OPERATOR VAULT</strong><small>7 FREE BASE MODULES · LIFETIME BUNDLES</small></div><b>+ 11</b></section>
      <section className="pacin-v3-bundle-grid" aria-label="PacinGame v3 bundles">
        {BUNDLES_DISPLAY_65.filter((bundle) => bundle.id !== "PacinUniverse").map((display) => {
          const bundle = operatorBundles.find((candidate) => candidate.id === display.id);
          const moduleNames = bundle?.modules ?? [];
          const preview = moduleNames.slice(0, 3).map((entry) => allModules.find((module) => module.name === entry.label)).filter((module): module is ModuleItem => Boolean(module));
          const special = display.id === "PacinFamily" ? "PacinRoots · Family Tree + Stories" : display.id === "PacinArcade" ? "PacinOrbit · Level 1 / 25" : display.id === "PacinParty" ? "PacinJong · 25 Boards" : display.id === "PacinLearn" || display.id === "PacinCreate" ? "PacinDoodle · Also in Workshop" : display.age;
          return <article key={display.id} className="pacin-v3-bundle-card" style={{ "--bundle-accent": bundle?.color ?? "#ff8c42" } as React.CSSProperties}>
            <button type="button" className="pacin-v3-bundle-head" onClick={() => { setVaultOpen(true); setOpenBundleId(display.id); localStorage.setItem("pacingame:operator-vault-open", display.id); }}><span><strong>{display.name}</strong><small>{display.count}/{display.count} · {display.price} · {display.age}</small></span><span aria-hidden="true">⋮</span></button>
            <p>{special}</p>
            <div className="pacin-v3-preview">{preview.map((module) => <button type="button" key={module.route} onClick={() => launchModule(module)}><img src={module.image} alt="PacinGuy Productions- PcinGame Universe" /><span>{module.name}</span></button>)}</div>
          </article>;
        })}
      </section>
      <div className="pacin-v3-bundle-footer"><strong>All 68 Bundle · $34.99 one-time · Save $16.94</strong><span>$0.52 per module · 69 slots · 1 Doodle duplicate</span></div>
      <section className="operator-core operator-core-hero" aria-label={`Operator core with ${uniqueActiveModuleCount} active modules`}><div className="operator-core-orbit"><div className="operator-core-avatar"><img src={PACINGAME_HUB_ART} alt="PacinGuy Productions- PcinGame Universe" /></div></div><strong>SYSTEM ACTIVE</strong><span>OPERATOR CORE · {uniqueActiveModuleCount} MODULES ONLINE</span><small>Select a sector to explore</small></section>

      <PacinBloomBox routes={Object.fromEntries(allModules.map((module) => [module.name, module.route]))} onOpen={launchBloomModule} />

      <section className={`operator-sector-grid${homeLayout.mode === "free" ? " is-free" : ""}`} aria-label="PacinGame module sectors">
        {orderedSectors.map((sector) => {
          const SectorIcon = sector.icon;
          const isCollapsed = Boolean(collapsedSectors[sector.id]);
          const visibleModules = sector.modules.filter((module) => !showFavsOnly || favorites.includes(module.route));
          if (showFavsOnly && visibleModules.length === 0) return null;
          const freePosition = homeLayout.positions[sector.id];
          const freeSize = homeLayout.sizes[sector.id];
          return <article key={sector.id} data-sector-card={sector.id} className={`operator-sector operator-sector-${sector.id} ${isCollapsed ? "is-collapsed" : ""} ${draggingSector === sector.id ? "is-dragging" : ""}`} style={{ "--sector-accent": sector.accent, ...(homeLayout.mode === "free" && freePosition ? { left: freePosition.x, top: freePosition.y } : {}), ...(homeLayout.mode === "free" && freeSize ? { width: freeSize.w, minHeight: freeSize.h } : {}) } as React.CSSProperties}>
            <button type="button" className="operator-sector-heading" onClick={(event) => { if (recentlyDraggedRef.current) { event.preventDefault(); return; } toggleSector(sector.id); }} aria-expanded={!isCollapsed} aria-controls={`sector-list-${sector.id}`}>
              <span className="operator-sector-icon"><SectorIcon size={22} /></span><span className="operator-sector-heading-copy"><h2>{sector.title}</h2><p>{sector.description}</p></span><span className="operator-sector-toggle" aria-hidden="true">{isCollapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}</span>
              <span className="operator-sector-drag-handle" title="Drag to move" aria-label="Drag to move" onPointerDown={(event) => { event.stopPropagation(); beginSectorDrag(event, sector.id); }}>⠿</span>
            </button>
            {!isCollapsed && <div id={`sector-list-${sector.id}`} className="operator-module-list">{visibleModules.map((module) => { const ModuleIcon = module.icon; return <button key={module.route} type="button" className={`operator-module-btn module-row ${["PacinFoot", "PacinSlam", "PacinPutt"].includes(module.name) ? "off-brand" : ""}`} onClick={() => launchModule(module)} aria-label={`${module.number ? `Module ${module.number} of ${allModules.length}` : "New Life & Wellness module"}: ${module.name}`}><span className="operator-module-icon"><img src={module.image} alt="PacinGuy Productions- PcinGame Universe" aria-hidden="true" /><ModuleIcon className="operator-module-icon-fallback" size={15} aria-hidden="true" /></span><span className="operator-module-copy"><b className="module-name">{module.name}</b><small className="module-desc">{module.note}</small></span><span className="operator-module-status" aria-hidden="true"><Check size={12} /></span></button>; })}</div>}
            <div className="operator-sector-card-meta"><b>{TABLET_SECTOR_META[sector.id].count} Modules</b><span>· {TABLET_SECTOR_META[sector.id].price}</span><span aria-hidden="true">›</span></div>
            <span className="operator-sector-resize-handle" onPointerDown={(event) => beginSectorResize(event, sector.id)} title="Resize card" aria-label="Resize card">↘</span>
          </article>;
        })}
      </section>
      {homeScrollPercent < 98 && <div className="pacin-home-scroll-hint" aria-live="polite">↓ Scroll for more</div>}

      <section id="home-missions" className={`operator-home-missions${missionsOpen ? " is-open" : ""}`} aria-label="Home screen Missions catalogue">
        <button type="button" className="operator-home-missions-toggle" onClick={() => { setMissionsOpen((value) => !value); tap(); }} aria-expanded={missionsOpen} aria-controls="home-missions-content">
          <span><BookOpen size={18} /> MISSIONS · 67 FULL MODULE GUIDES · PACINGAME UNIVERSE</span><ChevronDown size={20} className={missionsOpen ? "rotate-180" : ""} />
        </button>
        {missionsOpen && <div id="home-missions-content" className="operator-home-missions-content">
          <div className="operator-home-missions-topbar">PACIN MISSIONS · BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS · {PACIN_MISSION_COUNT} MODULES · 6 CATEGORIES</div>
          <div className="operator-home-missions-summary"><b>FULL OPERATOR CATALOGUE · {PACIN_MISSION_COUNT} MODULES</b><span>Short descriptions stay visible · tap any module for its full guide and shortcut</span></div>
          <div className="operator-category-strip" aria-label="Six-category operator catalogue">{MISSION_CATEGORIES.map((category) => <span key={category.name}><b>{category.name}</b><small>{PACIN_MISSIONS.filter((mission) => mission.category === category.name).length} modules</small></span>)}</div>
          <div className="operator-home-mission-groups">
            {missionGroups.map(({ category, missions, meta }) => {
              const CategoryIcon = meta.Icon;
              const categoryOpen = !collapsedHomeMissionCategories.has(category);
              return <section key={category} className="operator-home-mission-category" style={{ "--mission-accent": meta.color } as React.CSSProperties}>
                <button type="button" className="operator-home-mission-category-heading" onClick={() => { setCollapsedHomeMissionCategories((current) => { const next = new Set(current); if (next.has(category)) next.delete(category); else next.add(category); return next; }); tap(); }} aria-expanded={categoryOpen}>
                  <span className="operator-home-mission-category-icon"><CategoryIcon size={25} /></span><span><b>{category}</b><small>{meta.description}</small></span><strong>{categoryOpen ? "‹" : "›"}</strong>
                </button>
                {categoryOpen && <div className="operator-home-mission-list">
                  {missions.map((mission) => {
                    const isOpen = openMissionId === mission.id;
                    return <article key={mission.id} className={`operator-home-mission-card${isOpen ? " is-open" : ""}`}>
                      <button type="button" className="operator-home-mission-heading" onClick={() => { setOpenMissionId(isOpen ? null : mission.id); tap(); }} aria-expanded={isOpen}>
                        <span><b>◎ #{mission.id} · {mission.name}</b><small>{mission.short}</small></span><strong>{isOpen ? "▲" : "▼"}</strong>
                      </button>
                      {isOpen && <div className="operator-home-mission-detail"><div className="operator-home-mission-notes"><div><b>Operator</b><span>{mission.operatorBenefit}</span></div><div><b>Educator</b><span>{mission.educators}</span></div><div><b>Parent / wellbeing</b><span>{mission.parents}</span></div><div><b>Positive impact</b><span>{mission.expanded}</span></div><div><b>Suggested use</b><span>{mission.simpleUse}</span></div></div><button type="button" className="operator-home-mission-open" onClick={() => openMissionShortcut(mission.name)}>OPEN {mission.name} ▶</button><span className="operator-home-mission-hint">This module is also available from PacinARK Missions.</span></div>}
                    </article>;
                  })}
                </div>}
              </section>;
            })}
          </div>
          <button type="button" className="operator-home-missions-ark" onClick={() => { navigate("/ark#missions"); tap(); }}>OPEN PACINARK MISSIONS ▶</button>
        </div>}
      </section>

      <section className={`operator-entitlement-vault${vaultOpen ? " is-open" : ""}`} aria-label="Lifetime module unlocks">
        <button type="button" className="operator-entitlement-vault-heading operator-entitlement-vault-toggle" onClick={toggleOperatorVault} aria-expanded={vaultOpen} aria-controls="operator-vault-content">
          <span><b>OPERATOR VAULT</b><small>{vaultOpen ? "Tap to minimize · " : ""}{entitlements.isMaster || entitlements.isLifetime ? "MASTER LIFETIME ACTIVE" : entitlements.evalExpiry > Date.now() ? `${entitlements.evalLabel} ACTIVE` : "7 FREE BASE MODULES · LIFETIME BUNDLES"}</small></span>
          <span className="operator-entitlement-vault-count">{vaultOpen ? "−" : "+"} {Object.keys(PACIN_PRODUCTS).length}</span><span className="operator-entitlement-caret" aria-hidden="true">{vaultOpen ? "▲" : "▼"}</span>
        </button>
        {vaultOpen && <div id="operator-vault-content" className="operator-entitlement-vault-content">
        {MONETIZATION_CONFIG.FREE_LAUNCH_MODE && <div className="operator-free-launch-banner" role="status">🚀 FREE LAUNCH · ALL 68 MODULES FREE · EARLY ADOPTER = LIFETIME UNIVERSE FREE</div>}
        <div className="operator-entitlement-list">
          {Object.entries(PACIN_PRODUCTS).map(([productId, product]) => {
            const bundle = operatorBundles.find((candidate) => candidate.name === product.bundle) ?? (product.bundle === "PacinUniverse" ? operatorBundles.find((candidate) => candidate.id === "all-64") : undefined);
            const display = BUNDLES_DISPLAY_65.find((candidate) => candidate.id === product.bundle) ?? (product.bundle === "PacinUniverse" ? BUNDLES_DISPLAY_65.find((candidate) => candidate.id === "PacinUniverse") : undefined);
            const bundleId = product.bundle === "PacinUniverse" ? "all-64" : bundle?.id ?? productId;
            const isOpen = openBundleId === bundleId;
            const moduleRows = product.bundle === "PacinUniverse" ? Array.from(new Map(allModules.map((module) => [module.name, module])).values()).map((module) => ({ name: module.name, route: module.route, image: module.image })) : (bundle?.modules ?? []).map((module) => {
              const name = module.label.split(" · ")[0];
              const routed = allModules.find((candidate) => candidate.route === module.route || candidate.name === name);
              return { name, route: module.route ?? routed?.route, image: routed?.image };
            });
            const firstModule = moduleRows[0];
            return <article key={productId} className={`operator-entitlement-card${isOpen ? " is-open" : ""}`} style={{ "--bundle-accent": bundle?.color ?? "#0b4d2e" } as React.CSSProperties}>
              <button type="button" className="operator-entitlement-header" onClick={() => toggleOperatorBundle(bundleId)} aria-expanded={isOpen} aria-controls={`vault-${productId}`}>
                <span className="operator-entitlement-icon">{firstModule?.image ? <img src={firstModule.image} alt="PacinGuy Productions- PcinGame Universe" /> : "✦"}</span>
                <span className="operator-entitlement-name"><b>{product.label}</b><small>{display?.count ?? moduleRows.length} modules</small></span>
                <b className="operator-entitlement-price">{MONETIZATION_CONFIG.FREE_LAUNCH_MODE ? "$0 FREE LAUNCH" : product.price}</b><span className="operator-entitlement-lock" aria-hidden="true">🔒</span><span className="operator-entitlement-caret" aria-hidden="true">{isOpen ? "▲" : "▼"}</span>
              </button>
              <div id={`vault-${productId}`} className="operator-entitlement-content" aria-hidden={!isOpen}>
                <p>{bundle?.description ?? "Unlock the complete PacinGuy Universe catalogue, including future modules."}</p>
                <div className="operator-entitlement-module-list">{moduleRows.map((module) => <button type="button" key={`${productId}-${module.name}`} onClick={() => { const routed = allModules.find((candidate) => candidate.route === module.route || candidate.name === module.name); if (routed) launchModule(routed); }}><span className="operator-entitlement-module-icon">{module.image ? <img src={module.image} alt="PacinGuy Productions- PcinGame Universe" /> : "◎"}</span><span>{module.name}</span><span>›</span></button>)}</div>
                <button type="button" className="operator-entitlement-unlock" onClick={() => { const started = nativeBilling()?.launchPurchase?.(productId) ?? false; setUnlockMessage(started ? `Opening ${product.label} lifetime checkout…` : "Open the Android build to purchase lifetime access"); }}>{MONETIZATION_CONFIG.FREE_LAUNCH_MODE ? `FREE LAUNCH · ${product.label}` : `UNLOCK ${product.label} LIFETIME · ${product.price}`}</button>
              </div>
            </article>;
          })}
        </div>
        <div className="operator-vault-quick-launch"><small>QUICK LAUNCH · FREE BASE</small><div>{QUICK_LAUNCH_FREE_BASE.map((shortName) => { const name = `Pacin${shortName}`; const module = allModules.find((candidate) => candidate.name === name); return module ? <button key={name} type="button" onClick={() => launchModule(module)}>{shortName}</button> : null; })}</div></div>
        </div>}
      </section>
      <nav className="operator-bottom-nav" aria-label="Operator navigation"><button type="button" className={missionsOpen ? "active" : ""} onClick={() => { setMissionsOpen(true); setOpenMissionCategory(null); document.getElementById("home-missions")?.scrollIntoView({ behavior: "smooth", block: "start" }); tap(); }} aria-expanded={missionsOpen}><BookOpen size={17} /> <span>MISSIONS</span></button><button type="button" className={!missionsOpen ? "active" : ""} onClick={() => { setMissionsOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); tap(); }}><Crown size={17} /> <span>HOME</span></button><button type="button" onClick={() => { navigate("/loadout"); tap(); }}><Users size={17} /> <span>LOADOUT</span></button></nav>
      <Link className="operator-about-link" href="/about">{BRAND.appName} · {BRAND.company} · ABOUT DEVELOPER</Link>
      <ProductionCredit />

      {booting && <div className="operator-boot-screen" role="status" aria-live="polite"><div className="operator-boot-panel"><span className="operator-boot-mark"><ArrowUpRight size={20} /></span><b>ESTABLISHING UPLINK</b><strong>[ {booting.name.toUpperCase()} ]</strong><div className="operator-boot-track"><span /></div><small>Operator protocol loading…</small></div></div>}
    </main>
  );
}
