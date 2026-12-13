import { PACIN3_LOGO, PACINAUCTION_LOGO, PACINBREATHE_LOGO, PACINBOUNCE_LOGO, PACINCANTINA_LOGO, PACINCAR_LOGO, PACINCHAIN_LOGO, PACINCHEF_LOGO, PACINCONQUEST_LOGO, PACINDOODLE_LOGO, PACINDRONE_LOGO, PACINDROP_LOGO, PACINDRUM_LOGO, PACINFIT_LOGO, PACINFOOT_LOGO, PACINFLOW_LOGO, PACINPLAY_LOGO, PACINPARTY_LOGO, PACINGARDEN_LOGO, PACINGARI_LOGO, PACINGEAR_LOGO, PACINGLEICH_LOGO, PACINGRAPH_LOGO, PACINGRID_LOGO, PACINGY_LOGO, PACIN_GROUNDS_ARBITRAGE_LOGO, PACINHOCKEY_LOGO, PACINHOPPER_LOGO, PACINJACK_LOGO, PACINJONG_LOGO, PACINKING_LOGO, PACINLEAP_LOGO, PACINLOG_LOGO, PACINMEMO_LOGO, PACINORBIT_LOGO, PACINPATH_LOGO, PACINPATCH_LOGO, PACINPEACE_LOGO, PACINPEOPLE_LOGO, PACINPERIMETER_LOGO, PACINPETS_LOGO, PACINPOKER_LOGO, PACINPOP_LOGO, PACINPORTAL_LOGO, PACINPROCESSOR_LOGO, PACINPULSE_LOGO, PACINRC_LOGO, PACIN_RALLY_ICON, PACIN_RIPOSTE_LOGO, PACINROOTS_LOGO, PACINSESSION_LOGO, PACINTRIVIA_LOGO, PACINSCRIBE_LOGO, PACINSLAM_LOGO, PACINSOLITAIRE_LOGO, PACINSORT_LOGO, PACINSPADES_LOGO, PACINSTACK_LOGO, PACINTRACK_LOGO, PACINTRUCK_LOGO, PACINVAULT_LOGO, PACINWAVE_LOGO, PACINWORDS_LOGO, PACINPUTT_LOGO, PACINGIN_LOGO, PACINYARD_LOGO, PACIN_CHESS_ICON, PACIN_POINT_ICON, PACIN_POLY_ICON, PACINPONG_LOGO, PACINTUNE_LOGO } from "@/const";
import { PACIN_MODULE_COPY } from "@/data/pacinModuleCopy";

const PACIN_DOMINO_COVER = "/pacinplay-art/pacin-domino-cover.jpg";

export type ShellCategoryId = "arcade" | "boardroom" | "mind-puzzle" | "card-table" | "life-wellness" | "workshop-create";
export type ShellStatus = "active" | "coming-soon" | "hidden";
export type ShellModule = { id: string; name: string; subtitle: string; description: string; primaryCategory: ShellCategoryId; categoryPlacements: ShellCategoryId[]; tags: string[]; launchTarget: string; route: string; status: ShellStatus; parentModuleId: string | null; icon: string; image?: string };
export type ShellCategory = { id: ShellCategoryId; label: string; accent: string; icon: string; description: string; logo: string };

const PAUSED_MODULE_IDS = new Set(["pacin-auction", "pacin-wave", "pacin-jack"]);

export const SHELL_CATEGORIES: ReadonlyArray<ShellCategory> = [
  { id: "arcade", label: "Arcade", accent: "#00b8b0", icon: "◉", logo: "/pacinplay-art/108389_2ed6a540_b17dee3c.webp", description: "Reflex, physics, maze, paddle, and burst-session play." },
  { id: "boardroom", label: "Boardroom", accent: "#ff8a00", icon: "⌘", logo: "/pacinplay-art/108385_4e75f0d2_d366ce8c.webp", description: "Strategy boards, property loops, grids, chess, and tactical decisions." },
  { id: "mind-puzzle", label: "Mind & Puzzle", accent: "#7b61ff", icon: "✦", logo: "/pacinplay-art/108387_0f92dc36_cccd9ec9.webp", description: "Recall, words, matching, number logic, paint, and rhythm." },
  { id: "card-table", label: "Card Table", accent: "#e9b949", icon: "♠", logo: "/pacinplay-art/108386_0c0efb82_2365b66d.webp", description: "Deck-only tables, rummy, trick play, blackjack, and Hold'em." },
  { id: "life-wellness", label: "Life & Wellness", accent: "#4caf50", icon: "♡", logo: "/pacinplay-art/108384_3eda1abb_5c0ad7d8.webp", description: "Pacing, companionship, breathing, fitness, peace, and garden." },
  { id: "workshop-create", label: "Workshop", accent: "#ff8a00", icon: "⚒", logo: "/pacinplay-art/108388_22d453e5_4c68fe2c.webp", description: "Make it, track it, save it, write it, record it, and build." },
];
export const PACIN_SHELL_CATEGORIES = SHELL_CATEGORIES;

const logos: Record<string, string> = {
  "pacin-drop": PACINDROP_LOGO, "pacin-hockey": PACINHOCKEY_LOGO, "pacin-path": PACINPATH_LOGO, "pacin-pong": PACINPONG_LOGO, "pacin-riposte": PACIN_RIPOSTE_LOGO, "pacin-portal": PACINPORTAL_LOGO, "pacin-pop": PACINPOP_LOGO, "pacin-bounce": PACINBOUNCE_LOGO, "pacin-drone": PACINDRONE_LOGO, "pacin-truck": PACINTRUCK_LOGO, "pacin-rc": PACINRC_LOGO, "pacin-hopper": PACINHOPPER_LOGO, "pacin-chef": PACINCHEF_LOGO, "pacin-foot": PACINFOOT_LOGO, "pacin-slam": PACINSLAM_LOGO, "pacin-putt": PACINPUTT_LOGO, "pacin-orbit": PACINORBIT_LOGO,
  "pacin-chess": PACIN_CHESS_ICON, "pacin-conquest": PACINCONQUEST_LOGO, "pacin-grid": PACINGRID_LOGO, "pacin-grounds": PACIN_GROUNDS_ARBITRAGE_LOGO, "pacin-leap": PACINLEAP_LOGO, "pacin-perimeter": PACINPERIMETER_LOGO, "pacin-point": PACIN_POINT_ICON, "pacin-poly": PACIN_POLY_ICON, "pacin-auction": PACINAUCTION_LOGO,
  "pacin-three": PACIN3_LOGO, "pacin-words": PACINWORDS_LOGO, "pacin-gleich": PACINGLEICH_LOGO, "pacin-graph": PACINGRAPH_LOGO, "pacin-drum": PACINDRUM_LOGO, "pacin-sort": PACINSORT_LOGO, "pacin-doodle": PACINDOODLE_LOGO,
  "pacin-kub": "/pacinplay-art/109640_3b861bbc_1b1a3e53.webp",
  "pacin-poker": PACINPOKER_LOGO, "pacin-dojo": PACIN3_LOGO, "pacin-solitaire": PACINSOLITAIRE_LOGO, "pacin-gin": PACINGIN_LOGO, "pacin-spades": PACINSPADES_LOGO, "pacin-cantina": PACINCANTINA_LOGO, "pacin-jack": PACINJACK_LOGO, "pacin-king": PACINKING_LOGO, "pacin-jong": PACINJONG_LOGO,
  "pacin-patch": PACINPATCH_LOGO, "pacin-pets": PACINPETS_LOGO, "pacin-rally": PACIN_RALLY_ICON, "pacin-yard": PACINYARD_LOGO, "pacin-flow": PACINFLOW_LOGO, "pacin-people": PACINPEOPLE_LOGO, "pacin-pulse": PACINPULSE_LOGO, "pacin-breathe": PACINBREATHE_LOGO, "pacin-garden": PACINGARDEN_LOGO, "pacin-fit": PACINFIT_LOGO, "pacin-peace": PACINPEACE_LOGO, "pacin-gyro": PACINGY_LOGO, "pacin-roots": PACINROOTS_LOGO,
  "pacin-domino": PACIN_DOMINO_COVER,
  "pacin-track": PACINTRACK_LOGO, "pacin-wave": PACINWAVE_LOGO, "pacin-processor": PACINPROCESSOR_LOGO, "pacin-vault": PACINVAULT_LOGO, "pacin-log": PACINLOG_LOGO, "pacin-chain": PACINCHAIN_LOGO, "pacin-gari": PACINGARI_LOGO, "pacin-memo": PACINMEMO_LOGO, "pacin-scribe": PACINSCRIBE_LOGO, "pacin-gear": PACINGEAR_LOGO, "pacin-doll": PACINPEOPLE_LOGO, "pacin-car": PACINCAR_LOGO, "pacin-session": PACINSESSION_LOGO, "pacin-trivia": PACINTRIVIA_LOGO, "pacin-production": "/pacinplay-art/110698_43446f43_cbaaebd3.webp", "pacin-tune": PACINTUNE_LOGO, "pacin-party": PACINPARTY_LOGO,
};
const desc = (name: string, text: string) => `${name}: ${text}`;
const row = (id: string, name: string, category: ShellCategoryId, route: string, icon: string, tags: string, text: string, placements?: ShellCategoryId[]) => ({ id, name, subtitle: PACIN_MODULE_COPY[name]?.subtitle ?? "", primaryCategory: category, categoryPlacements: placements ?? [category], launchTarget: id.replace("pacin-", ""), route, icon, tags: tags.split(","), description: PACIN_MODULE_COPY[name]?.description ?? desc(name, text), status: PAUSED_MODULE_IDS.has(id) ? "hidden" as const : "active" as const, parentModuleId: null, ...(logos[id] ? { image: logos[id] } : {}) });

export const PACIN_SHELL_MODULES: ShellModule[] = [
  // Arcade 17.
  row("pacin-drop", "PacinDrop", "arcade", "/drop", "⬇️", "arcade,reflex,timing", "falling blocks and clean line clears."),
  row("pacin-hockey", "PacinHockey", "arcade", "/hockey", "🏒", "arcade,sports,reaction", "angle shots and control rebounds."),
  row("pacin-path", "PacinPath", "arcade", "/path", "🗺️", "arcade,maze,path", "navigate mazes and find the clean route."),
  row("pacin-pong", "PacinPong", "arcade", "/pong", "🏓", "arcade,paddle,reaction", "fast paddle duels and rebound control."),
  row("pacin-riposte", "PacinRiposte", "boardroom", "/riposte", "⚔️", "boardroom,strategy,tactical,reflex", "read the opening and answer precisely."),
  row("pacin-portal", "PacinPortal", "arcade", "/portal", "🌀", "arcade,logic,portal", "connect portals and route moving pieces."),
  row("pacin-pop", "PacinPop", "arcade", "/pop", "🫧", "arcade,color,reaction", "aim, match, and burst colored targets."),
  row("pacin-bounce", "PacinBounce", "arcade", "/bounce", "⤴️", "arcade,physics,timing", "keep the ball moving through rebounds."),
  row("pacin-drone", "PacinDRONE", "arcade", "/drone", "🛸", "arcade,flight,control", "pilot a drone through obstacles."),
  row("pacin-truck", "PacinTRUCK", "arcade", "/truck", "🚚", "arcade,driving,garage", "drive delivery routes and handle the garage."),
  row("pacin-rc", "PacinRC", "arcade", "/rc", "🎮", "arcade,driving,control", "control a remote vehicle around courses."),
  row("pacin-hopper", "PacinHopper", "arcade", "/hopper", "🐇", "arcade,kids,reaction", "hop through short practice levels."),
  row("pacin-chef", "PacinChef", "arcade", "/chef", "👨‍🍳", "arcade,timing,kitchen", "solve a kitchen rush by sequencing."),
  row("pacin-foot", "PacinFoot", "arcade", "/foot", "⚽", "arcade,sports,ball", "practice soccer, hockey, rugby, and field goal."),
  row("pacin-slam", "PacinSlam", "arcade", "/slam", "💥", "arcade,sports,timing", "build a clean rhythm of hits."),
  row("pacin-putt", "PacinPutt", "arcade", "/putt", "⛳", "arcade,sports,precision", "read the line and sink putting challenges."),
  row("pacin-orbit", "PacinOrbit", "arcade", "/orbit", "◌", "arcade,orbit,levels", "guide an orbiting path through levels."),
  // Boardroom 9.
  row("pacin-chess", "PacinChess", "boardroom", "/chess", "♟", "boardroom,chess,strategy", "play chess with a Virtual Opponent or pass-and-play."),
  row("pacin-domino", "PacinDomino", "boardroom", "/domino", "🁢", "boardroom,dominoes,design,simulation", "draw a chain, build it with PacinBot, then choose when to topple it."),
  row("pacin-conquest", "PacinConquest", "boardroom", "/conquest", "♜", "boardroom,strategy,world", "plan territory and strategic captures."),
  row("pacin-grid", "PacinGrid", "boardroom", "/pacingrid", "▦", "boardroom,grid,puzzles", "solve three-in-a-row grid positions."),
  row("pacin-grounds", "PacinGrounds", "boardroom", "/grounds", "⌂", "boardroom,market,property", "Run courier routes through Toronto / GTA neighbourhoods. Buy low, move goods, sell high, manage cash, inventory, and risk, and grow your run. Family-friendly trading game. Fictional goods only. No real money, no prizes, no cash-out."),
  row("pacin-leap", "PacinLeap", "boardroom", "/leap", "↗", "boardroom,tactics,capture", "use diagonal capture and tactical movement."),
  row("pacin-perimeter", "PacinPerimeter", "boardroom", "/pacinperimeter", "◫", "boardroom,fleet,hunt", "run hidden-fleet hunts around a perimeter."),
  row("pacin-point", "PacinPoint", "boardroom", "/pacepoint", "✣", "boardroom,logic,hard-lock", "play a four-point hard-lock decision board."),
  row("pacin-poly", "PacinPoly", "boardroom", "/toronto", "⬡", "boardroom,property,trading", "trade 40-node properties in the GTA edition."),
  row("pacin-auction", "PacinAUCTION", "boardroom", "/auction", "⚖️", "boardroom,auction,vault", "flip master-vault lots through timing."),
  // Mind & Puzzle 7.
  row("pacin-three", "PacinThree", "mind-puzzle", "/pacin3", "③", "mind,skill-building,matching,number", "assemble and solve compact number patterns."),
  row("pacin-words", "PacinWords", "mind-puzzle", "/words", "✎", "mind,words,writing", "build word boards and find hidden words."),
  row("pacin-gleich", "PacinGleich", "mind-puzzle", "/matching", "≡", "mind,matching,recall", "practice recall and visual matching."),
  row("pacin-graph", "PacinGraph", "mind-puzzle", "/pacingraph", "⌁", "mind,logic,numbers", "work through connected number patterns."),
  row("pacin-drum", "PacinDrum", "mind-puzzle", "/drum", "🥁", "mind,rhythm,audio", "echo rhythms and build timing memory."),
  row("pacin-sort", "PacinSort", "mind-puzzle", "/sort", "◈", "mind,color,sorting", "sort colors through a calm cascade."),
  row("pacin-doodle", "PacinDoodle", "mind-puzzle", "/doodle", "✏️", "mind,draw,art,animation", "draw and create animations.", ["mind-puzzle", "workshop-create"]),
  row("pacin-kub", "PacinKub", "card-table", "/kub", "🀙", "cards,tiles,groups,runs,table,virtual-opponents", "play classic numbered-tile groups and runs with local players and Virtual Opponents."),
  // Card Table 9.
  row("pacin-poker", "PacinPoker", "card-table", "/poker", "♣", "cards,table,strategy", "play community-card strategy."),
  row("pacin-dojo", "PacinDojo", "card-table", "/dojo", "◉", "cards,training,drills", "practice card and board drills."),
  row("pacin-solitaire", "PacinSolitaire", "card-table", "/solitaire", "♦", "cards,solo,stack", "build solo stacks patiently."),
  row("pacin-gin", "PacinGin", "card-table", "/gin", "♢", "cards,rummy,table", "play a compact rummy table."),
  row("pacin-spades", "PacinSpades", "card-table", "/spades", "♠", "cards,tricks,partnership", "practice partnership trick bidding."),
  row("pacin-cantina", "PacinCantina", "card-table", "/cantina", "🎴", "cards,tricks,italian", "play Italian trick-play variants."),
  row("pacin-jack", "PacinJack", "card-table", "/pacinjack", "🂡", "cards,blackjack,virtual opponent", "play simulated blackjack with play chips and Virtual Opponents."),
  row("pacin-king", "PacinKing", "card-table", "/pacinking", "♚", "cards,poker,virtual opponent", "play Texas Hold'em with play chips and Virtual Opponents."),
  row("pacin-jong", "PacinJong", "card-table", "/jong", "🀄", "cards,tiles,table", "play tile layouts and four-player variants."),
  // Life & Wellness 13.
  row("pacin-patch", "PacinPatch", "life-wellness", "/patch", "🩹", "health,calm,reset", "use short calming resets."),
  row("pacin-pets", "PacinPets", "life-wellness", "/pets", "🐾", "health,pets,companionship", "care for digital companions."),
  row("pacin-rally", "PacinRally", "mind-puzzle", "/mymy", "🤝", "mind,skill-building,co-op,counting,rhythm", "practice cooperative counting, rhythm, and turn-taking with timing prompts."),
  row("pacin-yard", "PacinYard", "card-table", "/caribbean", "🎲", "cards,tiles,dominoes,ludi,dice,table,virtual-opponents", "play dominoes, Ludi, and dice with local players and Virtual Opponents."),
  row("pacin-flow", "PacinFlow", "life-wellness", "/flow", "〰️", "health,breathing,calm", "follow guided breathing flow."),
  row("pacin-people", "PacinPeople", "life-wellness", "/people", "♧", "health,people,companionship", "explore connection prompts."),
  row("pacin-pulse", "PacinPulse", "life-wellness", "/pulse", "♥", "health,calm,sound", "use calm frequency sessions."),
  row("pacin-breathe", "PacinBreathe", "life-wellness", "/breathe", "◌", "health,breathing,wellbeing", "practice paced breathing drills."),
  row("pacin-garden", "PacinGarden", "life-wellness", "/garden", "🌱", "health,garden,calm", "grow a seasonal digital garden."),
  row("pacin-fit", "PacinFIT", "life-wellness", "/fit", "💪", "health,fitness,movement", "follow silent movement sessions."),
  row("pacin-peace", "PacinPeace", "life-wellness", "/peace", "☮", "health,peace,calm", "choose no-score reflection."),
  row("pacin-gyro", "PacinGyro", "life-wellness", "/gy", "◉", "health,motion,balance", "use balance and orientation practice."),
  row("pacin-roots", "PacinRoots", "life-wellness", "/roots", "🌳", "health,family,tree,history,stories", "build and explore a family tree."),
  // Workshop / Create 15 unique records; Doodle is cross-listed above.
  row("pacin-track", "PacinTrack", "workshop-create", "/track", "▣", "money,habits,track,budget", "track money, habits, mileage, and projects."),
  row("pacin-wave", "PacinWave", "workshop-create", "/wave", "♫", "audio,recording,music", "record, layer, and mix four tracks."),
  row("pacin-processor", "PacinProcessor", "workshop-create", "/processor", "▤", "writing,documents,word,notepad,doc,rtf", "write and format documents."),
  row("pacin-vault", "PacinVault", "workshop-create", "/vault", "▣", "vault,save,records", "keep a local operator save vault."),
  row("pacin-log", "PacinLog", "workshop-create", "/log", "⌑", "writing,notes,log", "write notes and record everyday work."),
  row("pacin-chain", "PacinChain", "workshop-create", "/chain", "⛓️", "maker,build,keychain", "build keychains and maker projects."),
  row("pacin-gari", "PacinGari", "workshop-create", "/gari", "◷", "time,world,clock", "keep a world clock wall."),
  row("pacin-memo", "PacinMemo", "workshop-create", "/memo", "✉️", "writing,voice,memo", "capture voice and text memos."),
  row("pacin-scribe", "PacinScribe", "workshop-create", "/scribe", "🗒️", "writing,notes,sticky", "keep sticky notes and prompts."),
  row("pacin-gear", "PacinGear", "workshop-create", "/gear", "⚙️", "inventory,gear,work", "manage workshop equipment."),
  row("pacin-doll", "PacinDoll", "workshop-create", "/doll", "◉", "maker,character,design", "build and save a character card."),
  row("pacin-car", "PacinCar", "workshop-create", "/car", "🚗", "garage,driving,maker", "build a garage workspace."),
  row("pacin-session", "PacinSession", "workshop-create", "/session", "🎧", "workshop,focus,creative,session", "plan, run, and save a focused creative work session on this device."),
  row("pacin-trivia", "PacinTrivia", "mind-puzzle", "/trivia", "🧠", "mind,trivia,knowledge,local", "answer ten shuffled trivia questions across seven categories with a local best score."),
  row("pacin-production", "PacinProduction", "workshop-create", "/production", "📖", "workshop,creative,publishing,comic,design", "create multi-page comics, storybooks, zines, and activity books with local editing and export."),
  row("pacin-tune", "PacinTune", "workshop-create", "/tune", "🎻", "workshop,music,violin,tuning,audio,grown folks", "a calm violin tuning assistant with live pitch guidance, safety notes, and local history."),
  row("pacin-party", "PacinParty", "workshop-create", "/party", "🎉", "workshop,party,pass-and-play,teams,prompts", "a local one-device party hub with operator-supplied prompt decks and no-repeat play."),
];

export const PACIN_SHELL_PUMMELL_CHILD = { id: "pacin-pummell", name: "PacinPummell", description: "Smash waves inside PacinDrop.", parentModuleId: "pacin-drop", route: "/pummell" } as const;
export const PACIN_SHELL_UNIQUE_COUNT = PACIN_SHELL_MODULES.length;
export const PACIN_SHELL_PLACEMENT_COUNT = PACIN_SHELL_MODULES.reduce((count, module) => count + module.categoryPlacements.length, 0);
export const PACIN_SHELL_BUNDLE_PRICE = "$34.99";
export const PACIN_SHELL_LOGO = PACINPLAY_LOGO;
export const PACIN_SHELL_BY_ID = Object.fromEntries(PACIN_SHELL_MODULES.map((module) => [module.id, module])) as Record<string, ShellModule>;
