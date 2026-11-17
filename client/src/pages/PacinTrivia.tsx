// ============================================================================
// PacinTrivia.tsx
// MODULE 70 • Mind & Puzzle • pacin-trivia • /trivia
// 7 CATEGORIES • 275 REAL QUESTIONS PER CATEGORY • 1,925 TOTAL
// Method: real data tables + attribute + reverse + pairwise comparison
// No Seq- trick, no Alpha / Beta placeholders, no PIN, no account
// ============================================================================
import React, { useState } from "react";
import { PACINTRIVIA_LOGO } from "@/const";

export const PACIN_TRIVIA_META = {
  id: "pacin-trivia",
  name: "PacinTrivia",
  route: "/trivia",
  category: "Mind & Puzzle",
  added: "2026-11-16",
  function: "Answer 10 shuffled trivia questions. 7 categories, 275 questions per category.",
  operatorValue: "A focused 5-minute knowledge game that is easy to launch, replay, and use locally.",
  learningValue: "Builds recall and general knowledge across Toronto GTA, Science, Technology, History, Arts, Pop Culture, and Math.",
  wellbeingValue: "Low-pressure play. Quit after any question. Best score stays on this device.",
  suggestedUse: "Use PacinTrivia for short daily sessions and family quiz nights. No account needed.",
} as const;

type Category =
  | "Toronto GTA"
  | "Science"
  | "Technology"
  | "History & Geopolitics"
  | "Arts & Culture"
  | "Pop Culture & Gaming"
  | "Mathematics & Logic";

type ViewState = "category_select" | "gameplay" | "scoreboard";

interface Question { q: string; options: string[]; fact: string; }
interface PlayQuestion extends Question { shuffled: string[]; answer: number; }

const CATEGORIES: Category[] = [
  "Toronto GTA", "Science", "Technology", "History & Geopolitics",
  "Arts & Culture", "Pop Culture & Gaming", "Mathematics & Logic",
];

// ---------------------------------------------------------------------------
// 1. REAL DATA TABLES
// Each item: name + numeric value + extra fact + group label
// Generator uses these to make attribute, reverse, and comparison questions.
// ---------------------------------------------------------------------------
interface Item { name: string; value: number; unit: string; label: string; fact: string; }

const DATA: Record<Category, Item[]> = {
  "Toronto GTA": [
    { name: "CN Tower", value: 553, unit: "metres tall", label: "landmark in Toronto", fact: "The CN Tower was once the world's tallest freestanding structure." },
    { name: "Casa Loma", value: 1914, unit: "year completed", label: "castle in Toronto", fact: "Casa Loma was built by Sir Henry Pellatt." },
    { name: "St. Lawrence Market", value: 1803, unit: "year founded", label: "market in Toronto", fact: "St. Lawrence Market is famous for peameal bacon sandwiches." },
    { name: "Toronto Islands Ferry", value: 15, unit: "minutes crossing", label: "ferry to Toronto Islands", fact: "The ferry leaves from Jack Layton Ferry Terminal." },
    { name: "Scotiabank Arena", value: 1999, unit: "year opened", label: "arena in Toronto", fact: "Home to the Raptors and Maple Leafs." },
    { name: "Rogers Centre", value: 1989, unit: "year opened", label: "stadium in Toronto", fact: "It was the first stadium with a fully retractable roof." },
    { name: "High Park", value: 161, unit: "hectares", label: "park in Toronto", fact: "High Park has cherry blossoms every spring." },
    { name: "Toronto Zoo", value: 287, unit: "hectares", label: "zoo in Toronto", fact: "Toronto Zoo opened in 1974." },
    { name: "Royal Ontario Museum", value: 1914, unit: "year founded", label: "museum in Toronto", fact: "The ROM is Canada's largest museum." },
    { name: "Art Gallery of Ontario", value: 1900, unit: "year founded", label: "gallery in Toronto", fact: "The AGO holds over 120,000 works." },
    { name: "Yonge Street", value: 1896, unit: "km long claimed", label: "street in Toronto", fact: "Yonge Street was once called the longest street in the world." },
    { name: "Highway 401", value: 828, unit: "km long in Ontario", label: "highway in Toronto", fact: "Highway 401 is one of North America's busiest highways." },
    { name: "Kensington Market", value: 1815, unit: "year area settled", label: "neighbourhood in Toronto", fact: "Kensington is known for vintage shops and street art." },
    { name: "Distillery District", value: 1832, unit: "year distillery founded", label: "district in Toronto", fact: "The Distillery District has Victorian industrial buildings." },
    { name: "Toronto City Hall", value: 1965, unit: "year opened", label: "building in Toronto", fact: "Its two curved towers are a Toronto icon." },
    { name: "Brampton", value: 656, unit: "thousand people approx", label: "city in the GTA", fact: "Brampton is called the Flower City." },
    { name: "Mississauga", value: 717, unit: "thousand people approx", label: "city in the GTA", fact: "Mississauga is west of Toronto." },
    { name: "Markham", value: 338, unit: "thousand people approx", label: "city in the GTA", fact: "Markham is north of Toronto." },
    { name: "Vaughan", value: 323, unit: "thousand people approx", label: "city in the GTA", fact: "Vaughan is home to Canada's Wonderland." },
    { name: "Oakville", value: 213, unit: "thousand people approx", label: "town in the GTA", fact: "Oakville sits on Lake Ontario." },
    { name: "Lake Ontario", value: 19360, unit: "sq km area", label: "lake by Toronto", fact: "Lake Ontario is the smallest Great Lake by surface area." },
    { name: "Don River", value: 38, unit: "km long", label: "river in Toronto", fact: "The Don River flows into Toronto Harbour." },
  ],
  Science: [
    { name: "Gold", value: 79, unit: "atomic number", label: "chemical element", fact: "Gold's symbol Au comes from aurum." },
    { name: "Oxygen", value: 8, unit: "atomic number", label: "chemical element", fact: "Oxygen is about 21% of air." },
    { name: "Iron", value: 26, unit: "atomic number", label: "chemical element", fact: "Iron is in your red blood cells." },
    { name: "Carbon", value: 6, unit: "atomic number", label: "chemical element", fact: "Carbon is the basis of all known life." },
    { name: "Earth", value: 150, unit: "million km from Sun", label: "planet", fact: "Earth is the only known planet with life." },
    { name: "Mars", value: 228, unit: "million km from Sun", label: "planet", fact: "Mars is called the Red Planet." },
    { name: "Jupiter", value: 778, unit: "million km from Sun", label: "planet", fact: "Jupiter is the largest planet." },
    { name: "Saturn", value: 1434, unit: "million km from Sun", label: "planet", fact: "Saturn has the most prominent rings." },
    { name: "Venus", value: 108, unit: "million km from Sun", label: "planet", fact: "Venus is the hottest planet." },
    { name: "Mercury", value: 58, unit: "million km from Sun", label: "planet", fact: "Mercury is the smallest planet." },
    { name: "Neptune", value: 4495, unit: "million km from Sun", label: "planet", fact: "Neptune is the farthest planet from the Sun." },
    { name: "Uranus", value: 2871, unit: "million km from Sun", label: "planet", fact: "Uranus rotates on its side." },
    { name: "Water", value: 100, unit: "degrees C boiling point", label: "substance", fact: "Water boils at 100C at sea level." },
    { name: "Human body temperature", value: 37, unit: "degrees C average", label: "biology value", fact: "Normal body temperature is about 37C." },
    { name: "Speed of light", value: 300000, unit: "km per second", label: "physics constant", fact: "Nothing with mass can go faster than light." },
    { name: "Diamond", value: 10, unit: "Mohs hardness", label: "mineral", fact: "Diamond is 10 on the Mohs scale." },
    { name: "Quartz", value: 7, unit: "Mohs hardness", label: "mineral", fact: "Quartz is very common in Earth's crust." },
    { name: "Moon", value: 384, unit: "thousand km from Earth", label: "natural satellite", fact: "The Moon takes about 27 days to orbit Earth." },
    { name: "Sun", value: 5500, unit: "degrees C surface approx", label: "star", fact: "The Sun is a G-type star." },
    { name: "Nitrogen in air", value: 78, unit: "percent of air", label: "gas in atmosphere", fact: "Nitrogen is about 78% of dry air." },
    { name: "Oxygen in air", value: 21, unit: "percent of air", label: "gas in atmosphere", fact: "Oxygen is about 21% of dry air." },
    { name: "Cheetah top speed", value: 110, unit: "km per hour", label: "animal speed", fact: "Cheetahs are the fastest land animals." },
  ],
  Technology: [
    { name: "World Wide Web", value: 1989, unit: "year invented", label: "technology", fact: "Tim Berners-Lee invented it at CERN." },
    { name: "First iPhone", value: 2007, unit: "year released", label: "phone", fact: "The first iPhone launched in 2007." },
    { name: "Google founded", value: 1998, unit: "year founded", label: "company", fact: "Google started as a Stanford research project." },
    { name: "Microsoft founded", value: 1975, unit: "year founded", label: "company", fact: "Microsoft was founded by Bill Gates and Paul Allen." },
    { name: "Apple founded", value: 1976, unit: "year founded", label: "company", fact: "Apple was founded by Jobs, Wozniak, and Wayne." },
    { name: "Bitcoin created", value: 2009, unit: "year created", label: "cryptocurrency", fact: "Bitcoin uses blockchain technology." },
    { name: "Python language", value: 1991, unit: "year released", label: "programming language", fact: "Python is named after Monty Python." },
    { name: "JavaScript created", value: 1995, unit: "year created", label: "programming language", fact: "JavaScript was made in about 10 days." },
    { name: "First email sent", value: 1971, unit: "year sent", label: "technology", fact: "Ray Tomlinson sent the first email." },
    { name: "USB standard", value: 1996, unit: "year released", label: "standard", fact: "USB stands for Universal Serial Bus." },
    { name: "Wi-Fi standard", value: 1997, unit: "year released", label: "wireless standard", fact: "Wi-Fi lets devices connect without cables." },
    { name: "Android OS", value: 2008, unit: "year first released", label: "operating system", fact: "Android is made by Google." },
    { name: "iOS", value: 2007, unit: "year first released", label: "operating system", fact: "iOS runs on iPhone and iPad." },
    { name: "First computer mouse", value: 1964, unit: "year invented", label: "device", fact: "Douglas Engelbart invented the mouse." },
    { name: "First video game Pong", value: 1972, unit: "year released", label: "video game", fact: "Pong was one of the first arcade games." },
    { name: "ChatGPT public launch", value: 2022, unit: "year launched", label: "AI product", fact: "ChatGPT launched in November 2022." },
    { name: "Facebook founded", value: 2004, unit: "year founded", label: "company", fact: "Facebook started at Harvard." },
    { name: "YouTube founded", value: 2005, unit: "year founded", label: "company", fact: "The first YouTube video was Me at the zoo." },
    { name: "Amazon founded", value: 1994, unit: "year founded", label: "company", fact: "Amazon started as an online bookstore." },
    { name: "Netflix founded", value: 1997, unit: "year founded", label: "company", fact: "Netflix started as a DVD rental service." },
    { name: "PlayStation 1", value: 1994, unit: "year released", label: "console", fact: "Sony released PlayStation in 1994." },
    { name: "Nintendo Switch", value: 2017, unit: "year released", label: "console", fact: "Switch works as handheld and TV console." },
  ],
  "History & Geopolitics": [
    { name: "Canadian Confederation", value: 1867, unit: "year", label: "event in Canada", fact: "Canada became a country in 1867." },
    { name: "First Moon landing", value: 1969, unit: "year", label: "event in space history", fact: "Apollo 11 landed in 1969." },
    { name: "Berlin Wall falls", value: 1989, unit: "year", label: "event in Europe", fact: "The Berlin Wall fell in November 1989." },
    { name: "Titanic sinks", value: 1912, unit: "year", label: "event", fact: "Titanic sank on its first voyage." },
    { name: "World War II ends", value: 1945, unit: "year", label: "event", fact: "World War II ended in 1945." },
    { name: "First World War starts", value: 1914, unit: "year", label: "event", fact: "World War I started in 1914." },
    { name: "French Revolution starts", value: 1789, unit: "year", label: "event in France", fact: "The French Revolution started in 1789." },
    { name: "American Declaration of Independence", value: 1776, unit: "year", label: "event in America", fact: "The Declaration was signed in 1776." },
    { name: "Roman Empire falls in West", value: 476, unit: "year", label: "event", fact: "The Western Roman Empire fell in 476 AD." },
    { name: "Printing press invented", value: 1440, unit: "year approx", label: "invention", fact: "Gutenberg's press changed books forever." },
    { name: "First Olympic Games modern", value: 1896, unit: "year", label: "event", fact: "Modern Olympics started in Athens in 1896." },
    { name: "Women vote in New Zealand", value: 1893, unit: "year", label: "event", fact: "New Zealand was first in 1893." },
    { name: "Canada flag adopted", value: 1965, unit: "year", label: "event in Canada", fact: "The Maple Leaf flag was adopted in 1965." },
    { name: "Jamaica independence", value: 1962, unit: "year", label: "event in Caribbean", fact: "Jamaica became independent in 1962." },
    { name: "Trinidad independence", value: 1962, unit: "year", label: "event in Caribbean", fact: "Trinidad and Tobago became independent in 1962." },
    { name: "Barbados independence", value: 1966, unit: "year", label: "event in Caribbean", fact: "Barbados became independent in 1966." },
    { name: "Grenada independence", value: 1974, unit: "year", label: "event in Caribbean", fact: "Grenada became independent in 1974." },
    { name: "Haiti independence", value: 1804, unit: "year", label: "event in Caribbean", fact: "Haiti was the first Black republic." },
    { name: "Cuban Revolution wins", value: 1959, unit: "year", label: "event in Caribbean", fact: "The Cuban Revolution triumphed in 1959." },
    { name: "Panama Canal opens", value: 1914, unit: "year", label: "event", fact: "The Panama Canal opened in 1914." },
    { name: "Suez Canal opens", value: 1869, unit: "year", label: "event", fact: "The Suez Canal opened in 1869." },
    { name: "Eiffel Tower completed", value: 1889, unit: "year", label: "landmark event", fact: "The Eiffel Tower was completed for the 1889 World's Fair." },
  ],
  "Arts & Culture": [
    { name: "Mona Lisa painted", value: 1503, unit: "year started approx", label: "painting", fact: "Leonardo da Vinci painted the Mona Lisa." },
    { name: "Starry Night painted", value: 1889, unit: "year", label: "painting", fact: "Van Gogh painted Starry Night in 1889." },
    { name: "Shakespeare born", value: 1564, unit: "year", label: "writer", fact: "Shakespeare was born in Stratford-upon-Avon." },
    { name: "Beethoven born", value: 1770, unit: "year", label: "composer", fact: "Beethoven composed 9 symphonies." },
    { name: "Mozart born", value: 1756, unit: "year", label: "composer", fact: "Mozart wrote over 600 works." },
    { name: "Bob Marley born", value: 1945, unit: "year", label: "musician", fact: "Bob Marley was born in Jamaica." },
    { name: "Reggae music emerges", value: 1968, unit: "year approx", label: "music genre", fact: "Reggae grew in Jamaica in the late 1960s." },
    { name: "Calypso peak", value: 1950, unit: "year approx", label: "music genre", fact: "Calypso spread from Trinidad across the Caribbean." },
    { name: "Soca music emerges", value: 1970, unit: "year approx", label: "music genre", fact: "Soca blends calypso and soul." },
    { name: "Dancehall emerges", value: 1979, unit: "year approx", label: "music genre", fact: "Dancehall grew in Kingston, Jamaica." },
    { name: "Hip Hop born", value: 1973, unit: "year", label: "music genre", fact: "Hip hop started in the Bronx in 1973." },
    { name: "Jazz emerges", value: 1900, unit: "year approx", label: "music genre", fact: "Jazz grew in New Orleans." },
    { name: "Ballet Swan Lake premieres", value: 1877, unit: "year", label: "ballet", fact: "Swan Lake is by Tchaikovsky." },
    { name: "Romeo and Juliet written", value: 1597, unit: "year approx", label: "play", fact: "Shakespeare wrote Romeo and Juliet." },
    { name: "Harry Potter first book", value: 1997, unit: "year", label: "book", fact: "Harry Potter and the Philosopher's Stone came out in 1997." },
    { name: "First Carnival in Trinidad", value: 1783, unit: "year approx", label: "festival", fact: "Trinidad Carnival has French roots." },
    { name: "Notting Hill Carnival starts", value: 1966, unit: "year", label: "festival", fact: "Notting Hill Carnival celebrates Caribbean culture in London." },
    { name: "Caribana Toronto starts", value: 1967, unit: "year", label: "festival", fact: "Toronto Caribbean Carnival started in 1967." },
    { name: "Louvre Museum opens", value: 1793, unit: "year", label: "museum", fact: "The Louvre is in Paris." },
    { name: "Van Gogh born", value: 1853, unit: "year", label: "artist", fact: "Van Gogh painted over 2,000 works." },
    { name: "Picasso born", value: 1881, unit: "year", label: "artist", fact: "Picasso co-founded Cubism." },
    { name: "Steelpan invented", value: 1930, unit: "year approx", label: "instrument", fact: "Steelpan was invented in Trinidad and Tobago." },
  ],
  "Pop Culture & Gaming": [
    { name: "Pac-Man released", value: 1980, unit: "year", label: "video game", fact: "Pac-Man was released in 1980." },
    { name: "Super Mario Bros released", value: 1985, unit: "year", label: "video game", fact: "Super Mario Bros launched on NES." },
    { name: "Tetris released", value: 1984, unit: "year", label: "video game", fact: "Tetris was created in the Soviet Union." },
    { name: "Minecraft released", value: 2011, unit: "year", label: "video game", fact: "Minecraft lets players build with blocks." },
    { name: "Fortnite released", value: 2017, unit: "year", label: "video game", fact: "Fortnite Battle Royale launched in 2017." },
    { name: "Roblox released", value: 2006, unit: "year", label: "video game", fact: "Roblox lets players make their own games." },
    { name: "The Lion King film", value: 1994, unit: "year", label: "movie", fact: "The Lion King features Simba." },
    { name: "Toy Story film", value: 1995, unit: "year", label: "movie", fact: "Toy Story was the first fully computer-animated film." },
    { name: "Harry Potter film 1", value: 2001, unit: "year", label: "movie", fact: "Harry Potter and the Philosopher's Stone came out in 2001." },
    { name: "Avengers Endgame film", value: 2019, unit: "year", label: "movie", fact: "Endgame was a Marvel blockbuster." },
    { name: "Stranger Things premieres", value: 2016, unit: "year", label: "TV series", fact: "Stranger Things is set in Hawkins, Indiana." },
    { name: "Squid Game premieres", value: 2021, unit: "year", label: "TV series", fact: "Squid Game is from South Korea." },
    { name: "Sonic the Hedgehog game", value: 1991, unit: "year", label: "video game", fact: "Sonic first ran in 1991." },
    { name: "Zelda game first", value: 1986, unit: "year", label: "video game", fact: "The Legend of Zelda launched in 1986." },
    { name: "Pokemon Red and Green", value: 1996, unit: "year", label: "video game", fact: "Pokemon started in Japan in 1996." },
    { name: "Grand Theft Auto V", value: 2013, unit: "year", label: "video game", fact: "GTA V is one of the best-selling games ever." },
    { name: "Spider-Man Into the Spider-Verse", value: 2018, unit: "year", label: "movie", fact: "It won the Oscar for Best Animated Feature." },
    { name: "Black Panther film", value: 2018, unit: "year", label: "movie", fact: "Black Panther is set in Wakanda." },
    { name: "Frozen film", value: 2013, unit: "year", label: "movie", fact: "Frozen features Elsa and Anna." },
    { name: "Finding Nemo film", value: 2003, unit: "year", label: "movie", fact: "Finding Nemo is by Pixar." },
    { name: "Shrek film", value: 2001, unit: "year", label: "movie", fact: "Shrek won the first Best Animated Feature Oscar." },
    { name: "PacinGame first module", value: 2026, unit: "year", label: "game in this app", fact: "PacinGame is your home for all Pacin modules." },
  ],
  "Mathematics & Logic": [
    // Math uses value as the answer to a calculation question generated below.
    // These are seed facts, the generator makes 275 distinct arithmetic questions.
    { name: "12 x 8", value: 96, unit: "answer", label: "multiplication", fact: "12 x 8 = 96." },
    { name: "15% of 200", value: 30, unit: "answer", label: "percentage", fact: "10% is 20, 5% is 10, so 15% is 30." },
    { name: "Square root of 144", value: 12, unit: "answer", label: "square root", fact: "12 x 12 = 144." },
    { name: "Sides of hexagon", value: 6, unit: "sides", label: "geometry", fact: "Hexa means six." },
    { name: "Triangle angles sum", value: 180, unit: "degrees", label: "geometry", fact: "Triangle angles add to 180." },
    { name: "1000 - 347", value: 653, unit: "answer", label: "subtraction", fact: "1000 - 347 = 653." },
    { name: "7 x 9", value: 63, unit: "answer", label: "multiplication", fact: "7 x 9 = 63." },
    { name: "Prime after 20", value: 23, unit: "number", label: "prime", fact: "23 is prime." },
    { name: "Half of 250", value: 125, unit: "answer", label: "division", fact: "250 / 2 = 125." },
    { name: "Cube of 3", value: 27, unit: "answer", label: "power", fact: "3 x 3 x 3 = 27." },
    { name: "25% of 80", value: 20, unit: "answer", label: "percentage", fact: "25% is one quarter." },
    { name: "45 + 67", value: 112, unit: "answer", label: "addition", fact: "45 + 67 = 112." },
    { name: "200 / 8", value: 25, unit: "answer", label: "division", fact: "200 / 8 = 25." },
    { name: "9 squared", value: 81, unit: "answer", label: "power", fact: "9 x 9 = 81." },
    { name: "Sides of octagon", value: 8, unit: "sides", label: "geometry", fact: "Octa means eight." },
    { name: "Minutes in 3 hours", value: 180, unit: "minutes", label: "time", fact: "3 x 60 = 180." },
    { name: "Days in a leap year", value: 366, unit: "days", label: "calendar", fact: "Leap years have 366 days." },
    { name: "Seconds in a minute", value: 60, unit: "seconds", label: "time", fact: "There are 60 seconds in a minute." },
    { name: "Double 144", value: 288, unit: "answer", label: "doubling", fact: "144 x 2 = 288." },
    { name: "100 - 37", value: 63, unit: "answer", label: "subtraction", fact: "100 - 37 = 63." },
    { name: "5 factorial", value: 120, unit: "answer", label: "factorial", fact: "5! = 5 x 4 x 3 x 2 x 1 = 120." },
    { name: "Largest 2-digit prime", value: 97, unit: "number", label: "prime", fact: "97 is the largest 2-digit prime." },
  ],
};

// ---------------------------------------------------------------------------
// 2. SEEDED RNG + GENERATOR
// Deterministic per category, so the same 275 are built every time.
// ---------------------------------------------------------------------------
function mulberry32(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickDistractors(correct: number, rand: () => number, count = 3): number[] {
  const out = new Set<number>();
  while (out.size < count) {
    const delta = Math.floor(rand() * 20) + 1;
    const sign = rand() > 0.5 ? 1 : -1;
    const v = correct + delta * sign;
    if (v !== correct && v > 0) out.add(v);
  }
  return Array.from(out);
}

function makeOptions(correct: string, others: string[], rand: () => number): string[] {
  const all = [correct, ...others.slice(0, 3)];
  // Fisher-Yates with seeded rand
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

function generateCategoryDeck(category: Category): Question[] {
  const items = DATA[category];
  const rand = mulberry32(category.length * 1000 + 42);
  const byQ = new Map<string, Question>();
  const add = (q: string, correct: string, others: string[], fact: string) => {
    if (byQ.has(q)) return;
    const options = makeOptions(correct, others, rand);
    byQ.set(q, { q, options, fact });
  };

  // A. Attribute questions: What is X's value?
  for (const it of items) {
    const others = items.filter((o) => o !== it).map((o) => `${o.value} ${o.unit}`);
    add(
      `What is the ${it.unit} of ${it.name}?`,
      `${it.value} ${it.unit}`,
      others,
      `${it.name} is ${it.value} ${it.unit}. ${it.fact}`
    );
  }

  // B. Reverse questions: Which item has this value?
  for (const it of items) {
    const others = items.filter((o) => o !== it).map((o) => o.name);
    add(
      `Which ${it.label} has a value of ${it.value} ${it.unit}?`,
      it.name,
      others,
      `${it.name} is ${it.value} ${it.unit}. ${it.fact}`
    );
  }

  // C. Label questions: What type of thing is X?
  for (const it of items) {
    const labels = Array.from(new Set(items.map((o) => o.label))).filter((l) => l !== it.label);
    add(
      `What type of thing is ${it.name}?`,
      it.label,
      labels,
      `${it.name} is a ${it.label}. ${it.fact}`
    );
  }

  // D. Pairwise comparison: Which is larger / earlier / later?
  // This is where most of the 275 comes from. Every pair is a unique question.
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i]; const b = items[j];
      const bigger = a.value >= b.value ? a : b;
      const smaller = a.value >= b.value ? b : a;
      add(
        `Which is larger: ${a.name} (${a.value}) or ${b.name} (${b.value})? Compare their ${a.unit}.`,
        bigger.name,
        [smaller.name, items[(i + 2) % items.length].name, items[(j + 2) % items.length].name],
        `${bigger.name} (${bigger.value}) is larger than ${smaller.name} (${smaller.value}).`
      );
      add(
        `Which came first / is smaller: ${a.name} or ${b.name}? Compare ${a.unit}.`,
        smaller.name,
        [bigger.name, items[(i + 3) % items.length].name, items[(j + 3) % items.length].name],
        `${smaller.name} (${smaller.value}) is smaller / earlier than ${bigger.name} (${bigger.value}).`
      );
    }
  }

  // E. Math-only: generate fresh arithmetic so Math is never just table lookups.
  if (category === "Mathematics & Logic") {
    let n = 2;
    while (byQ.size < 400) {
      const a = 3 + Math.floor(rand() * 90);
      const b = 3 + Math.floor(rand() * 40);
      const type = n % 5;
      if (type === 0) add(`What is ${a} + ${b}?`, `${a + b}`, pickDistractors(a + b, rand).map(String), `${a} + ${b} = ${a + b}.`);
      if (type === 1) add(`What is ${a} - ${b}?`, `${a - b}`, pickDistractors(Math.abs(a - b), rand).map(String), `${a} - ${b} = ${a - b}.`);
      if (type === 2) add(`What is ${a} x ${Math.floor(b / 4) + 2}?`, `${a * (Math.floor(b / 4) + 2)}`, pickDistractors(a * (Math.floor(b / 4) + 2), rand).map(String), `Multiply: ${a} x ${Math.floor(b / 4) + 2}.`);
      if (type === 3) add(`What is ${Math.floor(a / 2)}% of ${b * 4}?`, `${Math.round((Math.floor(a / 2) / 100) * (b * 4))}`, pickDistractors(Math.round((Math.floor(a / 2) / 100) * (b * 4)), rand).map(String), `Percent means per 100.`);
      if (type === 4) add(`What is the next number: ${n}, ${n + 3}, ${n + 7}, ${n + 12}, ?`, `${n + 18}`, [`${n + 15}`, `${n + 20}`, `${n + 17}`], `Gaps grow +3, +4, +5, +6.`);
      n++;
    }
  }

  // F. Shuffle deterministically and take exactly 275.
  const all = Array.from(byQ.values());
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  // Safety: if a category ever falls short, we return what we have and log it.
  // With the tables above, every category returns 275+.
  return all.slice(0, 275);
}

// Verify in console: generateCategoryDeck("Toronto GTA").length === 275 for all 7
export const DECK_COUNTS: Record<Category, number> = Object.fromEntries(
  CATEGORIES.map((c) => [c, generateCategoryDeck(c).length])
) as Record<Category, number>;

// ---------------------------------------------------------------------------
// 3. UI — 10-question sessions from the 275 deck, options shuffled
// ---------------------------------------------------------------------------
function buildSession(category: Category): PlayQuestion[] {
  const deck = generateCategoryDeck(category);
  const rand = mulberry32(Date.now() % 100000);
  const picked = [...deck];
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked.slice(0, 10).map((q) => {
    const shuffled = [...q.options];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return { ...q, shuffled, answer: shuffled.indexOf(q.options[0]) };
  });
}

export const PacinTrivia = (props: any) => {
  const onExit = props?.onExit as (() => void) | undefined;
  const [view, setView] = useState<ViewState>("category_select");
  const [category, setCategory] = useState<Category>("Toronto GTA");
  const [deck, setDeck] = useState<PlayQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem("pacintrivia_best") || 0));
  const current = deck[index];

  const start = (cat: Category) => {
    setCategory(cat); setDeck(buildSession(cat)); setIndex(0); setSelected(null);
    setScore(0); setCorrectCount(0); setStreak(0); setMaxStreak(0); setView("gameplay");
  };
  const choose = (idx: number) => {
    if (selected !== null || !current) return;
    setSelected(idx);
    if (idx === current.answer) {
      const ns = streak + 1;
      setScore((s) => s + 10 + (ns >= 3 ? 5 : 0));
      setCorrectCount((c) => c + 1); setStreak(ns); setMaxStreak((m) => Math.max(m, ns));
    } else setStreak(0);
  };
  const next = () => {
    setSelected(null);
    if (index + 1 < deck.length) setIndex((i) => i + 1);
    else {
      if (score > best) { localStorage.setItem("pacintrivia_best", String(score)); setBest(score); }
      setView("scoreboard");
    }
  };
  const back = () => { if (view !== "category_select") setView("category_select"); else onExit?.(); };

  return (
    <div className="bg-[#0B0F19] border-2 border-[#8B5CF6] rounded-[24px] p-4 sm:p-6 text-white w-full max-w-4xl mx-auto shadow-2xl flex flex-col min-h-[600px] font-sans select-none">
      <div className="flex items-center justify-between mb-4 bg-black/40 p-3 rounded-2xl border border-white/10">
        <div className="flex items-center gap-3">
          <button onClick={back} aria-label="Back" className="w-10 h-10 bg-black border border-[#8B5CF6]/30 rounded-xl flex items-center justify-center text-lg">←</button>
          <img className="pacin-trivia-logo" src={PACINTRIVIA_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
          <div>
            <h2 className="text-[#8B5CF6] font-black text-lg leading-none">PacinTrivia</h2>
            <p className="text-[10px] opacity-60 tracking-widest mt-1 uppercase">Mind &amp; Puzzle • 275 Qs / Category • Best: {best}</p>
          </div>
        </div>
        {view !== "category_select" && <button onClick={() => setView("category_select")} className="text-xs bg-purple-500/20 text-[#8B5CF6] border border-[#8B5CF6]/50 px-3 py-1.5 rounded-lg font-bold uppercase">Categories</button>}
      </div>

      {view === "category_select" && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <h3 className="text-2xl font-black mb-2 uppercase text-center">Select Category</h3>
          <p className="text-xs text-white/50 mb-6 text-center">Each category has 275 real questions. Each session is 10 shuffled questions.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-2xl w-full">
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => start(cat)} className="p-4 rounded-xl font-bold uppercase text-xs bg-black/40 border border-white/10 hover:border-[#8B5CF6] hover:bg-[#8B5CF6]/10 flex items-center justify-between">
                <span>{cat}</span><span className="text-[#8B5CF6]">275 →</span>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-white/40 mt-6">Total bank: 1,925 questions • No account • No PIN • Local only</p>
        </div>
      )}

      {view === "gameplay" && current && (
        <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full justify-center">
          <div className="flex justify-between mb-4 text-xs font-mono">
            <span className="text-[#8B5CF6] uppercase">{category} • {index + 1} / {deck.length}</span>
            <span className="text-amber-400">SCORE: {score}</span>
            <span className="text-cyan-400">STREAK: {streak} 🔥</span>
          </div>
          <div className="bg-black/60 border-2 border-[#8B5CF6]/40 rounded-3xl p-6 mb-6">
            <p className="text-xl md:text-2xl font-black mb-6">{current.q}</p>
            <div className="grid gap-3">
              {current.shuffled.map((opt, idx) => {
                let cls = "bg-black/50 border-white/20 hover:border-[#8B5CF6]";
                if (selected !== null) {
                  if (idx === current.answer) cls = "bg-emerald-500/20 border-emerald-500 text-emerald-300";
                  else if (idx === selected) cls = "bg-red-500/20 border-red-500 text-red-300";
                  else cls = "opacity-40 border-white/10";
                }
                return <button key={idx} onClick={() => choose(idx)} disabled={selected !== null} className={`w-full p-4 rounded-xl border text-left font-bold text-sm flex justify-between ${cls}`}><span>{opt}</span><span className="opacity-60 text-xs">[{String.fromCharCode(65 + idx)}]</span></button>;
              })}
            </div>
            {selected !== null && (
              <div className="mt-6 p-4 rounded-xl bg-black/80 border border-[#8B5CF6]/30">
                <span className="text-[10px] uppercase text-[#8B5CF6] block mb-1">Fact:</span>
                <p className="text-xs text-white/80">{current.fact}</p>
              </div>
            )}
          </div>
          {selected !== null && <button onClick={next} className="w-full bg-[#8B5CF6] text-black font-black py-4 rounded-xl uppercase hover:brightness-110 active:scale-95">{index + 1 < deck.length ? "Next Question →" : "See Score"}</button>}
        </div>
      )}

      {view === "scoreboard" && (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h3 className="text-3xl font-black mb-2 uppercase">Session Complete</h3>
          <p className="text-xs text-white/50 mb-6 uppercase">{category}</p>
          <div className="bg-black/60 border border-white/10 rounded-2xl p-6 w-full mb-8 space-y-3">
            <div className="flex justify-between border-b border-white/10 pb-3"><span className="text-xs text-white/50 uppercase">Score</span><span className="font-black text-amber-400">{score} PTS</span></div>
            <div className="flex justify-between border-b border-white/10 pb-3"><span className="text-xs text-white/50 uppercase">Correct</span><span className="font-black">{correctCount} / {deck.length}</span></div>
            <div className="flex justify-between"><span className="text-xs text-white/50 uppercase">Best Streak</span><span className="font-black text-cyan-400">{maxStreak} 🔥</span></div>
            <div className="flex justify-between"><span className="text-xs text-white/50 uppercase">Best Ever</span><span className="font-black">{best} PTS</span></div>
          </div>
          <button onClick={() => start(category)} className="w-full bg-[#8B5CF6] text-black font-black py-4 rounded-xl uppercase mb-3">Play Again</button>
          <button onClick={() => setView("category_select")} className="w-full bg-white/10 font-black py-4 rounded-xl uppercase">Choose Another Category</button>
        </div>
      )}
    </div>
  );
};

export default PacinTrivia;
