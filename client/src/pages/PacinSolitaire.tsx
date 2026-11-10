import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CalendarDays, Check, Clock3, HelpCircle, Lightbulb, RotateCcw, Undo2, Redo2, Volume2, VolumeX, X } from "lucide-react";
import { useLocation } from "wouter";
import { PACINSOLITAIRE_LOGO } from "@/const";
import { Card, Card as CardType, DrawMode, RecycleMode, ScoringMode, SolitaireSelection, SolitaireState, SUITS, cloneSolitaireState, createSolitaireState, drawSolitaireStock, getRankString, moveSolitaireCards, restartSolitaire, suitName } from "@shared/pacinSolitaire";

const SAVE_KEY = "pacin-solitaire-autosave";
const SETTINGS_KEY = "pacin-solitaire-settings";
const backCard: CardType = { id: "back", suit: "♠", rank: 1, color: "black", isFaceUp: false };
type Settings = { drawMode: DrawMode; recycleMode: RecycleMode; scoring: ScoringMode; table: "felt" | "night" | "purple" | "orange" | "teal"; sound: boolean; reduced: boolean; autoplay: boolean };
const defaultSettings: Settings = { drawMode: 1, recycleMode: "unlimited", scoring: "casual", table: "felt", sound: true, reduced: false, autoplay: true };

const copyState = (state: SolitaireState) => cloneSolitaireState(state);
const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

export default function PacinSolitaire() {
  const [, navigate] = useLocation();
  const [settings, setSettings] = useState<Settings>(() => { try { return { ...defaultSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}")} } catch { return defaultSettings; } });
  const [state, setState] = useState<SolitaireState>(() => { try { const saved = localStorage.getItem(SAVE_KEY); return saved ? JSON.parse(saved) as SolitaireState : createSolitaireState(Math.random, defaultSettings); } catch { return createSolitaireState(Math.random, defaultSettings); } });
  const [selected, setSelected] = useState<SolitaireSelection | null>(null);
  const [past, setPast] = useState<SolitaireState[]>([]);
  const [future, setFuture] = useState<SolitaireState[]>([]);
  const [showRules, setShowRules] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [notice, setNotice] = useState("");
  const [muted, setMuted] = useState(!settings.sound);
  const [hint, setHint] = useState<{ text: string; selection?: SolitaireSelection; destination?: { type: "tableau" | "foundation"; index: number } } | null>(null);
  const startTime = useRef(Date.now());

  useEffect(() => { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }, [state]);
  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); setMuted(!settings.sound); }, [settings]);
  useEffect(() => {
    if (state.won) return;
    const timer = window.setInterval(() => setState((current) => ({ ...current, elapsedSeconds: Math.max(current.elapsedSeconds, Math.floor((Date.now() - startTime.current) / 1000)) })), 1000);
    return () => window.clearInterval(timer);
  }, [state.won]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(""), 2200); return () => window.clearTimeout(timer); }, [notice]);

  const commit = (next: SolitaireState, announce?: string) => {
    if (next === state) return;
    if (next.error && next.moves === state.moves) { setState(next); if (announce) setNotice(announce); return; }
    setPast((items) => [...items.slice(-49), copyState(state)]); setFuture([]); setState(next); setSelected(null); setHint(null); if (announce) setNotice(announce);
  };
  const startNewGame = (sameDeal = false) => { const next = sameDeal ? restartSolitaire(Math.random, settings) : createSolitaireState(Math.random, settings); setPast([]); setFuture([]); setSelected(null); setHint(null); startTime.current = Date.now(); setState(next); setNotice(sameDeal ? "Same deal restarted." : "New deal ready."); };
  const undo = () => { const previous = past.at(-1); if (!previous) return; setFuture((items) => [...items, copyState(state)]); setPast((items) => items.slice(0, -1)); setState(previous); setSelected(null); setNotice("Undid last move."); };
  const redo = () => { const next = future.at(-1); if (!next) return; setPast((items) => [...items, copyState(state)]); setFuture((items) => items.slice(0, -1)); setState(next); setSelected(null); setNotice("Redid move."); };
  const selectOrMove = (next: SolitaireSelection) => {
    if (!selected) { setSelected(next); return; }
    if (selected.source === next.source && selected.colIdx === next.colIdx && selected.cardIdx === next.cardIdx) { setSelected(null); return; }
    if (next.source === "tableau") commit(moveSolitaireCards(state, selected, { type: "tableau", index: next.colIdx! }));
    else if (next.source === "waste") setSelected(next);
    else setSelected(next);
  };
  const moveToTableau = (index: number) => { if (selected) commit(moveSolitaireCards(state, selected, { type: "tableau", index })); };
  const moveToFoundation = (index: number) => { if (selected) commit(moveSolitaireCards(state, selected, { type: "foundation", index })); };
  const draw = () => commit(drawSolitaireStock(state, settings.drawMode));
  const autoMove = (selection: SolitaireSelection) => { const card = selection.source === "waste" ? state.waste.at(-1) : state.tableau[selection.colIdx!]?.[selection.cardIdx!]; if (!card) return; const index = SUITS.indexOf(card.suit); const next = moveSolitaireCards(state, selection, { type: "foundation", index }); if (!next.error) commit(next); else setNotice("No move there — try a legal destination."); };
  const getHint = () => {
    for (let col = 0; col < state.tableau.length; col += 1) for (let row = 0; row < state.tableau[col].length; row += 1) { const card = state.tableau[col][row]; if (!card.isFaceUp) continue; const foundation = SUITS.indexOf(card.suit); if (!moveSolitaireCards(state, { source: "tableau", colIdx: col, cardIdx: row }, { type: "foundation", index: foundation }).error) { setHint({ text: `Try ${getRankString(card.rank)}${card.suit} on its Foundation.`, selection: { source: "tableau", colIdx: col, cardIdx: row }, destination: { type: "foundation", index: foundation } }); return; } }
    setHint({ text: "No obvious move found — try Undo or New Deal!" });
  };
  const handleDrop = (destination: number) => { if (selected) moveToTableau(destination); };
  const cardClass = (card?: CardType, selectedCard = false) => `solitaire-card ${!card ? "is-empty" : !card.isFaceUp ? "is-back" : card.color === "red" ? "is-red" : "is-black"} ${selectedCard ? "is-selected" : ""}`;
  const renderCard = (card: CardType | undefined, selection?: SolitaireSelection, onDouble?: () => void) => card ? <button type="button" draggable={card.isFaceUp} className={cardClass(card, Boolean(selected && selection && selected.source === selection.source && selected.colIdx === selection.colIdx && selected.cardIdx !== undefined && selection.cardIdx !== undefined && selection.cardIdx <= selected.cardIdx))} onClick={() => selection && (card.isFaceUp ? selectOrMove(selection) : undefined)} onDoubleClick={onDouble} onDragStart={() => selection && setSelected(selection)} aria-label={card.isFaceUp ? `${getRankString(card.rank)} of ${suitName(card.suit)}, ${card.color}, face up` : "Face down Rygan card"}>{card.isFaceUp ? <><b>{getRankString(card.rank)}</b><span className="solitaire-suit">{card.suit}</span><small>{suitName(card.suit)}</small></> : <span className="solitaire-card-back">RyGan</span>}</button> : <span className={cardClass()} aria-label="Empty tableau column" />;
  const tableClass = `pacin-solitaire-table table-${settings.table}`;
  const activeHint = hint?.selection;
  const foundationLabels = useMemo(() => state.foundations.map((pile, index) => `${suitName(SUITS[index])}, ${pile.length} cards, Needs ${getRankString((pile.at(-1)?.rank ?? 0) + 1 as any)}`), [state.foundations]);

  return <main className="pacin-solitaire-page">
    <header className="solitaire-topbar"><button type="button" className="solitaire-back" onClick={() => navigate("/")}><ArrowLeft size={16} /> Back to Main</button><img src={PACINSOLITAIRE_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><h1>PacinSolitaire</h1><small>KLONDIKE · CALM CARD TABLE</small></div><div className="solitaire-top-actions"><button type="button" onClick={undo} disabled={!past.length} aria-label="Undo"><Undo2 size={16} /></button><button type="button" onClick={redo} disabled={!future.length} aria-label="Redo"><Redo2 size={16} /></button><button type="button" onClick={getHint}><Lightbulb size={16} /> Hint</button><button type="button" onClick={() => setMuted((value) => !value)} aria-label="Toggle sound">{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button></div></header>
    <section className={tableClass}>
      <div className="solitaire-stats"><span><Clock3 size={14} /> {formatTime(state.elapsedSeconds)}</span><span>Moves: {state.moves}</span><span>{state.scoring === "casual" ? "No Score" : state.scoring === "vegas" ? `Vegas: ${state.score >= 0 ? "+$" : "-$"}${Math.abs(state.score)}` : `Score: ${state.score}`}</span><span>Draw: {settings.drawMode}</span><span>Recycles: {settings.recycleMode === "unlimited" ? "∞" : Math.max(0, settings.recycleMode - state.recyclesUsed)}</span><button type="button" onClick={() => setShowSettings(true)}>Difficulty / Settings</button></div>
      <div className="solitaire-piles"><div className="solitaire-stock-waste"><button type="button" className="pile-button" onClick={draw} aria-label={`Stock, ${state.deck.length} cards left, Draw ${settings.drawMode}`}>{state.deck.length ? renderCard(backCard) : <span className="pile-empty">{state.waste.length ? "↻" : "—"}</span>}</button><button type="button" className="pile-button" onClick={() => state.waste.length && selectOrMove({ source: "waste" })} aria-label={`Waste, ${state.waste.length} cards`}>{renderCard(state.waste.at(-1), state.waste.length ? { source: "waste" } : undefined, () => state.waste.length && autoMove({ source: "waste" }))}</button></div><div className="solitaire-foundations">{state.foundations.map((pile, index) => <button type="button" className="pile-button" key={SUITS[index]} onClick={() => moveToFoundation(index)} aria-label={`Foundation ${foundationLabels[index]}`}>{pile.length ? renderCard(pile.at(-1)) : <span className="foundation-empty">{SUITS[index]}</span>}</button>)}</div></div>
      <div className="solitaire-tableau">{state.tableau.map((column, colIdx) => <div key={colIdx} className={`solitaire-column ${selected?.source === "tableau" && selected.colIdx === colIdx ? "has-selection" : ""}`} onClick={() => column.length === 0 && moveToTableau(colIdx)} onDragOver={(event) => event.preventDefault()} onDrop={() => handleDrop(colIdx)} aria-label={`Tableau column ${colIdx + 1}, ${column.length} cards`}>{column.length === 0 ? renderCard(undefined) : column.map((card, cardIdx) => <div key={card.id} className="solitaire-card-slot" style={{ top: `${cardIdx * 28}px`, zIndex: cardIdx + 1 }}>{renderCard(card, card.isFaceUp ? { source: "tableau", colIdx, cardIdx } : undefined, card.isFaceUp ? () => autoMove({ source: "tableau", colIdx, cardIdx }) : undefined)}</div>)}</div>)}</div>
      <div className="solitaire-toolbar"><button type="button" onClick={undo} disabled={!past.length}><Undo2 size={15} /> Undo</button><button type="button" onClick={redo} disabled={!future.length}><Redo2 size={15} /> Redo</button><button type="button" onClick={getHint}><Lightbulb size={15} /> Hint</button><button type="button" onClick={() => startNewGame(true)}><RotateCcw size={15} /> Restart</button><button type="button" onClick={() => startNewGame(false)}>🃏 New Deal</button><button type="button" onClick={() => setShowRules(true)}><HelpCircle size={15} /> Rules</button><button type="button" onClick={() => setShowStats(true)}><CalendarDays size={15} /> Stats</button></div>
      {selected && <p className="solitaire-status" role="status">Selected card. Legal destinations glow green. Tap a destination column or Foundation.</p>}
      {hint && <p className="solitaire-hint" role="status">💡 {hint.text} <button type="button" onClick={() => { if (hint.selection) setSelected(hint.selection); setHint(null); }}>Show Move</button></p>}
      {state.error && <p className="solitaire-error" role="alert">{state.error}</p>}
      {state.won && <div className="solitaire-win" role="dialog"><strong>You Did It! 🎉</strong><span>All 52 cards reached their Foundations.</span><div><button type="button" onClick={() => startNewGame(true)}>Play Again</button><button type="button" onClick={() => startNewGame(false)}>New Deal</button><button type="button" onClick={() => navigate("/")}>Back to Main</button></div></div>}
    </section>
    {showRules && <div className="solitaire-modal" role="dialog" aria-modal="true"><section><button type="button" className="solitaire-modal-close" onClick={() => setShowRules(false)}><X /></button><h2>How to play PacinSolitaire</h2><p>Build tableau columns downward in alternating colours. Only Kings can start an empty column. Build each Foundation upward by suit from Ace to King. Draw from Stock, then tap the Waste card to move it.</p><p>Draw 1 is the relaxed default. Draw 3 is a harder mode. No real money is used in Vegas scoring.</p><button type="button" onClick={() => setShowRules(false)}>Got it</button></section></div>}
    {showStats && <div className="solitaire-modal" role="dialog" aria-modal="true"><section><button type="button" className="solitaire-modal-close" onClick={() => setShowStats(false)}><X /></button><h2>Your local stats</h2><p>Moves this game: {state.moves}</p><p>Time: {formatTime(state.elapsedSeconds)}</p><p>Current score: {state.scoring === "casual" ? "No-Score Casual" : state.score}</p><button type="button" onClick={() => setShowStats(false)}>Close</button></section></div>}
    {showSettings && <div className="solitaire-modal" role="dialog" aria-modal="true"><section><button type="button" className="solitaire-modal-close" onClick={() => setShowSettings(false)}><X /></button><h2>Solitaire settings</h2><label>Draw mode<select value={settings.drawMode} onChange={(event) => setSettings({ ...settings, drawMode: Number(event.target.value) as DrawMode })}><option value={1}>Draw 1 · Easy</option><option value={3}>Draw 3 · Harder</option></select></label><label>Recycle mode<select value={settings.recycleMode} onChange={(event) => setSettings({ ...settings, recycleMode: event.target.value === "unlimited" ? "unlimited" : Number(event.target.value) as RecycleMode })}><option value="unlimited">Unlimited Recycles</option><option value={3}>Limited: 3</option><option value={1}>Limited: 1</option><option value={0}>No Recycle</option></select></label><label>Scoring<select value={settings.scoring} onChange={(event) => setSettings({ ...settings, scoring: event.target.value as ScoringMode })}><option value="casual">No-Score Casual</option><option value="standard">Standard Scoring</option><option value="vegas">Vegas · Play Chips Only</option></select></label><label>Table colour<select value={settings.table} onChange={(event) => setSettings({ ...settings, table: event.target.value as Settings["table"] })}><option value="felt">Green Felt</option><option value="night">Blue Night</option><option value="purple">Purple</option><option value="orange">Orange</option><option value="teal">Beach Teal</option></select></label><button type="button" onClick={() => { setShowSettings(false); startNewGame(false); }}>Apply + New Deal</button></section></div>}
  </main>;
}

export const PacinSolitaireConfig = { id: "pacinSolitaire", name: "PacinSolitaire", sector: "Card Table", description: "Original RyGan-style Klondike with relaxed Draw 1 and optional Draw 3 play.", icon: PACINSOLITAIRE_LOGO, tier: { free: ["klondike"], silver: ["klondike", "draw-three"], gold: ["custom-backs", "zen-mode"] }, pairsWith: ["pacinFlow"] } as const;
