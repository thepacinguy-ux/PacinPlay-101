import { ArrowLeft, BookOpen, ChevronDown, ChevronRight, Download, Printer, Search } from "lucide-react";
import { useLocation } from "wouter";
import { useMemo, useState } from "react";
import ReadAloudControls from "@/components/ReadAloudControls";

type GuideModule = {
  name: string;
  category: string;
  what: string;
  use: string;
  skill: string;
};

type GuideGroup = { title: string; intro: string; modules: GuideModule[] };

const module = (name: string, category: string, what: string, use: string, skill: string): GuideModule => ({ name, category, what, use, skill });

const GUIDE_GROUPS: GuideGroup[] = [
  {
    title: "Play & Strategy",
    intro: "Games for quick sessions, planning, timing, and friendly challenge.",
    modules: [
      module("PacinDrop", "Arcade", "Falling-block game for clean line clears.", "Drop pieces, rotate them, and complete rows before the board fills.", "Builds spatial planning and decision speed; use for pattern lessons."),
      module("PacinPummell", "Arcade · nested in PacinDrop", "A focused challenge mode inside PacinDrop.", "Choose the mode, react to incoming patterns, and aim for a high score.", "Practises timing and reaction; use for short attention breaks."),
      module("PacinHockey", "Arcade", "Angle-based hockey with controlled rebounds.", "Aim shots, read the rebound, and defend the goal.", "Builds prediction and geometry; use for angles and reflection."),
      module("PacinPath", "Arcade", "Maze play built around finding a clean route.", "Move through the maze, avoid dead ends, and reach the target.", "Supports planning and persistence; use for route-mapping activities."),
      module("PacinPong", "Arcade", "Fast paddle duels driven by rebound control.", "Move the paddle, return the ball, and score before your opponent.", "Builds timing and tracking; use for reaction and velocity discussions."),
      module("PacinRiposte", "Boardroom", "A quick duel of attack, block, and counterplay.", "Watch the opening, block at the right moment, then riposte.", "Practises anticipation; use for decision-tree and response lessons."),
      module("PacinPortal", "Arcade", "A logic game about routing pieces through portals.", "Connect portals and guide moving pieces to their destinations.", "Builds sequencing and systems thinking; use for flow diagrams."),
      module("PacinPop", "Arcade", "Colour-matching arcade play with satisfying bursts.", "Tap matching groups, chain combos, and clear the board.", "Supports visual grouping and planning; use for colour-pattern practice."),
      module("PacinBounce", "Arcade", "Physics play built around controlled rebounds.", "Tap to guide the ball through platforms without losing momentum.", "Builds timing and cause-effect reasoning; use for motion discussions."),
      module("PacinDRONE", "Arcade", "Obstacle flying with simple control decisions.", "Pilot through obstacles, adjust position, and complete the route.", "Practises coordination and spatial awareness; use for navigation tasks."),
      module("PacinTRUCK", "Arcade", "Delivery driving with route and garage choices.", "Drive routes, manage turns, and handle the vehicle garage.", "Builds planning and sequencing; use for map-based problem solving."),
      module("PacinRC", "Arcade", "Remote-vehicle control around compact courses.", "Steer the vehicle, manage speed, and finish each course.", "Builds hand-eye coordination; use for control and feedback lessons."),
      module("PacinHopper", "Arcade", "Short jumping levels designed for quick play.", "Tap to jump, land on platforms, and travel as far as possible.", "Practises timing and persistence; use for goal-setting breaks."),
      module("PacinChef", "Arcade", "Kitchen-rush play based on sequencing tasks.", "Follow the order, complete actions, and beat the rush.", "Builds working memory; use for procedural-order exercises."),
      module("PacinFoot", "Arcade", "Multi-sport timing practice with ball challenges.", "Choose a sport, time the action, and complete the target.", "Supports timing and coordination; use for sports-science starters."),
      module("PacinSlam", "Arcade", "Rhythmic hit challenges with timing goals.", "Follow the cue, time each hit, and build a clean streak.", "Builds rhythm and focus; use for beat and sequence practice."),
      module("PacinPutt", "Arcade", "Precision putting based on reading the line.", "Adjust the shot, choose power, and sink the putt.", "Practises estimation and force; use for angle and distance lessons."),
      module("PacinOrbit", "Arcade", "Guided orbit paths with level-based challenges.", "Control the path and pass obstacles while maintaining the orbit.", "Builds spatial reasoning; use for circles and trajectory ideas."),
      module("PacinChess", "Boardroom", "Turn-based chess with legal moves and match tools.", "Tap a piece, choose a legal move, and use history or undo when available.", "Builds planning and strategic reasoning; use for logic and notation."),
      module("PacinConquest", "Boardroom", "Territory strategy with tactical capture choices.", "Plan positions, capture opportunities, and expand your territory.", "Builds strategic thinking; use for maps, resources, and trade-offs."),
      module("PacinGrid", "Boardroom", "Tic Tac Toe on a focused three-in-a-row grid.", "Place marks, block lines, and make three in a row.", "Builds prediction and logic; use for strategy and probability starters."),
      module("PacinGrounds", "Boardroom", "A fictional GTA courier and trading route game.", "Buy goods, move inventory, sell safely, and manage cash and risk.", "Builds budgeting and risk reasoning; use for entrepreneurship lessons."),
      module("PacinLeap", "Boardroom", "Diagonal-capture tactics with compact board decisions.", "Move strategically, capture pieces, and protect your position.", "Builds planning and pattern recognition; use for tactics practice."),
      module("PacinPerimeter", "Boardroom", "Hidden-fleet hunting around a perimeter.", "Search the perimeter, infer locations, and make careful guesses.", "Builds deduction and probability; use for evidence-based reasoning."),
      module("PacinPoint", "Boardroom", "4 in a Row with a hard-lock decision board.", "Drop pieces, connect four, and block the opponent’s winning line.", "Builds planning and spatial logic; use for strategy and turn-taking."),
      module("PacinPoly", "Boardroom", "Property trading across a fictional GTA edition.", "Buy, trade, and manage properties while watching your resources.", "Builds financial reasoning; use for markets and decision trade-offs."),
      module("PacinAUCTION", "Boardroom", "Timed auction play with fictional master-vault lots.", "Review a lot, choose a bid, and manage timing with play values.", "Builds valuation and decision skills; use for probability discussions."),
    ],
  },
  {
    title: "Mind, Cards & Wellness",
    intro: "Recall, words, cards, routines, and calm practice for everyday skills.",
    modules: [
      module("Pacin3", "Mind & Puzzle", "Compact number-pattern puzzles.", "Read the pattern, place the missing values, and complete the set.", "Builds number sense; use for warm-up reasoning tasks."),
      module("PacinWords", "Mind & Puzzle", "Word boards with hidden-word discovery.", "Build words from the board, spot patterns, and find hidden terms.", "Builds vocabulary and attention; use for language review."),
      module("PacinGleich", "Mind & Puzzle", "Visual matching and recall practice.", "Flip cards, remember positions, and match every pair.", "Builds memory and concentration; use for recall exercises."),
      module("PacinGraph", "Mind & Puzzle", "Connected number-pattern challenges.", "Follow the links, solve the sequence, and complete the graph.", "Builds relational thinking; use for data and pattern lessons."),
      module("PacinDrum", "Mind & Puzzle", "Rhythm echo exercises for timing memory.", "Listen to a rhythm, repeat it, and improve your streak.", "Builds auditory memory; use for rhythm and sequencing."),
      module("PacinSort", "Mind & Puzzle", "Calm colour-sorting puzzles.", "Move colours into the correct order and clear each cascade.", "Builds classification and planning; use for sorting concepts."),
      module("PacinPoker", "Card Table", "Community-card strategy with play-only stakes.", "Read the cards, choose actions, and improve your table decisions.", "Builds probability and decision-making; use fictional examples only."),
      module("PacinDojo", "Card Table", "Card and board drills for practice.", "Choose a drill, follow the prompt, and repeat until confident.", "Builds focus and recall; use for short skills practice."),
      module("PacinSolitaire", "Card Table", "Classic solo card stacking.", "Tap or drag cards, build suit piles, and clear the table.", "Builds sequencing and patience; use for independent quiet work."),
      module("PacinGin", "Card Table", "Compact rummy-style card play.", "Build sets and runs, manage your hand, and finish efficiently.", "Builds grouping and planning; use for pattern and probability."),
      module("PacinSpades", "Card Table", "Partnership trick-play practice.", "Bid carefully, play tricks, and coordinate the hand strategy.", "Builds probability and communication; use without real stakes."),
      module("PacinCantina", "Card Table", "Italian-style trick-play variants.", "Choose a variant, play cards, and track the round outcome.", "Builds comparison and planning; use for rules and probability."),
      module("PacinJack", "Card Table", "Blackjack-style play using play chips only.", "Choose hit or stand, manage the hand, and compare totals.", "Builds probability awareness; no real money or purchases."),
      module("PacinKing", "Card Table", "Texas Hold’em-style table with play chips.", "Review community cards, choose actions, and manage a hand.", "Builds probability and decision skills; no real money or prizes."),
      module("PacinJong", "Card Table", "Tile layouts and multi-player table variants.", "Match or sequence tiles, follow the table rules, and finish the layout.", "Builds visual memory and planning; use for pattern practice."),
      module("PacinPatch", "Life & Wellness", "A truth-grid completion game.", "Tap the correct cells, complete the grid, and review your result.", "Builds attention and persistence; use for short focus sessions."),
      module("PacinPets", "Life & Wellness", "Pet-themed care and choice activities.", "Choose an activity, make caring decisions, and review progress.", "Builds empathy and routine thinking; use for responsibility discussions."),
      module("PacinRally", "Life & Wellness", "Character-led response and accuracy rounds.", "Read the prompt, choose the answer, and advance through levels.", "Builds attention and recall; use for confidence-building practice."),
      module("PacinYard", "Life & Wellness", "A yard and garden planning activity.", "Choose tasks, arrange the space, and build a simple routine.", "Builds planning and sequencing; use for nature and home tasks."),
      module("PacinFlow", "Life & Wellness", "A calm flow-focused activity.", "Follow the visual flow, complete each step, and keep a steady pace.", "Supports focus and self-regulation; use for transition time."),
      module("PacinPeople", "Life & Wellness", "People and relationship-themed choices.", "Review a situation, choose a response, and reflect on the outcome.", "Builds perspective-taking; use for social-emotional discussion."),
      module("PacinPulse", "Life & Wellness", "Pulse and rhythm awareness exercises.", "Follow the prompts, track the rhythm, and complete the session.", "Builds attention to timing; use as a calm movement break."),
      module("PacinBreathe", "Life & Wellness", "Guided breathing and calming practice.", "Follow the visual pace, breathe slowly, and finish the short session.", "Supports self-regulation; use before tests or transitions."),
      module("PacinGarden", "Life & Wellness", "Garden-themed planning and care play.", "Choose tasks, arrange care steps, and grow a simple plan.", "Builds sequencing and care habits; use for environmental lessons."),
      module("PacinFIT", "Life & Wellness", "Simple fitness and movement prompts.", "Choose a movement, follow the prompt, and review your session.", "Supports body awareness; use for safe movement breaks."),
      module("PacinPeace", "Life & Wellness", "A quiet reflection and calm activity.", "Choose a peaceful prompt, pause, and complete the short exercise.", "Supports reflection; use for settling and classroom transitions."),
      module("PacinGyro", "Life & Wellness", "Gyro-themed balance and movement practice.", "Follow the movement cue and keep control through each step.", "Builds coordination; use for brief physical breaks."),
      module("PacinRoots", "Life & Wellness", "Word-and-roots puzzles that grow language connections.", "Read a root, build related words, and grow the word family.", "Builds vocabulary and morphology; use in language lessons."),
    ],
  },
  {
    title: "Create, Track & Build",
    intro: "Writing, making, tracking, recording, and practical creative work.",
    modules: [
      module("PacinDoodle", "Mind & Puzzle · Workshop / Create", "A drawing pad for sketches and simple animation.", "Choose a colour, draw on the canvas, and save or animate your work.", "Builds creativity and fine-motor practice; use for visual projects."),
      module("PacinTrack", "Workshop / Create", "A daily workspace for money, habits, mileage, and projects.", "Create a record, update its value, and review progress over time.", "Builds organisation and reflection; use for real-world tracking."),
      module("PacinWave", "Workshop / Create", "A voice and rhythm workspace.", "Layer a voice or rhythm idea, adjust the parts, and review the result.", "Supports expression and sequencing; use for audio-project planning."),
      module("PacinProcessor", "Workshop / Create", "A structured text-processing workspace.", "Write text, edit it with tools, and organise the finished result.", "Builds drafting and revision; use for writing workshops."),
      module("PacinVault", "Workshop / Create", "A private workspace for keeping saved material.", "Open a saved item, review it, and organise your personal collection.", "Builds information organisation; use for portfolio routines."),
      module("PacinLog", "Workshop / Create", "A simple log for recording events and notes.", "Add an entry, update details, and review the running record.", "Builds documentation habits; use for observation journals."),
      module("PacinChain", "Workshop / Create", "A linked-sequence builder for connected ideas.", "Add steps, connect them, and review how the chain works.", "Builds systems thinking; use for process mapping."),
      module("PacinGari", "Workshop / Create", "A guided workspace for building a small idea.", "Choose a starting point, add parts, and review the completed result.", "Builds planning and iteration; use for project starters."),
      module("PacinMemo", "Workshop / Create", "A note vault with categories and saved entries.", "Write a note, choose a category, and filter or revisit it later.", "Builds organisation and reflection; use for journals or exit tickets."),
      module("PacinScribe", "Workshop / Create", "Writing Practice for letters, numbers, and text.", "Follow the guide, trace or write, and repeat at your own speed.", "Builds handwriting and fine-motor skills; use for literacy practice."),
      module("PacinGear", "Workshop / Create", "A practical workspace for gear and setup ideas.", "Choose an item, organise the setup, and review what is needed.", "Builds planning and categorisation; use for project preparation."),
      module("PacinDoll", "Workshop / Create", "A character and styling workspace.", "Choose parts, arrange the character, and save the finished design.", "Builds creativity and visual sequencing; use for design prompts."),
      module("PacinCar", "Workshop / Create", "A car-themed build and configuration workspace.", "Choose parts, adjust the setup, and review the finished build.", "Builds systems thinking; use for design and engineering prompts."),
      module("PacinProduction", "Workshop / Create", "A storyboard PageMaker for scenes, panels, and exports.", "Create pages, add panels and notes, place images, reorder scenes, and export work.", "Builds visual planning and communication; use for storyboarding lessons."),
    ],
  },
];

const CATEGORY_ORDER = ["Arcade", "Boardroom", "Mind & Puzzle", "Card Table", "Life & Wellness", "Workshop / Create"] as const;
const CATEGORY_INTROS: Record<string, string> = {
  Arcade: "Fast sessions for timing, movement, reaction, and playful control.",
  Boardroom: "Strategy boards, planning, deduction, and turn-based decisions.",
  "Mind & Puzzle": "Recall, words, numbers, patterns, and focused thinking.",
  "Card Table": "Solo and table games using play-only cards, tiles, and chips.",
  "Life & Wellness": "Calm routines, movement, reflection, and everyday wellbeing.",
  "Workshop / Create": "Writing, tracking, recording, making, saving, and building.",
};

function primaryCategory(item: GuideModule) {
  if (item.category.includes("Workshop")) return "Workshop / Create";
  return item.category.split(" · ")[0];
}

function categoriesFor(item: GuideModule) {
  const categories: string[] = [];
  if (item.category.includes("Mind & Puzzle")) categories.push("Mind & Puzzle");
  if (item.category.includes("Workshop")) categories.push("Workshop / Create");
  if (categories.length === 0) categories.push(primaryCategory(item));
  return categories;
}

function audienceLines(item: GuideModule) {
  return [
    `FOR PARENTS: Safe, family-friendly activity; no chat, purchases, or public sharing; suitable for supervised age-fit use.`,
    `FOR EDUCATORS: ${item.skill}`,
    `FOR OPERATORS: Open ${item.name} for a focused five-minute activity with a clear result.`,
    `FOR EXPERIENCED OPERATORS: Easy on eyes and hands, no rush, and plain language for grown folks.`,
    `FOR SPONSORS / ADVERTISERS: Operators use ${item.name} in short focused sessions; marquee tier: Tier 2 Category.`,
    `FOR CAREGIVERS: Offer ${item.name} as a calm, optional activity with breaks and support when needed.`,
    `FOR DEVELOPERS: Keep ${item.name} lightweight, touch-friendly, save-safe, and clear about local-only interaction.`,
    `FOR THERAPISTS: Use ${item.name} as an optional engagement prompt, never as diagnosis or treatment.`,
    `FOR COMMUNITY: ${item.name} supports welcoming, respectful, low-pressure participation without public sharing.`,
  ];
}

const PDF_FILE_NAME = "PacinPlay-Module-Guide-70.pdf";

function pdfEscape(value: string) {
  return value
    .replace(/[–—]/g, "-")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapPdfText(value: string, maxCharacters = 92) {
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxCharacters && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function buildOfficialGuidePdf() {
  const content: Array<{ text: string; size: number; gapAfter?: number }> = [
    { text: "PacinPlay - Module Guide - PacinGuy Universe", size: 16, gapAfter: 5 },
    { text: "Operator Access - 70 Modules - Ry, PacinGuy", size: 10, gapAfter: 12 },
  ];
  for (const category of CATEGORY_ORDER) {
    content.push({ text: category, size: 13, gapAfter: 3 });
    content.push({ text: CATEGORY_INTROS[category], size: 9, gapAfter: 7 });
    for (const item of GUIDE_GROUPS.flatMap(group => group.modules).filter(moduleItem => categoriesFor(moduleItem).includes(category))) {
      content.push({ text: item.name, size: 11, gapAfter: 2 });
      content.push({ text: `${item.category} · ${item.what}`, size: 9 });
      content.push({ text: `Description: ${item.use}`, size: 9 });
      for (const line of audienceLines(item)) content.push({ text: line, size: 9 });
      content.push({ text: "", size: 4, gapAfter: 5 });
    }
  }

  const pages: string[][] = [];
  let page: string[] = [];
  let usedLines = 0;
  const startPage = () => { page = []; usedLines = 0; };
  const addLine = (line: string, size: number, gapAfter = 0) => {
    const wrapped = line ? wrapPdfText(line) : [""];
    const needed = wrapped.length + gapAfter;
    if (usedLines + needed > 61 && page.length) {
      pages.push(page);
      startPage();
    }
    for (const part of wrapped) {
      page.push(`${size}|${part}`);
      usedLines += 1;
    }
    for (let i = 0; i < gapAfter; i += 1) {
      page.push("4|");
      usedLines += 1;
    }
  };
  startPage();
  for (const item of content) addLine(item.text, item.size, item.gapAfter || 0);
  if (page.length) pages.push(page);

  const objects: string[] = [];
  const addObject = (value: string) => { objects.push(value); return objects.length; };
  const catalogId = addObject("");
  const pagesId = addObject("");
  const fontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const pageIds: number[] = [];
  const streamFor = (pageLines: string[]) => {
    const commands = ["BT", "/F1 9 Tf", "40 750 Td"];
    for (const encoded of pageLines) {
      const [sizeText, text] = encoded.split("|", 2);
      const size = Number(sizeText) || 9;
      commands.push(`\n/F1 ${size} Tf`);
      if (text) commands.push(`(${pdfEscape(text)}) Tj`);
      commands.push("0 -11 Td");
    }
    commands.push("ET");
    return commands.join("\n");
  };
  for (const pageLines of pages) {
    const footer = "PacinPlay - PacinGuy Universe - pacinplay.com";
    const stream = `${streamFor(pageLines)}\nBT\n/F1 8 Tf\n40 24 Td\n(${pdfEscape(footer)}) Tj\nET`;
    const streamId = addObject(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    pageIds.push(addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${streamId} 0 R >>`));
  }
  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index < offsets.length; index += 1) pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

function downloadOfficialGuide() {
  const url = URL.createObjectURL(buildOfficialGuidePdf());
  const link = document.createElement("a");
  link.href = url;
  link.download = PDF_FILE_NAME;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function ModuleCard({ item }: { item: GuideModule }) {
  const lines = audienceLines(item);
  const readText = [item.name, item.category, item.what, item.use, ...lines].join(". ");
  return (
    <article className="module-guide-card">
      <h3>{item.name}</h3>
      <ReadAloudControls text={readText} label="Read This Module" compact />
      <p className="module-guide-category">{item.category} · {item.what}</p>
      <p><strong>Description:</strong> {item.use}</p>
      {lines.map(line => { const [label, ...rest] = line.split(": "); return <p key={label}><strong>{label}:</strong> {rest.join(": ")}</p>; })}
    </article>
  );
}

export default function ModuleGuide() {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [openCategories, setOpenCategories] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("pacinplay:module-guide-open") || "null");
      return Array.isArray(saved) ? saved : [CATEGORY_ORDER[0]];
    } catch { return [CATEGORY_ORDER[0]]; }
  });
  const allModules = GUIDE_GROUPS.flatMap(group => group.modules);
  const total = CATEGORY_ORDER.reduce((sum, category) => sum + allModules.filter(item => categoriesFor(item).includes(category)).length, 0);
  const groups = useMemo(() => CATEGORY_ORDER.map(category => ({
    title: category,
    intro: CATEGORY_INTROS[category],
    modules: allModules.filter(item => categoriesFor(item).includes(category) && (
      categoryFilter === "all" || category === categoryFilter
    ) && (!query.trim() || `${categoriesFor(item).join(" ")} ${item.name} ${item.category} ${item.what} ${item.use}`.toLowerCase().includes(query.trim().toLowerCase()))),
  })).filter(group => group.modules.length > 0), [categoryFilter, query]);
  const persistOpen = (next: string[]) => {
    setOpenCategories(next);
    window.localStorage.setItem("pacinplay:module-guide-open", JSON.stringify(next));
  };
  const toggleCategory = (category: string) => persistOpen(openCategories.includes(category) ? openCategories.filter(item => item !== category) : [...openCategories, category]);
  const expandAll = () => persistOpen([...CATEGORY_ORDER]);
  const collapseAll = () => persistOpen([]);
  return (
    <main className="module-guide-page">
      <header className="module-guide-header">
        <button type="button" onClick={() => navigate("/")}><ArrowLeft size={17} /> Back to PacinPlay</button>
        <div className="module-guide-title"><BookOpen size={26} /><div><span>REFERENCE</span><h1>Module Guide</h1></div></div>
        <p>{total} modules in the PacinGuy Universe · PacinPlay is operator access hosted by Ry.</p>
        <div className="module-guide-controls">
          <label className="module-guide-search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search module or group" aria-label="Search module or group" /></label>
          <select value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)} aria-label="Filter by category">
            <option value="all">All categories</option>
            {CATEGORY_ORDER.map(category => <option key={category} value={category}>{category}</option>)}
          </select>
          <button type="button" onClick={expandAll}>Expand All</button>
          <button type="button" onClick={collapseAll}>Collapse All</button>
          <button type="button" onClick={() => window.print()}><Printer size={15} /> Export PDF / Print</button>
          <button type="button" onClick={downloadOfficialGuide}><Download size={15} /> Download Official Guide PDF</button>
        </div>
      </header>
      <div className="module-guide-groups">
        {groups.map(group => (
          <section key={group.title} className="module-guide-group">
            <div className="module-guide-group-heading-row">
              <button type="button" className="module-guide-group-heading" onClick={() => toggleCategory(group.title)} aria-expanded={openCategories.includes(group.title)}><div><span>CATEGORY</span><h2>{group.title}</h2><p>{group.intro} ({group.modules.length})</p></div>{openCategories.includes(group.title) ? <ChevronDown size={22} aria-hidden="true" /> : <ChevronRight size={22} aria-hidden="true" />}</button>
              <ReadAloudControls text={[group.title, group.intro, ...group.modules.flatMap(item => [item.name, item.what, item.use])].join(". ")} label="Read This Section" compact />
            </div>
            {openCategories.includes(group.title) && <div className="module-guide-grid">{group.modules.map((item, index) => <ModuleCard key={`${group.title}-${item.name}-${index}`} item={item} />)}</div>}
          </section>
        ))}
      </div>
    </main>
  );
}
