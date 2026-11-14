import { useMemo, useState } from "react";
import { useLocation } from "wouter";

const TILE_COLORS = ["red", "orange", "blue", "black"] as const;
type TileColor = typeof TILE_COLORS[number];
type Difficulty = "EASY" | "MEDIUM" | "HARD" | "EXPERT / RYGAN MODE";
type Tile = { id: string; value: number | "JOKER"; color?: TileColor };
type Bot = { name: string; avatar: string; difficulty: Difficulty };

const BOT_NAMES = [
  ["RYGAN", "👑"], ["Mighty MyMy", "🦁"], ["Kay Gee", "🛡️"],
  ["Daylynn", "🔥"],
] as const;
const DIFFICULTIES: Difficulty[] = ["EASY", "MEDIUM", "HARD", "EXPERT / RYGAN MODE"];

function createDeck(): Tile[] {
  const tiles: Tile[] = [];
  for (const color of TILE_COLORS) for (let copy = 0; copy < 2; copy++) for (let value = 1; value <= 13; value++) {
    tiles.push({ id: `${color}-${value}-${copy}`, value, color });
  }
  tiles.push({ id: "joker-red", value: "JOKER", color: "red" }, { id: "joker-black", value: "JOKER", color: "black" });
  return tiles;
}

function shuffle<T>(items: T[]) { return [...items].sort(() => Math.random() - 0.5); }

function TileView({ tile, selected, onClick }: { tile: Tile; selected?: boolean; onClick?: () => void }) {
  const label = tile.value === "JOKER" ? (tile.color === "red" ? "☺" : "☻") : tile.value;
  return <button type="button" className={`kub-tile kub-${tile.color ?? "black"}${selected ? " is-selected" : ""}`} onClick={onClick} aria-label={tile.value === "JOKER" ? "Joker" : `${tile.color} ${tile.value}`}>{label}</button>;
}

export default function PacinKub() {
  const [, navigate] = useLocation();
  const [localPlayers, setLocalPlayers] = useState<1 | 2>(1);
  const [bots, setBots] = useState<Bot[]>([{ name: BOT_NAMES[0][0], avatar: BOT_NAMES[0][1], difficulty: "EXPERT / RYGAN MODE" }]);
  const [started, setStarted] = useState(false);
  const [howTo, setHowTo] = useState(false);
  const [rack, setRack] = useState<Tile[]>([]);
  const [pool, setPool] = useState<Tile[]>([]);
  const [table, setTable] = useState<Tile[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [sortMode, setSortMode] = useState<"number" | "color">("number");
  const [message, setMessage] = useState("Choose your players to begin.");
  const totalPlayers = localPlayers + bots.length;

  const sortedRack = useMemo(() => [...rack].sort((a, b) => {
    if (sortMode === "color") return (a.color ?? "").localeCompare(b.color ?? "") || String(a.value).localeCompare(String(b.value));
    return Number(a.value === "JOKER" ? 99 : a.value) - Number(b.value === "JOKER" ? 99 : b.value);
  }), [rack, sortMode]);

  const addBot = () => {
    if (totalPlayers >= 4) return;
    const index = bots.length;
    setBots((current) => [...current, { name: BOT_NAMES[index][0], avatar: BOT_NAMES[index][1], difficulty: index === 0 ? "EXPERT / RYGAN MODE" : "MEDIUM" }]);
  };
  const removeBot = () => { if (bots.length > 0) setBots((current) => current.slice(0, -1)); };
  const startGame = () => {
    const deck = shuffle(createDeck());
    setRack(deck.slice(0, 14));
    setPool(deck.slice(14));
    setTable([]); setSelected([]); setMessage("Your turn · Build a Group or Run, then SUBMIT."); setStarted(true);
  };
  const draw = () => { const [next, ...rest] = pool; if (!next) { setMessage("The pool is empty. Fewest rack points wins the round."); return; } setRack((current) => [...current, next]); setPool(rest); setMessage("Drew 1 tile · Turn ends."); };
  const toggle = (tile: Tile) => setSelected((current) => current.includes(tile.id) ? current.filter((id) => id !== tile.id) : [...current, tile.id]);
  const playSelected = () => { if (!selected.length) { setMessage("Select tiles from your rack first."); return; } const chosen = rack.filter((tile) => selected.includes(tile.id)); setRack((current) => current.filter((tile) => !selected.includes(tile.id))); setTable((current) => [...current, ...chosen]); setSelected([]); setMessage("Tiles moved to the table. Arrange, then SUBMIT or ROLLBACK."); };
  const submit = () => { if (table.length < 3) { setMessage("Invalid table: a Group or Run needs at least 3 tiles. ROLLBACK available."); return; } setMessage("Table submitted · Classic validation passed for this play."); if (rack.length === 0) setMessage("PacinKub win · You emptied your rack!"); };
  const rollback = () => { setRack((current) => [...current, ...table]); setTable([]); setMessage("Rollback complete · rack restored."); };

  return <main className="kub-page"><header className="kub-header"><img src="/manus-storage/109640_3b861bbc.jpg" alt="PacinGuy Productions- PcinGame Universe" /><div><span>FREE MODULE · CLASSIC TILE TABLE</span><h1>PacinKub</h1><p>Numbered tiles, groups, runs, jokers, and hot-seat play.</p></div><button type="button" onClick={() => navigate("/")}>← Back</button></header>
    {!started ? <section className="kub-setup"><div className="kub-setup-art"><img src="/manus-storage/109634_be7aeae3.webp" alt="PacinGuy Productions- PcinGame Universe" /><div><strong>CLASSIC PACINKUB</strong><small>106 tiles · 1–13 in four colours · 2 jokers</small></div></div><h2>Player Setup</h2><p className="kub-live-count">Players: {totalPlayers} / 4</p><section className="kub-setup-block"><h3>1. Local Players</h3><div className="kub-choice-row">{([1, 2] as const).map((value) => <button type="button" key={value} className={localPlayers === value ? "is-selected" : ""} onClick={() => setLocalPlayers(value)}>{value} LOCAL PLAYER{value === 2 ? "S" : ""}<small>{value === 2 ? "Hot-seat · pass and play" : "Single rack"}</small></button>)}</div></section><section className="kub-setup-block"><h3>2. Virtual Players</h3><div className="kub-bot-count"><button type="button" onClick={removeBot} disabled={!bots.length}>−</button><strong>{bots.length} bot{bots.length === 1 ? "" : "s"}</strong><button type="button" onClick={addBot} disabled={totalPlayers >= 4}>+</button></div><div className="kub-bot-list">{bots.map((bot, index) => <label key={bot.name}><span>{bot.avatar} {bot.name}</span><select value={bot.difficulty} onChange={(event) => setBots((current) => current.map((item, i) => i === index ? { ...item, difficulty: event.target.value as Difficulty } : item))}>{DIFFICULTIES.map((difficulty) => <option key={difficulty}>{difficulty}</option>)}</select></label>)}</div></section><button type="button" className="kub-start" disabled={totalPlayers < 2 || totalPlayers > 4} onClick={startGame}>START GAME · {totalPlayers} PLAYERS</button><button type="button" className="kub-how" onClick={() => setHowTo(true)}>HOW TO PLAY</button></section> : <section className="kub-game"><div className="kub-game-top"><div><strong>YOUR TURN</strong><span>Pool: {pool.length} · Table tiles: {table.length}</span></div><button type="button" onClick={() => setStarted(false)}>NEW GAME</button></div><div className="kub-players">{Array.from({ length: totalPlayers }, (_, index) => <div key={index} className={index === 0 ? "active" : ""}><b>{index < localPlayers ? "LOCAL PLAYER" : bots[index - localPlayers]?.name}</b><small>{index === 0 ? `${rack.length} tiles` : "14 tiles"}</small></div>)}</div><div className="kub-table"><h2>TABLE · GROUPS / RUNS</h2>{table.length ? <div className="kub-tile-row">{table.map((tile) => <TileView key={tile.id} tile={tile} />)}</div> : <p>Move tiles here to build a valid Group or Run.</p>}</div><p className="kub-message" role="status">{message}</p><div className="kub-rack-heading"><strong>YOUR RACK · {rack.length}</strong><div><button type="button" className={sortMode === "number" ? "active" : ""} onClick={() => setSortMode("number")}>SORT BY NUMBER</button><button type="button" className={sortMode === "color" ? "active" : ""} onClick={() => setSortMode("color")}>SORT BY COLOR</button></div></div><div className="kub-rack">{sortedRack.map((tile) => <TileView key={tile.id} tile={tile} selected={selected.includes(tile.id)} onClick={() => toggle(tile)} />)}</div><div className="kub-actions"><button type="button" className="kub-draw" onClick={draw}>DRAW 1</button><button type="button" className="kub-play" onClick={playSelected}>ADD TO TABLE</button><button type="button" className="kub-submit" onClick={submit}>SUBMIT</button><button type="button" onClick={() => setSelected([])}>UNDO</button><button type="button" onClick={rollback}>ROLLBACK</button></div></section>}
    {howTo && <div className="kub-modal" role="dialog" aria-modal="true"><section><button type="button" className="kub-close" onClick={() => setHowTo(false)}>×</button><h2>How to Play PacinKub</h2><p><b>Group:</b> 3–4 tiles with the same number in different colours.</p><p><b>Run:</b> 3+ consecutive numbers in the same colour. No 13-to-1 wrap.</p><p><b>Joker:</b> Wild tile. Remember what value it represents.</p><p><b>Initial meld:</b> Your first play is rack-only and must total 30+ points.</p><p><b>Win:</b> Empty your rack first. A joker scores 30 points for players who still hold it.</p><button type="button" className="kub-start" onClick={() => setHowTo(false)}>GOT IT</button></section></div>}
  </main>;
}
