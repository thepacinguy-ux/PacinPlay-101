import { PACINCAR_LOGO, PACINDOODLE_LOGO, PACINJACK_LOGO, PACINJONG_LOGO, PACINKING_LOGO, PACINORBIT_LOGO, PACINPROCESSOR_LOGO, PACINROOTS_LOGO, PACINTRACK_LOGO, PACINWAVE_LOGO, PACINGAME_LOGO } from "@/const";

export type ShellCategoryId = "arcade" | "boardroom" | "mind-puzzle" | "card-table" | "life-wellness" | "workshop-create";
export type ShellStatus = "active" | "coming-soon" | "hidden";
export type ShellModule = { id: string; name: string; description: string; primaryCategory: ShellCategoryId; categoryPlacements: ShellCategoryId[]; tags: string[]; launchTarget: string; route: string; status: ShellStatus; parentModuleId: string | null; icon: string; image?: string };

export const SHELL_CATEGORIES: ReadonlyArray<{ id: ShellCategoryId; label: string; accent: string; icon: string; description: string }> = [
  { id: "arcade", label: "Arcade", accent: "#fb923c", icon: "◉", description: "Reflex, physics, maze, paddle, and burst-session play." },
  { id: "boardroom", label: "Boardroom", accent: "#60a5fa", icon: "⌘", description: "Strategy boards, property loops, grids, chess, and tactical decisions." },
  { id: "mind-puzzle", label: "Mind & Puzzle", accent: "#f472b6", icon: "✦", description: "Recall, words, matching, number logic, paint, and rhythm." },
  { id: "card-table", label: "Card Table", accent: "#facc15", icon: "♠", description: "Deck-only tables, rummy, trick play, blackjack, and Hold'em." },
  { id: "life-wellness", label: "Life & Wellness", accent: "#4ade80", icon: "♡", description: "Pacing, companionship, breathing, fitness, peace, and garden." },
  { id: "workshop-create", label: "Workshop / Create", accent: "#94a3b8", icon: "⚒", description: "Make it, track it, save it, write it, record it, and build." },
];
export const PACIN_SHELL_CATEGORIES = SHELL_CATEGORIES;

const logos: Record<string, string> = { "pacin-doodle": PACINDOODLE_LOGO, "pacin-jack": PACINJACK_LOGO, "pacin-king": PACINKING_LOGO, "pacin-jong": PACINJONG_LOGO, "pacin-orbit": PACINORBIT_LOGO, "pacin-roots": PACINROOTS_LOGO, "pacin-track": PACINTRACK_LOGO, "pacin-wave": PACINWAVE_LOGO, "pacin-car": PACINCAR_LOGO, "pacin-processor": PACINPROCESSOR_LOGO };
const desc = (name: string, text: string) => `${name}: ${text}`;
const row = (id: string, name: string, category: ShellCategoryId, route: string, icon: string, tags: string, text: string, placements?: ShellCategoryId[]) => ({ id, name, primaryCategory: category, categoryPlacements: placements ?? [category], launchTarget: id.replace("pacin-", ""), route, icon, tags: tags.split(","), description: desc(name, text), status: "active" as const, parentModuleId: null, ...(logos[id] ? { image: logos[id] } : {}) });

export const PACIN_SHELL_MODULES: ShellModule[] = [
  // Arcade 17.
  row("pacin-drop", "PacinDrop", "arcade", "/drop", "⬇️", "arcade,reflex,timing", "falling blocks and clean line clears."),
  row("pacin-hockey", "PacinHockey", "arcade", "/hockey", "🏒", "arcade,sports,reaction", "angle shots and control rebounds."),
  row("pacin-path", "PacinPath", "arcade", "/path", "🗺️", "arcade,maze,path", "navigate mazes and find the clean route."),
  row("pacin-pong", "PacinPong", "arcade", "/pong", "🏓", "arcade,paddle,reaction", "fast paddle duels and rebound control."),
  row("pacin-riposte", "PacinRiposte", "arcade", "/riposte", "⚔️", "arcade,reflex,timing", "read the opening and answer precisely."),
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
  row("pacin-conquest", "PacinConquest", "boardroom", "/conquest", "♜", "boardroom,strategy,world", "plan territory and strategic captures."),
  row("pacin-grid", "PacinGrid", "boardroom", "/pacingrid", "▦", "boardroom,grid,puzzles", "solve three-in-a-row grid positions."),
  row("pacin-grounds", "PacinGrounds", "boardroom", "/arbitrage", "⌂", "boardroom,market,property", "explore market command and property loops."),
  row("pacin-leap", "PacinLeap", "boardroom", "/leap", "↗", "boardroom,tactics,capture", "use diagonal capture and tactical movement."),
  row("pacin-perimeter", "PacinPerimeter", "boardroom", "/pacinperimeter", "◫", "boardroom,fleet,hunt", "run hidden-fleet hunts around a perimeter."),
  row("pacin-point", "PacinPoint", "boardroom", "/pacepoint", "✣", "boardroom,logic,hard-lock", "play a four-point hard-lock decision board."),
  row("pacin-poly", "PacinPoly", "boardroom", "/toronto", "⬡", "boardroom,property,trading", "trade 40-node properties in the GTA edition."),
  row("pacin-auction", "PacinAUCTION", "boardroom", "/auction", "⚖️", "boardroom,auction,vault", "flip master-vault lots through timing."),
  // Mind & Puzzle 7.
  row("pacin-3", "Pacin3", "mind-puzzle", "/pacin3", "③", "mind,matching,number", "assemble and solve compact number patterns."),
  row("pacin-words", "PacinWords", "mind-puzzle", "/words", "✎", "mind,words,writing", "build word boards and find hidden words."),
  row("pacin-gleich", "PacinGleich", "mind-puzzle", "/matching", "≡", "mind,matching,recall", "practice recall and visual matching."),
  row("pacin-graph", "PacinGraph", "mind-puzzle", "/pacingraph", "⌁", "mind,logic,numbers", "work through connected number patterns."),
  row("pacin-drum", "PacinDrum", "mind-puzzle", "/drum", "🥁", "mind,rhythm,audio", "echo rhythms and build timing memory."),
  row("pacin-sort", "PacinSort", "mind-puzzle", "/sort", "◈", "mind,color,sorting", "sort colors through a calm cascade."),
  row("pacin-doodle", "PacinDoodle", "mind-puzzle", "/doodle", "✏️", "mind,draw,art,animation", "draw and create animations.", ["mind-puzzle", "workshop-create"]),
  // Card Table 9.
  row("pacin-poker", "PacinPoker", "card-table", "/poker", "♣", "cards,table,strategy", "play community-card strategy."),
  row("pacin-dojo", "PacinDojo", "card-table", "/trio", "◉", "cards,training,drills", "practice card and board drills."),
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
  row("pacin-rally", "PacinRally", "life-wellness", "/mymy", "🤝", "health,co-op,counting", "practice cooperative counting."),
  row("pacin-yard", "PacinYard", "life-wellness", "/caribbean", "🎲", "health,yard,social", "play dominoes, Ludi, and dice."),
  row("pacin-flow", "PacinFlow", "life-wellness", "/flow", "〰️", "health,breathing,calm", "follow guided breathing flow."),
  row("pacin-people", "PacinPeople", "life-wellness", "/people", "♧", "health,people,companionship", "explore connection prompts."),
  row("pacin-pulse", "PacinPulse", "life-wellness", "/pulse", "♥", "health,calm,sound", "use calm frequency sessions."),
  row("pacin-breathe", "PacinBreathe", "life-wellness", "/breathe", "◌", "health,breathing,wellbeing", "practice paced breathing drills."),
  row("pacin-garden", "PacinGarden", "life-wellness", "/garden", "🌱", "health,garden,calm", "grow a seasonal digital garden."),
  row("pacin-fit", "PacinFIT", "life-wellness", "/fit", "💪", "health,fitness,movement", "follow silent movement sessions."),
  row("pacin-peace", "PacinPeace", "life-wellness", "/peace", "☮", "health,peace,calm", "choose no-score reflection."),
  row("pacin-gyro", "PacinGyro", "life-wellness", "/gy", "◉", "health,motion,balance", "use balance and orientation practice."),
  row("pacin-roots", "PacinRoots", "life-wellness", "/roots", "🌳", "health,family,tree,history,stories", "build and explore a family tree."),
  // Workshop / Create 12 unique records; Doodle is cross-listed above.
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
];

export const PACIN_SHELL_PUMMELL_CHILD = { id: "pacin-pummell", name: "PacinPummell", description: "Smash waves inside PacinDrop.", parentModuleId: "pacin-drop", route: "/pummell" } as const;
export const PACIN_SHELL_UNIQUE_COUNT = PACIN_SHELL_MODULES.length;
export const PACIN_SHELL_PLACEMENT_COUNT = PACIN_SHELL_MODULES.reduce((count, module) => count + module.categoryPlacements.length, 0);
export const PACIN_SHELL_BUNDLE_PRICE = "$34.99";
export const PACIN_SHELL_LOGO = PACINGAME_LOGO;
export const PACIN_SHELL_BY_ID = Object.fromEntries(PACIN_SHELL_MODULES.map((module) => [module.id, module])) as Record<string, ShellModule>;
