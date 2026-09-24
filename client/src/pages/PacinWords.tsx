import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, MessageCircle, Shuffle, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { PACINWORDS_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";
import { DICT } from "./PacinWordsDictionary";

type Tile = { letter: string; value: number; id: number };
type Cell = Tile | null;
type Opponent = { id: string; name: string; emoji: string; rating: number; style: string; desc: string; maxWord: number; chance: number };

const OPPONENTS: Opponent[] = [
  { id: "ghosty", name: "Ghosty", emoji: "👻", rating: 800, style: "#7DD8FF", desc: "Learner · 2–3 letter words", maxWord: 3, chance: 0.4 },
  { id: "pacin", name: "Pacin", emoji: "🟡", rating: 1000, style: "#FFD54F", desc: "Starter · short words", maxWord: 4, chance: 0.6 },
  { id: "blinky", name: "Blinky", emoji: "🔴", rating: 1200, style: "#FF6B6B", desc: "Chaser · steady scoring", maxWord: 5, chance: 0.7 },
  { id: "inky", name: "Inky", emoji: "🔵", rating: 1500, style: "#4FC3F7", desc: "Tricky · flexible hooks", maxWord: 6, chance: 0.8 },
  { id: "clyde", name: "Clyde", emoji: "🟠", rating: 1800, style: "#FF8C42", desc: "Veteran · long words", maxWord: 7, chance: 0.9 },
  { id: "mymy", name: "MyMy", emoji: "👑", rating: 2350, style: "#FFD700", desc: "Strongest · optimal scoring", maxWord: 7, chance: 1 },
];

const TILES: Array<[string, number, number]> = [["A",1,9],["B",3,2],["C",3,2],["D",2,4],["E",1,12],["F",4,2],["G",2,3],["H",4,2],["I",1,9],["J",8,1],["K",5,1],["L",1,4],["M",3,2],["N",1,6],["O",1,8],["P",3,2],["Q",10,1],["R",1,6],["S",1,4],["T",1,6],["U",1,4],["V",4,2],["W",4,2],["X",8,1],["Y",4,2],["Z",10,1]];
const premium = (r: number, c: number) => { if (r === 7 && c === 7) return "STAR"; if ((r === 0 || r === 7 || r === 14) && (c === 0 || c === 7 || c === 14)) return "TW"; if ((r === c || r + c === 14) && r % 7 !== 0) return "DW"; if ((r === 1 || r === 5 || r === 9 || r === 13) && (c === 1 || c === 5 || c === 9 || c === 13)) return "TL"; if ((r + c) % 7 === 0) return "DL"; return ""; };
const blankBoard = () => Array.from({ length: 15 }, () => Array<Cell>(15).fill(null));
const makeBag = () => { const bag: Tile[] = []; TILES.forEach(([letter, value, count]) => { for (let i = 0; i < count; i++) bag.push({ letter, value, id: Math.random() }); }); return bag.sort(() => Math.random() - 0.5); };

export default function PacinWords() {
  const [, navigate] = useLocation();
  const { vibrate } = useHaptics();
  const [inventory] = useState(() => { const mixed = makeBag(); return { rack: mixed.slice(0, 7), bag: mixed.slice(7) }; });
  const [board, setBoard] = useState<Cell[][]>(() => blankBoard());
  const [bag, setBag] = useState<Tile[]>(inventory.bag);
  const [rack, setRack] = useState<Tile[]>(inventory.rack);
  const [selected, setSelected] = useState<Tile | null>(null);
  const [pending, setPending] = useState<Array<Tile & { row: number; col: number }>>([]);
  const [score, setScore] = useState(0);
  const [playerScores, setPlayerScores] = useState<[number, number]>([0, 0]);
  const [turn, setTurn] = useState(1);
  const [opponent, setOpponent] = useState<Opponent>(OPPONENTS[0]);
  const [mode, setMode] = useState<"BOT" | "WHATSAPP" | "PASS">("BOT");
  const [thinking, setThinking] = useState(false);
  const [dictionaryCount, setDictionaryCount] = useState(DICT.count);
  const [message, setMessage] = useState("Select an opponent, choose a tile, then place it on the STAR.");

  useEffect(() => { void DICT.loadFull().finally(() => setDictionaryCount(DICT.count)); }, []);
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes("pw=")) return;
    try { const data = JSON.parse(window.atob(hash.split("pw=")[1])); if (Array.isArray(data.board)) setBoard(data.board); if (typeof data.score === "number") setScore(data.score); if (Array.isArray(data.playerScores)) setPlayerScores([Number(data.playerScores[0]) || 0, Number(data.playerScores[1]) || 0]); if (typeof data.turn === "number") setTurn(data.turn); setMessage(`Loaded WhatsApp turn · Player ${data.turn || 1}'s move.`); } catch { setMessage("Could not load the shared WhatsApp turn."); }
  }, []);

  const currentRack = rack;
  const cellKey = (row: number, col: number) => pending.find((tile) => tile.row === row && tile.col === col);
  const refill = useCallback((nextRack: Tile[], nextBag: Tile[]) => { const rackCopy = [...nextRack]; const bagCopy = [...nextBag]; while (rackCopy.length < 7 && bagCopy.length) rackCopy.push(bagCopy.pop()!); setRack(rackCopy); setBag(bagCopy); }, []);
  const scoreWord = (word: string) => word.split("").reduce((total, letter) => total + (TILES.find(([candidate]) => candidate === letter)?.[1] ?? 1), 0);

  const botMove = useCallback(() => {
    setThinking(true);
    window.setTimeout(() => {
      const candidates = DICT.words().filter((word) => word.length >= 2 && word.length <= opponent.maxWord && Math.random() <= opponent.chance);
      const possible = candidates.length ? candidates : ["GAG"];
      const best = possible.sort((a: string, b: string) => { const aScore = scoreWord(a) + (opponent.id === "mymy" ? a.length * 5 : 0); const bScore = scoreWord(b) + (opponent.id === "mymy" ? b.length * 5 : 0); return bScore - aScore; })[0];
      const botScore = scoreWord(best) + (opponent.id === "mymy" && best.length >= 6 ? 10 : 0);
      const row = 7 + Math.floor(Math.random() * 3) - 1;
      const startCol = Math.max(0, Math.min(14 - best.length, 7 + Math.floor(Math.random() * 3) - 1));
      setBoard((currentBoard) => {
        const nextBoard = currentBoard.map((boardRow) => [...boardRow]);
        for (let index = 0; index < best.length; index += 1) {
          const col = startCol + index;
          if (!nextBoard[row][col]) nextBoard[row][col] = { letter: best[index], value: scoreWord(best[index]), id: Math.random() };
        }
        return nextBoard;
      });
      setPlayerScores((scores) => [scores[0], scores[1] + botScore]); setTurn(1); setThinking(false); setMessage(`${opponent.name} ${opponent.emoji} played “${best}” for +${botScore} points.`); vibrate(opponent.id === "mymy" ? "goal" : "complete");
    }, opponent.id === "mymy" ? 1200 : 600);
  }, [opponent, vibrate]);

  const placeTile = (row: number, col: number) => { if (turn !== 1 || thinking || !selected || board[row][col] || cellKey(row, col)) return; setPending((current) => [...current, { ...selected, row, col }]); setRack((current) => current.filter((tile) => tile.id !== selected.id)); setSelected(null); vibrate("tap"); };

  const submit = () => {
    if (turn !== 1 || thinking) return;
    if (!pending.length) { setMessage("Place tiles before playing a word."); vibrate("error"); return; }
    const rows = new Set(pending.map((tile) => tile.row)); const cols = new Set(pending.map((tile) => tile.col)); if (rows.size > 1 && cols.size > 1) { setMessage("Tiles must form one row or one column."); vibrate("error"); return; }
    const firstMove = board.every((row) => row.every((cell) => !cell)); if (firstMove && !pending.some((tile) => tile.row === 7 && tile.col === 7)) { setMessage("The first word must cover the STAR."); vibrate("error"); return; }
    const horizontal = rows.size === 1; const fixed = horizontal ? pending[0].row : pending[0].col; const positions = pending.map((tile) => horizontal ? tile.col : tile.row); let start = Math.min(...positions); let end = Math.max(...positions);
    const letterAt = (index: number): Tile | null => { const row = horizontal ? fixed : index; const col = horizontal ? index : fixed; return pending.find((tile) => tile.row === row && tile.col === col) || board[row][col]; };
    while (start > 0 && letterAt(start - 1)) start--; while (end < 14 && letterAt(end + 1)) end++;
    let word = ""; let points = 0; let multiplier = 1;
    for (let index = start; index <= end; index++) { const tile = letterAt(index); if (!tile) { setMessage("There is a gap in your word."); vibrate("error"); return; } word += tile.letter; const placedHere = pending.some((placed) => placed.row === (horizontal ? fixed : index) && placed.col === (horizontal ? index : fixed)); if (placedHere) { const square = premium(horizontal ? fixed : index, horizontal ? index : fixed); points += tile.value * (square === "TL" ? 3 : square === "DL" ? 2 : 1); if (square === "TW") multiplier *= 3; if (square === "DW" || square === "STAR") multiplier *= 2; } else points += tile.value; }
    if (word.length < 2) { setMessage("Words must contain at least two letters."); vibrate("error"); return; }
    if (!DICT.has(word)) { setMessage(`“${word}” is not in the ${dictionaryCount.toLocaleString()}-word tournament dictionary.`); vibrate("error"); return; }
    const nextBoard = board.map((row) => [...row]); pending.forEach((tile) => { nextBoard[tile.row][tile.col] = { letter: tile.letter, value: tile.value, id: tile.id }; }); const total = points * multiplier + (pending.length === 7 ? 50 : 0);
    setBoard(nextBoard); setScore((current) => current + total); setPlayerScores((scores) => [scores[0] + total, scores[1]]); setTurn(mode === "BOT" ? 2 : 1); setMessage(`“${word}” +${total} points · ${mode === "BOT" ? `${opponent.name} is thinking…` : "valid move"}`); setPending([]); refill(currentRack, bag); vibrate("complete");
    if (mode === "BOT") botMove();
  };

  const recall = () => { setRack((current) => [...current, ...pending.map(({ row: _row, col: _col, ...tile }) => tile)]); setPending([]); setMessage("Pending tiles recalled."); vibrate("tap"); };
  const takeBack = (row: number, col: number) => {
    if (turn !== 1 || thinking) return;
    const tile = pending.find((item) => item.row === row && item.col === col);
    if (!tile) return;
    setPending((current) => current.filter((item) => !(item.row === row && item.col === col)));
    setRack((current) => [...current, { letter: tile.letter, value: tile.value, id: tile.id }]);
    setMessage(`Took back ${tile.letter} · tap it again to place.`);
    vibrate("tap");
  };
  const takeBackAll = () => {
    if (turn !== 1 || thinking || !pending.length) return;
    recall();
    setMessage("All pending tiles returned to your rack.");
  };
  const shuffle = () => { setRack((current) => [...current].sort(() => Math.random() - 0.5)); vibrate("tap"); };
  const exchange = () => { if (bag.length < 7 || !currentRack.length) { setMessage("Not enough tiles to exchange."); return; } const mixed = [...bag, ...currentRack].sort(() => Math.random() - 0.5); refill(mixed.slice(0, 7), mixed.slice(7)); setMessage("Rack exchanged."); vibrate("tap"); };
  const shareWhatsApp = () => { const payload = btoa(JSON.stringify({ board, score, playerScores, turn: turn + 1 })); const url = `${window.location.origin}${window.location.pathname}#pw=${payload}`; const text = `PacinWords Arena · My score ${score} vs ${opponent.name} · Your turn! ${url}`; window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer"); setMessage("WhatsApp turn link created."); };

  return <main className="pacin-words-page pacin-words-arena"><header className="pacin-words-header"><button type="button" onClick={() => navigate("/")}><ArrowLeft size={16} /></button><img src={PACINWORDS_LOGO} alt="PacinWords logo" /><div><strong>PacinWords ARENA</strong><span>{turn === 1 ? "YOUR" : opponent.name.toUpperCase()} TURN · YOU {playerScores[0]} · {opponent.name.toUpperCase()} {playerScores[1]} · BAG {bag.length} · DICT {dictionaryCount.toLocaleString()}</span><small>{message}</small></div><button type="button" className="pacin-words-mode" onClick={() => setMode((current) => current === "BOT" ? "WHATSAPP" : current === "WHATSAPP" ? "PASS" : "BOT")}>{mode}</button></header><div className="pacin-words-opponents" aria-label="Choose PacinWords opponent">{OPPONENTS.map((item) => <button type="button" key={item.id} className={opponent.id === item.id ? "active" : ""} onClick={() => { setOpponent(item); setPlayerScores([0, 0]); setTurn(1); setMessage(`${item.name} selected · ${item.desc}`); vibrate("tap"); }} style={{ borderColor: item.style }}><b>{item.emoji}</b><strong>{item.name}</strong><small>{item.rating} · {item.desc}</small></button>)}</div><section className="pacin-words-board" aria-label="PacinWords 15 by 15 board">{board.map((row, rowIndex) => row.map((cell, colIndex) => { const pendingTile = cellKey(rowIndex, colIndex); const square = premium(rowIndex, colIndex); const value = pendingTile || cell; return <button type="button" className={`pacin-words-cell ${square.toLowerCase()} ${pendingTile ? "pending" : ""}`} key={`${rowIndex}-${colIndex}`} onClick={() => pendingTile ? takeBack(rowIndex, colIndex) : placeTile(rowIndex, colIndex)} aria-label={`${square || "board"} row ${rowIndex + 1} column ${colIndex + 1}`}>{value ? <span><b>{value.letter}</b><i>{value.value}</i></span> : square === "STAR" ? "★" : square}</button>; }))}</section><section className="pacin-words-rack"><b>RACK · SELECTED TILE STAYS ORANGE UNTIL PLACED {thinking ? `· ${opponent.name} THINKING…` : ""}</b><div className="pacin-words-tiles">{currentRack.map((tile) => <button type="button" key={tile.id} className={selected?.id === tile.id ? "chosen" : ""} onClick={() => setSelected(tile)}><strong>{tile.letter}</strong><small>{tile.value}</small></button>)}</div><div className="pacin-words-actions"><button type="button" onClick={submit}><Sparkles size={14} /> PLAY WORD</button><button type="button" onClick={takeBackAll} disabled={!pending.length}>TAKE BACK ALL</button><button type="button" onClick={recall}>RECALL</button><button type="button" onClick={shuffle}><Shuffle size={14} /></button><button type="button" onClick={exchange}>EXCH</button>{mode === "WHATSAPP" && <button type="button" className="whatsapp-turn" onClick={shareWhatsApp}><MessageCircle size={14} /> WHATSAPP TURN</button>}</div><small className="pacin-words-mode-note">{mode === "BOT" ? `BOT MODE · ${opponent.name} ${opponent.emoji} · ${opponent.desc}` : mode === "PASS" ? "PASS & PLAY · Share the device in hot-seat mode." : "WHATSAPP MODE · Share this turn with a friend."}</small></section><p className="pacin-words-note">15×15 board · TW/DW/TL/DL · STAR center · 7-tile BINGO · ${opponent.name} Arena opponent</p></main>;
}
