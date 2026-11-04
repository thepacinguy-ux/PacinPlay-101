import { Link, useLocation } from "wouter";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Activity, ArrowUpRight, BookOpen, Brain, CalendarDays, Check, ChevronDown, ChevronRight, CircleDot, Clock3, Coins, Compass, Crown, Download, Gamepad2, Gauge, Grid3X3, HeartPulse, MapPin, Moon, Puzzle, Radar, RefreshCw, ScanSearch, ShieldCheck, Share2, Sparkles, Spade, Sun, Swords, Table2, Target, Trophy, TreePalm, Utensils, Users, Volume2, VolumeX, type LucideIcon } from "lucide-react";
 import { PACICHESS_LOGO, PACIN3_LOGO, PACINCARD_LOGO, PACINCONQUEST_LOGO, PACINDROP_LOGO, PACINGLEICH_LOGO, PACINGAME_HUB_ART, PACINGUY_PRODUCTIONS_HEADER_LOGO, PACINGRID_LOGO, PACINGRAPH_LOGO, PACINGPOLY_LOGO, PACIN_GROUNDS_ARBITRAGE_LOGO, PACINPATH_LOGO, PACINPATCH_LOGO, PACINPETS_LOGO, PACINPEOPLE_LOGO, PACINPERIMETER_LOGO, PACINPOKER_LOGO, PACINPONG_LOGO, PACINPUZZLE_LOGO, PACIN_RIPOSTE_LOGO, PACINHOCKEY_LOGO, PACINLEAP_LOGO, PACINYARD_LOGO, PACINFLOW_LOGO, PACINSOLITAIRE_LOGO, PACINGIN_LOGO, PACINPULSE_LOGO, PACINSPADES_LOGO, PACINMEMO_LOGO, PACINVAULT_LOGO, PACINTRACK_LOGO, PACINWAVE_LOGO, PACINPORTAL_LOGO, PACINCANTINA_LOGO, PACINLOG_LOGO, PACINPOP_LOGO, PACINDOODLE_LOGO, PACINSORT_LOGO, PACINBOUNCE_LOGO, PACINBREATHE_LOGO, PACINDRUM_LOGO, PACINARK_LOGO, PACINCHAIN_LOGO, PACINCAR_LOGO, PACINSCRIBE_LOGO, PACINAUCTION_LOGO, PACINDRONE_LOGO, PACINTRUCK_LOGO, PACINRC_LOGO, PACINHOPPER_LOGO, PACINCHEF_LOGO, PACINWORDS_LOGO, PACINSHADOW_LOGO, PACINGARDEN_LOGO, PACINGEAR_LOGO, PACINFIT_LOGO, PACINPEACE_LOGO, PACINFOOT_LOGO, PACINSLAM_LOGO, PACINPUTT_LOGO, MYMY123_HUB_ART, PACEPOINT_LOGO, PACINGY_LOGO, PACINGARI_LOGO } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";
import PacinBloomBox from "@/components/PacinBloomBox";
import LeaderboardModal from "@/components/LeaderboardModal";
import RulesManualModal from "@/components/RulesManualModal";
import OfflineInstallModal from "@/components/OfflineInstallModal";
import { getUserAvatar, readUserProfile, type UserProfile } from "@shared/userProfile";
import { playEcosystemSound, triggerHapticFeedback } from "@shared/leaderboardAndFeedback";
import { buildPacinGameSharePayload } from "@shared/shareLink";
import { PACINARK_MISSION_CATALOGUE } from "@shared/pacinMasterRegistry";
import { PACIN_CATEGORIES, PACIN_OPERATOR_MODULE_COUNT, getOperatorModulesByCategory } from "@shared/pacinOperatorCatalogue";
import type { PacingOsModule } from "@shared/pacingOsModuleMap";
import { EMPTY_ENTITLEMENTS, PACIN_PRODUCTS, isMasterUnlockCommand, nativeBilling, readNativeEntitlements, type EntitlementState } from "@/lib/pacinEntitlements";
import { BUNDLES_DISPLAY_65, ensureBundleVersion, QUICK_LAUNCH_FREE_BASE } from "@/data/bundleManager";

type SectorId = "arcade" | "boardroom" | "brain" | "cards" | "life";
type ModuleItem = { number?: number; name: string; route: string; note: string; icon: LucideIcon; image: string };
type Sector = { id: SectorId; title: string; icon: LucideIcon; accent: string; description: string; modules: ModuleItem[] };
type BundleModule = { label: string; route?: string };
type Bundle = { id: string; name: string; tag: string; description: string; color: string; modules: BundleModule[] };

const operatorBundles: Bundle[] = [
  { id: "kids", name: "PacinKids", tag: "BASE · BIG BUTTONS, SIMPLE · 5/5", description: "Big buttons, no fail, sensory first. For first players.", color: "#22c55e", modules: [{ label: "PacinGleich · Remember the pair", route: "/matching" }, { label: "PacinGrid · First move wins", route: "/pacingrid" }, { label: "PacinShade · Match the shadow", route: "/shadow" }, { label: "PacinPop · Pop to calm", route: "/pop" }, { label: "PacinBounce · Keep it floating", route: "/bounce" }] },
  { id: "vanguard", name: "PacinVanguard", tag: "BASE · ARCADE, SPEED, SPORTS · 7/7", description: "Fast reaction, timing, physics. Quick hands, sharp eyes.", color: "#84cc16", modules: [{ label: "PacinDrop · Stack Aim Clear", route: "/drop" }, { label: "PacinPath · Eat the maze", route: "/path" }, { label: "PacinVaders · Hold the line", route: "/drone" }, { label: "PacinPrince · Jump Climb Escape", route: "/prince" }, { label: "PacinRiposte · Timing beats speed", route: "/riposte" }, { label: "PacinCar · City driver", route: "/car" }, { label: "PacinRC · Drive from afar", route: "/rc" }] },
  { id: "prime", name: "PacinPrime", tag: "BASE · STRATEGY, CARDS, FOCUS · 7/7", description: "Think three moves ahead. Deep strategy + cards.", color: "#facc15", modules: [{ label: "PacinConquest · Claim Fortify Conquer", route: "/conquest" }, { label: "PacinPoly · Own the block", route: "/toronto" }, { label: "PacinPoker · Read the table", route: "/poker" }, { label: "PacinSpades · Bid your tricks", route: "/spades" }, { label: "PacinGin · Collect Knock", route: "/gin" }, { label: "PacinAuction · Bid Reveal Flip", route: "/auction" }, { label: "PacinArk · Market command", route: "/ark" }] },
  { id: "family", name: "PacinFamily", tag: "MULTI-GEN · 2–4 PLAYER GAMES · 5/5", description: "Pass and play, no internet. Family game night. Chess added here as requested.", color: "#a3e635", modules: [{ label: "PacinYard · Culture plays here", route: "/caribbean" }, { label: "PacinLeap · Jump or lose", route: "/grounds" }, { label: "PacinPoint · Drop four to win", route: "/pacepoint" }, { label: "PacinPerimeter · Sink the fleet", route: "/pacinperimeter" }, { label: "PacinChess · Final boss Alpha Unit 2350", route: "/chess" }] },
  { id: "learn", name: "PacinLearn", tag: "MATH, WORDS, LOGIC, PACINSCRIBE · 8/8", description: "Train the core. Words, numbers, assembly.", color: "#60a5fa", modules: [{ label: "PacinWords · Your word is power", route: "/words" }, { label: "PacinPuzzle · 4 puzzles one brain", route: "/puzzle" }, { label: "PacinGraph · Logic only Sudoku", route: "/pacingraph" }, { label: "PacinRally · Count together", route: "/mymy" }, { label: "PacinGarden", route: "/garden" }, { label: "PacinDoodle", route: "/doodle" }, { label: "PacinDrum", route: "/drum" }, { label: "PacinSort · Junk or treasure", route: "/sort" }] },
  { id: "arcade", name: "PacinArcade", tag: "POP, RETRO, HIGH SCORE · 5/5", description: "Pop retro high-score chase. Food changes RAW → COOKED progress in Chef.", color: "#f97316", modules: [{ label: "PacinPortal · Think in portals", route: "/portal" }, { label: "PacinChef · Ticket Cook Serve RAW to BURNT", route: "/chef" }, { label: "PacinTruck · Heavy haul", route: "/truck" }, { label: "PacinGrounds · Hustle the boroughs", route: "/arbitrage" }, { label: "PacinDrop · High score", route: "/drop" }] },
  { id: "calm", name: "PacinCalm", tag: "HUMOR, SOLITAIRE, FOCUS · 10/10", description: "No score chasing. Wellness, focus, and all-ages morale resets.", color: "#a78bfa", modules: [{ label: "PacinSolitaire · Solo focus", route: "/solitaire" }, { label: "PacinCantina · Italian table", route: "/cantina" }, { label: "PacinTrio · Big Two Hearts", route: "/trio" }, { label: "PacinFlow/Breathe · Breathe back", route: "/flow" }, { label: "PacinPatch · Calm patterns", route: "/patch" }, { label: "PacinPets · Care to bond", route: "/pets" }, { label: "PacinPulse · Tune your mood", route: "/pulse" }, { label: "PacinFIT · Local movement coach", route: "/fit" }, { label: "PacinPeace · Mind calm reset", route: "/peace" }, { label: "PacinGy · Gyro balance lab", route: "/gy" }, { label: "PacinPeople · Avatar matrix", route: "/people" }, { label: "PacinDoll · Wireframe workstation", route: "/doll" }] },
  { id: "sports", name: "PacinSports", tag: "HOCKEY, PONG, RACING · 4/4", description: "Glide Strike Score. One paddle pure reflex.", color: "#fb7185", modules: [{ label: "PacinHockey · Glide Strike Score", route: "/hockey" }, { label: "PacinPong · One paddle Pure reflex", route: "/pong" }, { label: "PacinDrone · Hover Lift Deliver", route: "/drone" }, { label: "PacinCar · City driver", route: "/car" }] },
  { id: "create", name: "PacinCreate", tag: "SCRIBE, NOTES, DRAWING · UTILITY · NOT PINNABLE", description: "Private tools live in Operator Profile. Pin + double-safe local only.", color: "#94a3b8", modules: [{ label: "PacinVault", route: "/vault" }, { label: "PacinMemo", route: "/memo" }, { label: "PacinTrack", route: "/track" }, { label: "PacinWave", route: "/wave" }, { label: "PacinLog", route: "/log" }, { label: "PacinScribe", route: "/scribe" }, { label: "PacinDoodle", route: "/doodle" }, { label: "PacinGarden", route: "/garden" }] },
];

const sectors: Sector[] = [
  { id: "arcade", title: "Arcade", icon: Gamepad2, accent: "#f97316", description: "Quick reflex arcade · Burst sessions 5–15 min · Timing duels, physics tables, maze chases, paddle duels, swipe fencing, and kitchen rush. Haptics on.", modules: [
    { number: 1, name: "PacinDrop", route: "/drop", note: "Stack and Pop arcade", icon: CircleDot, image: PACINDROP_LOGO },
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
    { number: 10, name: "PacinLeap", route: "/grounds", note: "8×8 tactical override", icon: Sparkles, image: PACINLEAP_LOGO },
    { number: 11, name: "PacinPerimeter", route: "/pacinperimeter", note: "10×10 fog of war", icon: Radar, image: PACINPERIMETER_LOGO },
    { number: 12, name: "PacinPoint", route: "/pacepoint", note: "4-point hard-lock", icon: CircleDot, image: PACEPOINT_LOGO },
    { number: 13, name: "PacinPoly", route: "/toronto", note: "GTA Edition · 40-node property trading", icon: MapPin, image: PACINGPOLY_LOGO },
    { number: 44, name: "PacinAUCTION", route: "/auction", note: "Master vault lot flipping", icon: Coins, image: PACINAUCTION_LOGO },
  ] },
  { id: "brain", title: "Mind & Puzzle", icon: Brain, accent: "#ec4899", description: "Logic core · Recall, assembly, matching, word boards, color cascades, crossword search, jigsaw, flashcards, memory, number logic, shadow rotation, free paint, and rhythm echo.", modules: [
    { number: 14, name: "Pacin3", route: "/pacin3", note: "8×8 match-3 puzzle", icon: Puzzle, image: PACIN3_LOGO },
    // Legacy route retained: { name: "PacinPuzzle" } at /puzzle remains available as the old cognitive matrix.
    // Legacy numbered contract: { number: 57, name: "PacinChain" } now renders in Life & Wellness.
    { number: 15, name: "PacinWords", route: "/words", note: "Word hunt collection · search, crossword, unscramble, and anagrams", icon: BookOpen, image: PACINWORDS_LOGO },
    { number: 16, name: "PacinGleich", route: "/matching", note: "Image and emoji recall", icon: Grid3X3, image: PACINGLEICH_LOGO },
    { number: 17, name: "PacinGraph", route: "/pacingraph", note: "World Sudoku protocol", icon: Grid3X3, image: PACINGRAPH_LOGO },
    { number: 18, name: "PacinVault", route: "/vault", note: "Encrypted local vault", icon: ShieldCheck, image: PACINVAULT_LOGO },
    { number: 36, name: "PacinDoodle", route: "/doodle", note: "Freehand mind canvas", icon: Sparkles, image: PACINDOODLE_LOGO },
    { number: 40, name: "PacinDrum", route: "/drum", note: "Rich texture rhythm memory", icon: Sparkles, image: PACINDRUM_LOGO },
    { number: 43, name: "PacinScribe", route: "/scribe", note: "Sticky notes and cursive motor lab", icon: BookOpen, image: PACINSCRIBE_LOGO },
  ] },
  { id: "cards", title: "Card Table", icon: Spade, accent: "#eab308", description: "Deck-only table · Hierarchy and capital decisions · Community-card and draw variants, shedding games, solo stack building, rummy, partnership trick bidding, and Italian trick play.", modules: [
    { number: 19, name: "PacinPoker", route: "/poker", note: "Play-money training table", icon: Coins, image: PACINPOKER_LOGO },
    // Legacy route/name: { name: "PacinTrio" } remains available at /trio as the compatibility alias.
    { number: 20, name: "PacinDojo", route: "/trio", note: "Chess, checkers, and deduction training drills", icon: Crown, image: PACICHESS_LOGO },
    { number: 21, name: "PacinSolitaire", route: "/solitaire", note: "Frictionless Klondike focus table", icon: Spade, image: PACINSOLITAIRE_LOGO },
    { number: 22, name: "PacinGin", route: "/gin", note: "Frictionless pattern-recognition table", icon: Spade, image: PACINGIN_LOGO },
    { number: 23, name: "PacinSpades", route: "/spades", note: "Solo strategic rhythm table", icon: Spade, image: PACINSPADES_LOGO },
    { number: 33, name: "PacinCantina", route: "/cantina", note: "Italian Briscola and Scopone archive", icon: Spade, image: PACINCANTINA_LOGO },
  ] },
  { id: "life", title: "Life & Wellness", icon: HeartPulse, accent: "#fef3c7", description: "Pacing & companionship · No score chasing · Digital pets, co-op counting, sensory calm, breathing, frequency tone, mood journal, seasonal growing, and value-sorting routines.", modules: [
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

const pacinArkTop: ModuleItem = { number: 41, name: "PacinARK", route: "/ark", note: "Market Hustle · Borough Trading · 7-District Economy · Buy low, move cargo, sell high", icon: ShieldCheck, image: PACINARK_LOGO };
const allModules = [pacinArkTop, ...sectors.flatMap((sector) => sector.modules)];

const missionCategoryMeta: Record<string, { description: string; color: string; Icon: LucideIcon }> = {
  ARCADE: { description: "Quick reflex play · Timing, physics, pathfinding, paddle duels, flight, driving, and calm action.", color: "#ec4899", Icon: Gamepad2 },
  BOARDROOM: { description: "Tactical grids · Strategy boards, property loops, hidden-fleet hunts, chess, and negotiation.", color: "#3b82f6", Icon: Table2 },
  "MIND & PUZZLE": { description: "Logic core · Recall, assembly, matching, word boards, color cascades, crossword search, jigsaw, flashcards, memory, number logic, shadow rotation, free paint, and rhythm echo.", color: "#ec4899", Icon: Brain },
  "CARD TABLE": { description: "Deck-only table · Hierarchy, community-card and draw variants, shedding games, solo stack building, rummy, partnership trick bidding, and Italian trick play.", color: "#eab308", Icon: Spade },
  "LIFE & WELLNESS": { description: "Pacing and companionship · No score chasing, digital pets, co-op counting, sensory calm, breathing, frequency tone, mood journal, seasonal growing, and value-sorting routines.", color: "#fef3c7", Icon: HeartPulse },
};

const missionGroups = Array.from(new Set(PACINARK_MISSION_CATALOGUE.map((mission) => mission.cat))).map((category) => ({
  category,
  missions: PACINARK_MISSION_CATALOGUE.filter((mission) => mission.cat === category),
  meta: missionCategoryMeta[category] ?? { description: "Operator mission catalogue.", color: "#2dd4cf", Icon: BookOpen },
}));

export default function PacinGameHub() {
  const [, navigate] = useLocation();
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [openMissionCategory, setOpenMissionCategory] = useState<string | null>(null);
  const [openMissionId, setOpenMissionId] = useState<string | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem("pacingame:sound") !== "false");
  const audioRef = useRef<AudioContext | null>(null);
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem("pacin_mute") === "1");
  const [moduleSearch, setModuleSearch] = useState("");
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
  const [selectedBundle, setSelectedBundle] = useState("all");
  const [ageBand, setAgeBand] = useState("All");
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
      return saved && typeof saved === "object" ? saved as Record<SectorId, boolean> : { arcade: false, boardroom: false, brain: false, cards: false, life: false };
    } catch {
      return { arcade: false, boardroom: false, brain: false, cards: false, life: false };
    }
  });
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
      setCollapsedSectors({ arcade: !open, boardroom: !open, brain: !open, cards: !open, life: !open });
      localStorage.setItem("pacingame:collapsed-sectors", JSON.stringify({ arcade: !open, boardroom: !open, brain: !open, cards: !open, life: !open }));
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
  const activeBundle = operatorBundles.find((bundle) => bundle.id === selectedBundle);
  const activeBundleNames = activeBundle ? new Set(activeBundle.modules.map((module) => module.label.split(" · ")[0])) : null;
  const ageBundleIds = ageBand === "All" ? null : new Set(ageBand === "Kids" ? ["kids", "learn", "create"] : ageBand === "Teen" ? ["vanguard", "learn", "arcade", "calm", "sports", "create"] : ageBand === "Adult" ? ["prime", "calm"] : ["family"]);
  const ageBandNames = ageBundleIds ? new Set(operatorBundles.filter((bundle) => ageBundleIds.has(bundle.id)).flatMap((bundle) => bundle.modules.map((module) => module.label.split(" · ")[0]))) : null;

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
    else navigate("/ark#missions");
    tap();
  };

  return (
    <main className="operator-hub-shell">
      <header className="operator-hub-header">
        <Link className="operator-brand" href="/" aria-label="Return to PacinGame Operator Hub">
          <img src={PACINGAME_HUB_ART} alt="PacinGuy Productions- PcinGame Universe" />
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
          <button type="button" className="operator-sound-btn" onClick={() => { const next = !isMuted; setIsMuted(next); localStorage.setItem("pacin_mute", next ? "1" : "0"); void playTap(); }} aria-label={isMuted ? "Enable PacinGuy audio" : "Mute PacinGuy audio"}>{isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
          <button type="button" className="operator-sound-btn" onClick={() => { void playPacinGuyTheme(); }} aria-label="Play PacinGuy theme" title="Play PacinGuy theme">♫</button>
          <button type="button" className="operator-profile-btn" onClick={() => { navigate("/loadout"); tap(); }} aria-label="Open player loadout"><span style={{ borderColor: profile.badgeColor, backgroundColor: `${profile.badgeColor}28` }}>{profileAvatar.emoji}</span><b>{profile.name}</b></button>
          <div className="operator-productions-logo"><img src={PACINGUY_PRODUCTIONS_HEADER_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></div>
        </div>
      </header>

      {leaderboardOpen && <LeaderboardModal onClose={() => setLeaderboardOpen(false)} />}
      {rulesOpen && <RulesManualModal onClose={() => setRulesOpen(false)} />}
      {installModalOpen && <OfflineInstallModal onClose={() => setInstallModalOpen(false)} />}

      <section className="operator-hub-top-hero" aria-label="PacinARK top sector">
        <button id="pacinArk-hero" type="button" className="operator-ark-hero" onClick={() => launchModule(pacinArkTop)} aria-label="Open PacinARK Market Hustle">
          <span className="operator-ark-hero-icon"><img src={PACINGAME_HUB_ART} alt="PacinGuy Productions- PcinGame Universe" /></span>
          <span className="operator-ark-hero-copy"><b>PACINARK</b><small>Market Hustle · Driving Car · 7 Boroughs</small><em>Buy low in Scarborough → Sell high in Mississauga</em></span>
          <span className="operator-ark-hero-arrow" aria-hidden="true">›</span>
          <span className="operator-ark-live">LIVE</span>
          <span className="operator-ark-road" aria-hidden="true" />
        </button>
      </section>
      <section className="operator-hub-intro"><div className="operator-kicker"><Sparkles size={14} /> Main page map · ecosystem overview</div><h1>PacinGuy <span>UNIVERSE</span></h1><p>Select a sector to explore the PacinGame module system.</p>{shareMessage && <div className="operator-share-feedback" role="status">{shareMessage}</div>}</section>
      <section className="operator-command-strip" aria-label="Little Ops quick search and favorites">
        <div className="operator-command-title"><span>🟢 LITTLE OPS · QUICK SEARCH PILL</span><b>{showFavsOnly ? "FAVORITES ONLY · " : ""}{favorites.length}/10 FAVS</b></div>
        <div className="operator-command-search"><span aria-hidden="true">⌕</span><input value={moduleSearch} onChange={(event) => setModuleSearch(event.target.value)} placeholder="Search modules: car, portal, pop, logic…" aria-label="Search modules" />{moduleSearch && <button type="button" onClick={() => setModuleSearch("")} aria-label="Clear module search">×</button>}<button type="button" onClick={() => setModuleSearch("")}>CLEAR</button></div>
        <div className="operator-favorite-row" aria-label="Favorite module shortcuts"><strong>FAV SHORTCUT:</strong>{favoriteModules.map((module) => <button key={module.route} type="button" onClick={() => launchModule(module)}>{module.name}</button>)}{favoriteModules.length === 0 && <span>No favorites yet.</span>}</div>
        {moduleSearch && <div className="operator-search-results" role="status">Found {filteredModules.length} module{filteredModules.length === 1 ? "" : "s"}<div className="operator-search-result-list">{filteredModules.map((module) => <div key={module.route} className="operator-search-result"><button type="button" onClick={() => launchModule(module)}><b className="module-name">{module.name}</b><small className="module-desc">{module.note}</small></button><button type="button" className={favorites.includes(module.route) ? "is-favorite" : ""} onClick={() => toggleFavorite(module)} aria-label={`${favorites.includes(module.route) ? "Remove" : "Add"} ${module.name} favorite`}>{favorites.includes(module.route) ? "★" : "☆"}</button></div>)}</div></div>}
        {unlockMessage && <div className="operator-unlock-status" role="status">{unlockMessage}</div>}
      </section>
      <section className="operator-bundle-selector" aria-label="Bundle and age filters">
        <div className="operator-bundle-selector-heading"><b>BUNDLE SELECTOR</b><small>{selectedBundle === "all" ? "ALL MODULES" : activeBundle?.name} · {ageBand} AGE BAND</small></div>
        <div className="operator-bundle-selector-controls"><label>Bundle<select value={selectedBundle} onChange={(event) => setSelectedBundle(event.target.value)}><option value="all">All bundles</option>{operatorBundles.map((bundle) => <option key={bundle.id} value={bundle.id}>{bundle.name}</option>)}</select></label><label>Age band<select value={ageBand} onChange={(event) => setAgeBand(event.target.value)}><option>All</option><option>Kids</option><option>Teen</option><option>Adult</option><option>Family</option></select></label><button type="button" onClick={() => { setSelectedBundle("all"); setAgeBand("All"); }}>Reset</button></div>
        <div className="operator-bundle-selector-pills">{operatorBundles.slice(0, 10).map((bundle) => <button type="button" key={bundle.id} className={selectedBundle === bundle.id ? "active" : ""} onClick={() => setSelectedBundle(bundle.id)}>{bundle.name}</button>)}</div>
      </section>
      {showFavsOnly && <div className="operator-favorites-mode" role="status">⭐ FAVORITES FILTER ACTIVE · {favoriteModules.length} saved shortcuts shown below</div>}
      {recentModules.length > 0 && <section className="operator-activity-strip" aria-label="Recent operator activity"><div><b>RECENT OPERATOR ACTIVITY</b><small>Local usage history · never uploaded</small></div>{recentModules.map((module) => <button key={module.route} type="button" onClick={() => launchModule(module)}><b>{module.name}</b><small>{activity[module.route]} launch{activity[module.route] === 1 ? "" : "es"}</small></button>)}</section>}
      <section className="operator-core operator-core-hero" aria-label={`Operator core with ${allModules.length} active modules`}><div className="operator-core-orbit"><div className="operator-core-avatar"><img src={PACINGAME_HUB_ART} alt="PacinGuy Productions- PcinGame Universe" /></div></div><strong>SYSTEM ACTIVE</strong><span>OPERATOR CORE · {allModules.length} MODULES ONLINE</span><small>Select a sector to explore</small></section>

      <PacinBloomBox routes={Object.fromEntries(allModules.map((module) => [module.name, module.route]))} onOpen={launchBloomModule} />

      <section className="operator-sector-grid" aria-label="PacinGame module sectors">
        {sectors.map((sector) => {
          const SectorIcon = sector.icon;
          const isCollapsed = Boolean(collapsedSectors[sector.id]);
          const visibleModules = sector.modules.filter((module) => (!showFavsOnly || favorites.includes(module.route)) && (!activeBundleNames || activeBundleNames.has(module.name)) && (!ageBandNames || ageBandNames.has(module.name)));
          if (showFavsOnly && visibleModules.length === 0) return null;
          return <article key={sector.id} className={`operator-sector operator-sector-${sector.id} ${isCollapsed ? "is-collapsed" : ""}`} style={{ "--sector-accent": sector.accent } as React.CSSProperties}>
            <button type="button" className="operator-sector-heading" onClick={() => toggleSector(sector.id)} aria-expanded={!isCollapsed} aria-controls={`sector-list-${sector.id}`}>
              <span className="operator-sector-icon"><SectorIcon size={22} /></span><span className="operator-sector-heading-copy"><h2>{sector.title}</h2><p>{sector.description}</p></span><span className="operator-sector-toggle" aria-hidden="true">{isCollapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}</span>
            </button>
            {!isCollapsed && <div id={`sector-list-${sector.id}`} className="operator-module-list">{visibleModules.map((module) => { const ModuleIcon = module.icon; return <button key={module.route} type="button" className={`operator-module-btn module-row ${["PacinFoot", "PacinSlam", "PacinPutt"].includes(module.name) ? "off-brand" : ""}`} onClick={() => launchModule(module)} aria-label={`${module.number ? `Module ${module.number} of ${allModules.length}` : "New Life & Wellness module"}: ${module.name}`}><span className="operator-module-icon"><img src={module.image} alt="PacinGuy Productions- PcinGame Universe" aria-hidden="true" /><ModuleIcon className="operator-module-icon-fallback" size={15} aria-hidden="true" /></span><span className="operator-module-copy"><b className="module-name">{module.name}</b><small className="module-desc">{module.note}</small></span><span className="operator-module-status" aria-hidden="true"><Check size={12} /></span></button>; })}</div>}
          </article>;
        })}
      </section>

      <section id="home-missions" className={`operator-home-missions${missionsOpen ? " is-open" : ""}`} aria-label="Home screen Missions catalogue">
        <button type="button" className="operator-home-missions-toggle" onClick={() => { setMissionsOpen((value) => !value); tap(); }} aria-expanded={missionsOpen} aria-controls="home-missions-content">
          <span><BookOpen size={18} /> MISSIONS · {PACINARK_MISSION_CATALOGUE.length} FULL MODULE GUIDES</span><ChevronDown size={20} className={missionsOpen ? "rotate-180" : ""} />
        </button>
        {missionsOpen && <div id="home-missions-content" className="operator-home-missions-content">
          <div className="operator-home-missions-topbar">PACIN MISSIONS · BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS · {PACIN_OPERATOR_MODULE_COUNT} OPERATOR MODULES · 5 CATEGORIES</div>
          <div className="operator-home-missions-summary"><b>FULL OPERATOR CATALOGUE · {PACIN_OPERATOR_MODULE_COUNT} MODULES</b><span>Short descriptions stay visible · tap any module for its full guide and shortcut</span></div>
          <div className="operator-category-strip" aria-label="Five-category operator catalogue">{PACIN_CATEGORIES.map((category) => <span key={category}><b>{category}</b><small>{getOperatorModulesByCategory(category).length} modules</small></span>)}</div>
          <div className="operator-home-mission-groups">
            {missionGroups.map(({ category, missions, meta }) => {
              const CategoryIcon = meta.Icon;
              const categoryOpen = openMissionCategory === category;
              return <section key={category} className="operator-home-mission-category" style={{ "--mission-accent": meta.color } as React.CSSProperties}>
                <button type="button" className="operator-home-mission-category-heading" onClick={() => { setOpenMissionCategory(categoryOpen ? null : category); tap(); }} aria-expanded={categoryOpen}>
                  <span className="operator-home-mission-category-icon"><CategoryIcon size={25} /></span><span><b>{category}</b><small>{meta.description}</small></span><strong>{categoryOpen ? "‹" : "›"}</strong>
                </button>
                {categoryOpen && <div className="operator-home-mission-list">
                  {missions.map((mission) => {
                    const isOpen = openMissionId === mission.title;
                    return <article key={mission.title} className={`operator-home-mission-card${isOpen ? " is-open" : ""}`}>
                      <button type="button" className="operator-home-mission-heading" onClick={() => { setOpenMissionId(isOpen ? null : mission.title); tap(); }} aria-expanded={isOpen}>
                        <span><b>◎ #{mission.n} · {mission.title}</b><small>{mission.desc}</small></span><strong>{isOpen ? "▲" : "▼"}</strong>
                      </button>
                      {isOpen && <div className="operator-home-mission-detail"><div className="operator-home-mission-notes"><div><b>Operator</b><span>{mission.op}</span></div><div><b>Educator</b><span>{mission.edu}</span></div><div><b>Parent / wellbeing</b><span>{mission.par}</span></div><div><b>Positive impact</b><span>{mission.impact}</span></div><div><b>Suggested use</b><span>{mission.use}</span></div></div><button type="button" className="operator-home-mission-open" onClick={() => openMissionShortcut(mission.title)}>OPEN {mission.title} ▶</button><span className="operator-home-mission-hint">This module is also available from PacinARK Missions.</span></div>}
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
        <div className="operator-entitlement-list">
          {Object.entries(PACIN_PRODUCTS).map(([productId, product]) => {
            const bundle = operatorBundles.find((candidate) => candidate.name === product.bundle);
            const display = BUNDLES_DISPLAY_65.find((candidate) => candidate.id === product.bundle) ?? (product.bundle === "ALL" ? BUNDLES_DISPLAY_65.find((candidate) => candidate.id === "PacinUniverse") : undefined);
            const bundleId = product.bundle === "ALL" ? "all" : bundle?.id ?? productId;
            const isOpen = openBundleId === bundleId;
            const moduleRows = product.bundle === "ALL" ? allModules.map((module) => ({ name: module.name, route: module.route, image: module.image })) : (bundle?.modules ?? []).map((module) => {
              const name = module.label.split(" · ")[0];
              const routed = allModules.find((candidate) => candidate.route === module.route || candidate.name === name);
              return { name, route: module.route ?? routed?.route, image: routed?.image };
            });
            const firstModule = moduleRows[0];
            return <article key={productId} className={`operator-entitlement-card${isOpen ? " is-open" : ""}`} style={{ "--bundle-accent": bundle?.color ?? "#0b4d2e" } as React.CSSProperties}>
              <button type="button" className="operator-entitlement-header" onClick={() => toggleOperatorBundle(bundleId)} aria-expanded={isOpen} aria-controls={`vault-${productId}`}>
                <span className="operator-entitlement-icon">{firstModule?.image ? <img src={firstModule.image} alt="PacinGuy Productions- PcinGame Universe" /> : "✦"}</span>
                <span className="operator-entitlement-name"><b>{product.label}</b><small>{display?.count ?? moduleRows.length} modules</small></span>
                <b className="operator-entitlement-price">{product.price}</b><span className="operator-entitlement-lock" aria-hidden="true">🔒</span><span className="operator-entitlement-caret" aria-hidden="true">{isOpen ? "▲" : "▼"}</span>
              </button>
              <div id={`vault-${productId}`} className="operator-entitlement-content" aria-hidden={!isOpen}>
                <p>{bundle?.description ?? "Unlock the complete PacinGuy Universe catalogue, including future modules."}</p>
                <div className="operator-entitlement-module-list">{moduleRows.map((module) => <button type="button" key={`${productId}-${module.name}`} onClick={() => { const routed = allModules.find((candidate) => candidate.route === module.route || candidate.name === module.name); if (routed) launchModule(routed); }}><span className="operator-entitlement-module-icon">{module.image ? <img src={module.image} alt="PacinGuy Productions- PcinGame Universe" /> : "◎"}</span><span>{module.name}</span><span>›</span></button>)}</div>
                <button type="button" className="operator-entitlement-unlock" onClick={() => { const started = nativeBilling()?.launchPurchase?.(productId) ?? false; setUnlockMessage(started ? `Opening ${product.label} lifetime checkout…` : "Open the Android build to purchase lifetime access"); }}>UNLOCK {product.label} LIFETIME · {product.price}</button>
              </div>
            </article>;
          })}
        </div>
        <div className="operator-vault-quick-launch"><small>QUICK LAUNCH · FREE BASE</small><div>{QUICK_LAUNCH_FREE_BASE.map((shortName) => { const name = `Pacin${shortName}`; const module = allModules.find((candidate) => candidate.name === name); return module ? <button key={name} type="button" onClick={() => launchModule(module)}>{shortName}</button> : null; })}</div></div>
        </div>}
      </section>
      <nav className="operator-bottom-nav" aria-label="Operator navigation"><button type="button" className={missionsOpen ? "active" : ""} onClick={() => { setMissionsOpen(true); setOpenMissionCategory(null); document.getElementById("home-missions")?.scrollIntoView({ behavior: "smooth", block: "start" }); tap(); }} aria-expanded={missionsOpen}><BookOpen size={17} /> <span>MISSIONS</span></button><button type="button" className={!missionsOpen ? "active" : ""} onClick={() => { setMissionsOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); tap(); }}><Crown size={17} /> <span>HOME</span></button><button type="button" onClick={() => { navigate("/loadout"); tap(); }}><Users size={17} /> <span>LOADOUT</span></button></nav>
      <div className="operator-about-link"><Link href="/about">ABOUT PACINGUY PRODUCTIONS · DATA &amp; CREATIVE DISCLOSURE</Link></div>
      <ProductionCredit />

      {booting && <div className="operator-boot-screen" role="status" aria-live="polite"><div className="operator-boot-panel"><span className="operator-boot-mark"><ArrowUpRight size={20} /></span><b>ESTABLISHING UPLINK</b><strong>[ {booting.name.toUpperCase()} ]</strong><div className="operator-boot-track"><span /></div><small>Operator protocol loading…</small></div></div>}
    </main>
  );
}
