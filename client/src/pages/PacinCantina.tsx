import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { pacinConfirm } from "@/components/PacinModal";
import { useHaptics } from "@/contexts/HapticsContext";
import { useSound } from "@/contexts/SoundContext";
import { PACINCANTINA_LOGO } from "@/const";

export type ViewState = "locked" | "dashboard" | "briscola" | "scopone";
export type DeckRegion = "napoletane" | "piemontese" | "spagnola" | "alpina" | "neapolitan" | "sicilian" | "milanese";
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type SuitConfig = { id: string; symbol: string };
export type Card = { id: string; suit: string; rank: Rank; value: number; symbol: string; color?: string; isWeli?: boolean };

export const DECK_MATRICES: Record<DeckRegion, { name: string; suits: SuitConfig[]; backLabel?: string }> = {
  napoletane: { name: "NAPOLETANE DECK", backLabel: "NAPOLETANE", suits: [{ id: "Denari", symbol: "🟡" }, { id: "Coppe", symbol: "🍷" }, { id: "Bastoni", symbol: "🪵" }, { id: "Spade", symbol: "⚔️" }] },
  piemontese: { name: "Pacin Piemontese", backLabel: "PIEMONTESE", suits: [{ id: "Picche", symbol: "♠" }, { id: "Fiori", symbol: "♣" }, { id: "Quadri", symbol: "♦" }, { id: "Cuori", symbol: "♥" }] },
  spagnola: { name: "Pacin Spagnola", backLabel: "SPAGNOLA", suits: [{ id: "Spade", symbol: "⚔️" }, { id: "Coppe", symbol: "🏺" }, { id: "Denari", symbol: "🟡" }, { id: "Bastoni", symbol: "🪵" }] },
  alpina: { name: "Pacin Alpina", backLabel: "ALPINA", suits: [{ id: "Cuori", symbol: "♥" }, { id: "Campane", symbol: "🔔" }, { id: "Ghiande", symbol: "🌰" }, { id: "Foglie", symbol: "🍃" }] },
  // Legacy aliases remain available for previously saved local sessions.
  neapolitan: { name: "Napoletane (Spanish Suits)", suits: [{ id: "Denari", symbol: "🟡" }, { id: "Coppe", symbol: "🍷" }, { id: "Spade", symbol: "⚔️" }, { id: "Bastoni", symbol: "🪵" }] },
  sicilian: { name: "Siciliane (Spanish Suits)", suits: [{ id: "Denari", symbol: "💠" }, { id: "Coppe", symbol: "🏺" }, { id: "Spade", symbol: "🗡️" }, { id: "Bastoni", symbol: "🌿" }] },
  milanese: { name: "Milanesi (French Suits)", suits: [{ id: "Cuori", symbol: "❤️" }, { id: "Quadri", symbol: "♦️" }, { id: "Fiori", symbol: "♣️" }, { id: "Picche", symbol: "♠️" }] },
};

export const NAPOLETANE_SHEET_ASSET = "/pacinplay-art/109628_2268ab91.jpg";
export const NAPOLETANE_SUIT_ORDER = ["Denari", "Coppe", "Bastoni", "Spade"] as const;

export const BRISCOLA_VALUES: Record<Rank, number> = { 1: 11, 2: 0, 3: 10, 4: 0, 5: 0, 6: 0, 7: 0, 8: 2, 9: 3, 10: 4 };

export function generateDeck(region: DeckRegion, random: () => number = Math.random): Card[] {
  const deck: Card[] = [];
  for (const suit of DECK_MATRICES[region].suits) {
    for (let rank = 1; rank <= 10; rank += 1) {
      const typedRank = rank as Rank;
      const frenchCourt = region === "piemontese" && rank >= 8;
      const isWeli = region === "alpina" && suit.id === "Campane" && rank === 6;
      const color = /Cuori|Quadri|Coppe|Denari/.test(suit.id) ? "#b4232d" : region === "alpina" ? "#2b5b3b" : "#0f172a";
      deck.push({ id: `${region}-${suit.id}-${rank}`, suit: suit.id, rank: typedRank, value: BRISCOLA_VALUES[typedRank], symbol: suit.symbol, color, isWeli: isWeli || frenchCourt });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) { const j = Math.floor(random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}

export function compareBriscolaCards(lead: Card, follower: Card, trumpSuit: string): boolean {
  if (follower.suit === trumpSuit && lead.suit !== trumpSuit) return false;
  if (lead.suit === trumpSuit && follower.suit !== trumpSuit) return true;
  if (follower.suit === lead.suit) return follower.value > lead.value || (follower.value === lead.value && follower.rank > lead.rank) ? false : true;
  return true;
}

function CardFace({ card, hidden = false, onClick, active = false, deckRegion }: { card?: Card; hidden?: boolean; onClick?: () => void; active?: boolean; deckRegion?: DeckRegion }) {
  if (hidden || !card) return <div className="h-28 w-20 shrink-0 rounded-xl border-2 border-white/10 bg-slate-800 p-2 shadow-lg"><div className="h-full rounded-lg border border-white/10 bg-[repeating-linear-gradient(45deg,#1e293b,#1e293b_5px,#334155_5px,#334155_6px)]" /></div>;
  const rank = card.isWeli && deckRegion === "alpina" ? "WELI" : card.rank === 1 ? "A" : card.rank === 8 ? (deckRegion === "spagnola" ? "S" : deckRegion === "alpina" ? "U" : "J") : card.rank === 9 ? (deckRegion === "spagnola" ? "C" : deckRegion === "alpina" ? "O" : "Q") : card.rank === 10 ? "K" : card.rank;
  if (deckRegion === "napoletane") {
    const suitIndex = NAPOLETANE_SUIT_ORDER.indexOf(card.suit as typeof NAPOLETANE_SUIT_ORDER[number]);
    const column = card.rank - 1;
    return <button type="button" aria-label={`${rank} of ${card.suit} — Napoletane Deck`} onClick={onClick} className={`cantina-napoletane-face ${active ? "is-active" : ""}`} style={{ backgroundImage: `url(${NAPOLETANE_SHEET_ASSET})`, backgroundPosition: `${column * 11.1111}% ${Math.max(0, suitIndex) * 33.3333}%` }} />;
  }
  return <button type="button" aria-label={`${rank} of ${card.suit}`} onClick={onClick} className={`cantina-generic-card h-28 w-20 shrink-0 rounded-xl bg-slate-50 p-2 text-left text-slate-950 shadow-2xl transition-transform ${card.isWeli ? "cantina-weli-card" : ""} ${active ? "ring-4 ring-amber-500 hover:-translate-y-2" : "opacity-90"}`}>
    <span className="font-serif text-lg font-black" style={{ color: card.color }}>{rank}</span><span className="flex h-16 items-center justify-center text-3xl">{card.isWeli ? "🔔" : card.symbol}</span><span className="block rotate-180 text-right font-serif text-lg font-black" style={{ color: card.color }}>{rank}</span>
  </button>;
}

function BriscolaEngine({ deckRegion, onBack }: { deckRegion: DeckRegion; onBack: () => void }) {
  const { vibrate } = useHaptics();
  const [deck, setDeck] = useState<Card[]>([]);
  const [trump, setTrump] = useState<Card>();
  const [briscolaSuit, setBriscolaSuit] = useState<string>();
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [aiHand, setAiHand] = useState<Card[]>([]);
  const [tablePlayer, setTablePlayer] = useState<Card>();
  const [tableAi, setTableAi] = useState<Card>();
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [playerLeads, setPlayerLeads] = useState(true);
  const [status, setStatus] = useState("YOUR TURN: choose a card.");
  const [gameOver, setGameOver] = useState(false);
  const [previewCard, setPreviewCard] = useState<Card>();
  const [animating, setAnimating] = useState(false);
  const trumpSuit = briscolaSuit;

  const startNewGame = useCallback(() => {
    const cards = generateDeck(deckRegion);
    const nextPlayer = cards.splice(0, 3);
    const nextAi = cards.splice(0, 3);
    const nextTrump = cards[cards.length - 1];
    setDeck(cards); setPlayerHand(nextPlayer); setAiHand(nextAi); setTrump(nextTrump); setBriscolaSuit(nextTrump?.suit);
    setTablePlayer(undefined); setTableAi(undefined); setPlayerScore(0); setAiScore(0);
    setPlayerLeads(true); setGameOver(false); setAnimating(false); setStatus("YOUR TURN: choose a card.");
    vibrate("progress");
  }, [deckRegion, vibrate]);
  useEffect(() => { startNewGame(); }, [startNewGame]);

  const cardBeats = (lead: Card, follower: Card, suit: string) => {
    if (follower.suit === suit && lead.suit !== suit) return true;
    if (lead.suit === suit && follower.suit !== suit) return false;
    if (follower.suit === lead.suit) return follower.value > lead.value || (follower.value === lead.value && follower.rank > lead.rank);
    return false;
  };

  const drawAfterTrick = useCallback((playerWon: boolean, nextPlayer: Card[], nextAi: Card[]) => {
    const nextDeck = [...deck];
    if (nextDeck.length > 1) {
      const first = nextDeck.shift();
      const second = nextDeck.shift();
      if (first) playerWon ? nextPlayer.push(first) : nextAi.push(first);
      if (second) playerWon ? nextAi.push(second) : nextPlayer.push(second);
    } else if (nextDeck.length === 1) {
      const last = nextDeck.shift();
      if (last) playerWon ? nextPlayer.push(last) : nextAi.push(last);
      setTrump(undefined);
      setStatus("The last draw was the Briscola trump card. It is now playable in hand.");
    }
    setDeck(nextDeck); setPlayerHand(nextPlayer); setAiHand(nextAi); setTablePlayer(undefined); setTableAi(undefined); setPlayerLeads(playerWon); setAnimating(false);
    if (!nextPlayer.length && !nextAi.length) { setGameOver(true); setStatus("SIMULATION CONCLUDED."); vibrate("complete"); }
    else if (nextDeck.length > 1) setStatus(playerWon ? "TRICK WON. You lead the next card." : "TRICK LOST. Virtual Opponent leads.");
  }, [deck, vibrate]);

  const resolve = useCallback((playerCard: Card, aiCard: Card, playerWasLead: boolean) => {
    if (!trumpSuit) return;
    const lead = playerWasLead ? playerCard : aiCard;
    const follower = playerWasLead ? aiCard : playerCard;
    const leadWins = cardBeats(lead, follower, trumpSuit) === false;
    const playerWon = playerWasLead ? leadWins : !leadWins;
    const points = playerCard.value + aiCard.value;
    if (playerWon) { setPlayerScore(score => score + points); vibrate("complete"); } else { setAiScore(score => score + points); vibrate("error"); }
    window.setTimeout(() => drawAfterTrick(playerWon, playerHand.filter(card => card.id !== playerCard.id), aiHand.filter(card => card.id !== aiCard.id)), 450);
  }, [aiHand, drawAfterTrick, playerHand, trumpSuit, vibrate]);

  const playPlayerCard = (card: Card) => {
    if (gameOver || animating || tablePlayer || (playerLeads && tableAi) || (!playerLeads && !tableAi)) return;
    setAnimating(true); setPreviewCard(undefined); vibrate("progress"); setTablePlayer(card);
    if (playerLeads) {
      setStatus("CARD DEPLOYED. Awaiting Virtual Opponent response...");
      window.setTimeout(() => { const aiCard = aiHand[Math.floor(Math.random() * aiHand.length)]; setTableAi(aiCard); setStatus("VIRTUAL OPPONENT DEPLOYED. Awaiting your counter."); resolve(card, aiCard, true); }, 500);
    } else if (tableAi) resolve(card, tableAi, false);
  };

  useEffect(() => {
    if (!gameOver && !playerLeads && !tableAi && !tablePlayer && aiHand.length) {
      setStatus("VIRTUAL OPPONENT IS CALCULATING...");
      const timer = window.setTimeout(() => { const aiCard = aiHand[Math.floor(Math.random() * aiHand.length)]; setTableAi(aiCard); setStatus("VIRTUAL OPPONENT DEPLOYED. Awaiting your counter."); setAnimating(false); }, 650);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [aiHand, gameOver, playerLeads, tableAi, tablePlayer]);

  const playerCanAct = !gameOver && !animating && ((playerLeads && !tablePlayer) || (!playerLeads && !!tableAi && !tablePlayer));
  return <section className="cantina-briscola-screen">
    <div className="cantina-score-row"><div><span>OPPONENT</span><strong>{aiScore} PTS</strong></div><button type="button" onClick={onBack} className="cantina-back-button">← <span>Back</span></button></div>
    <p aria-live="polite" className="cantina-status-line">{status}</p>
    <div className="cantina-opponent-hand">{aiHand.slice(0, 3).map(card => <CardFace key={card.id} hidden />)}</div>
    <div className="cantina-deck-row"><div className="cantina-trump-badge">BRISCOLA: {trumpSuit || "DRAWN"}</div><div className="cantina-deck-pile"><CardFace hidden={deck.length === 0} /><span className="cantina-deck-count">{deck.length > 0 ? deck.length : ""}</span></div>{trump && <CardFace card={trump} deckRegion={deckRegion} onClick={() => setPreviewCard(trump)} />}</div>
    <div className="cantina-play-area"><div>{tableAi ? <CardFace card={tableAi} deckRegion={deckRegion} onClick={() => setPreviewCard(tableAi)} /> : <div className="cantina-card-slot" />}</div><div>{tablePlayer ? <CardFace card={tablePlayer} deckRegion={deckRegion} onClick={() => setPreviewCard(tablePlayer)} /> : <div className="cantina-card-slot" />}</div></div>
    <div className="cantina-player-hand"><div className="cantina-hand-label">YOUR HAND · {playerHand.length}</div><div className="cantina-hand-cards">{playerHand.slice(0, 3).map(card => <div className={playerCanAct ? "cantina-tappable-card" : "cantina-muted-card"} key={card.id}><CardFace card={card} deckRegion={deckRegion} active={playerCanAct} onClick={() => playerCanAct ? playPlayerCard(card) : setPreviewCard(card)} /></div>)}</div></div>
    <div className="cantina-player-score"><div><span>OPERATOR INTEGRITY</span><strong>{playerScore} PTS</strong></div></div>
    <button type="button" onClick={onBack} className="cantina-abort-button">ABORT SIMULATION</button>
    {gameOver && <div className="cantina-gameover"><div><h2>{playerScore > aiScore ? "VICTORY SECURED" : playerScore < aiScore ? "SYSTEM COMPROMISED" : "STALEMATE"}</h2><p>Operator {playerScore} · Virtual Opponent {aiScore}</p><button type="button" onClick={startNewGame}>REINITIALIZE DECK</button></div></div>}
    {previewCard && <div className="cantina-card-preview" role="dialog" aria-label="Card preview" onClick={() => setPreviewCard(undefined)}><CardFace card={previewCard} deckRegion={deckRegion} /><small>Tap to close</small></div>}
  </section>;
}

function ScoponeEngine({ onBack }: { onBack: () => void }) {
  return <section className="grid flex-1 place-items-center rounded-2xl border border-white/10 bg-black/50 p-6 text-center"><div className="max-w-md rounded-2xl border border-blue-400/40 bg-black/70 p-7"><div className="mb-3 text-5xl">🧹</div><h2 className="mb-3 text-2xl font-black text-blue-400">SCOPONE PROTOTYPE</h2><p className="mb-5 text-sm leading-relaxed text-white/70">The 2v2 capture matrix, Primiera scoring, and memory persistence are queued for the next archive patch. Use Briscola for the live tactical table.</p><div className="mb-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[45%] bg-blue-500" /></div><button type="button" onClick={onBack} className="rounded-lg bg-white/10 px-4 py-2 text-xs font-bold">RETURN TO CANTINA</button></div></section>;
}

export const CANTINA_TRACKS = [
  { name: "TARANTELLA KINETIC", tempo: 280, notes: [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23] },
  { name: "VENETIAN AMBIENCE", tempo: 520, notes: [220, 261.63, 329.63, 392, 329.63, 261.63, 246.94, 196] },
  { name: "TACTICAL ACOUSTIC", tempo: 360, notes: [196, 246.94, 293.66, 369.99, 293.66, 246.94, 220, 164.81] },
] as const;

function playCantinaNote(context: AudioContext, frequency: number, duration: number, index: number) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = index % 4 === 0 ? "triangle" : "sine";
  oscillator.frequency.setValueAtTime(frequency, context.currentTime);
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.045, context.currentTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + duration + 0.03);
}

function DeckPreview({ region, selected, onSelect }: { region: DeckRegion; selected: boolean; onSelect: () => void }) {
  const config = DECK_MATRICES[region];
  const previewSuit = config.suits[region === "alpina" ? 1 : 0];
  return <button type="button" onClick={onSelect} aria-pressed={selected} className={`cantina-deck-choice ${selected ? "is-selected" : ""}`}><div className={`cantina-deck-preview cantina-deck-preview-${region}`}><span className="cantina-preview-back">{config.backLabel || "PACIN"}</span><span className="cantina-preview-face"><b>K</b><em>{previewSuit.symbol}</em></span><span className="cantina-preview-pip">{previewSuit.symbol} {previewSuit.symbol}</span></div><strong>{config.name}</strong>{selected && <small>CURRENT</small>}</button>;
}

export default function PacinCantina() {
  const [view, setView] = useState<ViewState>("dashboard");
  const [deckRegion, setDeckRegion] = useState<DeckRegion>(() => {
    const stored = window.localStorage.getItem("pacincantina_card_deck") as DeckRegion | null;
    return stored && stored in DECK_MATRICES ? stored : "napoletane";
  });
  const [pin, setPin] = useState("");
  const [savedPin, setSavedPin] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTrack, setActiveTrack] = useState(0);
  const { soundEnabled } = useSound();
  const audioContextRef = useRef<AudioContext | null>(null);
  const musicTimerRef = useRef<number | null>(null);
  const noteIndexRef = useRef(0);

  useEffect(() => { const stored = window.localStorage.getItem("pacincantina_pin"); if (stored) { setSavedPin(stored); setView("locked"); } }, []);
  useEffect(() => { window.localStorage.setItem("pacincantina_card_deck", deckRegion); }, [deckRegion]);
  const unlock = () => { if (pin === savedPin) setView("dashboard"); else if (!savedPin && pin) { window.localStorage.setItem("pacincantina_pin", pin); setSavedPin(pin); setView("dashboard"); } else void pacinConfirm("The PIN is not valid.", "PacinPlay"); };
  const stopMusic = useCallback(() => {
    if (musicTimerRef.current !== null) window.clearInterval(musicTimerRef.current);
    musicTimerRef.current = null;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== "closed") void context.close();
  }, []);
  const startMusic = useCallback(() => {
    if (!soundEnabled || musicTimerRef.current !== null) return;
    const AudioContextConstructor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;
    const context = audioContextRef.current ?? new AudioContextConstructor();
    audioContextRef.current = context;
    void context.resume();
    const track = CANTINA_TRACKS[activeTrack];
    noteIndexRef.current = 0;
    const tick = () => { const index = noteIndexRef.current; playCantinaNote(context, track.notes[index % track.notes.length], Math.max(0.12, track.tempo / 1000 * 0.8), index); noteIndexRef.current = index + 1; };
    tick();
    musicTimerRef.current = window.setInterval(tick, track.tempo);
  }, [activeTrack, soundEnabled]);
  useEffect(() => { if (!soundEnabled && isPlaying) { stopMusic(); setIsPlaying(false); } }, [isPlaying, soundEnabled, stopMusic]);
  useEffect(() => { if (isPlaying) { stopMusic(); startMusic(); } }, [activeTrack, isPlaying, startMusic, stopMusic]);
  useEffect(() => () => stopMusic(), [stopMusic]);
  const toggleMusic = () => { if (isPlaying) { stopMusic(); setIsPlaying(false); } else if (soundEnabled) { startMusic(); setIsPlaying(true); } };
  const header = <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3"><div className="flex items-center gap-3"><img src={PACINCANTINA_LOGO} alt="PacinPlay" className="h-11 w-11 rounded-xl border border-amber-500/50 object-cover" /><div><h1 className="text-lg font-black leading-none text-amber-500 [text-shadow:1px_1px_0_#000]">PacinCantina</h1><p className="mt-1 text-[10px] uppercase tracking-widest text-white/50">Italian archive · local table</p></div></div><div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/50 p-2"><button type="button" aria-label="Toggle cantina audio" onClick={toggleMusic} disabled={!soundEnabled} className={`rounded-md px-2 py-1 text-xs ${isPlaying ? "bg-amber-500 text-black" : "bg-white/10"}`}>{isPlaying ? "⏸ MUSIC" : "▶ MUSIC"}</button><select aria-label="Cantina audio track" value={activeTrack} onChange={event => setActiveTrack(Number(event.target.value))} className="max-w-[150px] bg-transparent text-[10px] text-white outline-none">{CANTINA_TRACKS.map((track, index) => <option className="bg-slate-900" key={track.name} value={index}>{track.name}</option>)}</select>{!soundEnabled && <span className="text-[9px] text-red-300">GLOBAL SOUND OFF</span>}</div></header>;

  if (view === "locked") return <main className="mx-auto flex min-h-[70vh] w-full max-w-5xl flex-col rounded-3xl border-2 border-amber-600 bg-slate-900 p-4 text-white sm:p-6"><div className="grid flex-1 place-items-center text-center"><div><div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full border-2 border-amber-500 bg-amber-500/10 text-4xl">🍷</div><h2 className="mb-2 text-2xl font-black text-amber-500">CANTINA SECURED</h2><p className="mb-6 text-xs text-white/50">Enter an Operator PIN to access recreational archives.</p><input autoFocus type="password" inputMode="numeric" placeholder="PIN" value={pin} onChange={event => setPin(event.target.value)} onKeyDown={event => { if (event.key === "Enter") unlock(); }} className="mb-3 block w-full max-w-xs rounded-xl border border-white/20 bg-black/50 px-5 py-3 text-center text-2xl tracking-[.5em] text-amber-500 outline-none focus:border-amber-500" /><button type="button" onClick={unlock} className="w-full max-w-xs rounded-xl bg-amber-500 py-3 font-black text-black">ACCESS</button></div></div></main>;

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-5xl flex-col gap-4 rounded-3xl border-2 border-amber-600 bg-slate-900 p-3 text-white shadow-2xl sm:min-h-[700px] sm:p-5">{header}{view === "dashboard" && <section className="flex flex-1 flex-col justify-center gap-5"><div className="cantina-deck-picker"><div className="flex items-end justify-between gap-3"><div><span className="cantina-kicker">CARD ARCHIVE · BRISCOLA READY</span><span className="sr-only">Settings · Card Deck · Deck Matrix Selection</span><h2 className="text-2xl font-black uppercase tracking-tight text-amber-400">CHOOSE YOUR DECK</h2><p className="text-xs text-white/60">40 cards · same Briscola rules · your selection saves on this device.</p></div><span className="rounded-full border border-amber-400/40 px-3 py-1 text-[10px] font-bold uppercase text-amber-300">{DECK_MATRICES[deckRegion].name}</span></div><div className="cantina-deck-choice-grid">{(["napoletane", "piemontese", "spagnola", "alpina"] as DeckRegion[]).map(region => <DeckPreview key={region} region={region} selected={deckRegion === region} onSelect={() => setDeckRegion(region)} />)}</div><button type="button" onClick={() => setView("briscola")} className="cantina-play-deck">PLAY WITH THIS DECK →</button></div><div className="grid gap-4 sm:grid-cols-2"><button type="button" onClick={() => setView("briscola")} className="rounded-2xl border border-white/10 bg-black/40 p-6 text-left transition hover:border-amber-500"><div className="mb-3 text-4xl">🗡️</div><h2 className="text-2xl font-black text-amber-500">BRISCOLA</h2><p className="mt-2 text-xs leading-relaxed text-white/60">Live 1v1 trick-taking with trump hierarchy, regional decks, draw order, scoring, and Virtual Opponent response.</p><span className="mt-4 inline-block rounded bg-emerald-500/10 px-3 py-1 text-[10px] uppercase tracking-widest text-emerald-400">Ready for execution</span></button><button type="button" onClick={() => setView("scopone")} className="rounded-2xl border border-white/10 bg-black/40 p-6 text-left transition hover:border-blue-400"><div className="mb-3 text-4xl">🧹</div><h2 className="text-2xl font-black text-blue-400">SCOPONE</h2><p className="mt-2 text-xs leading-relaxed text-white/60">Archive entry for the 2v2 board-clearing and Primiera scoring protocol.</p><span className="mt-4 inline-block rounded bg-amber-500/10 px-3 py-1 text-[10px] uppercase tracking-widest text-amber-400">Training archive</span></button></div></section>}{view === "briscola" && <BriscolaEngine deckRegion={deckRegion} onBack={() => setView("dashboard")} />}{view === "scopone" && <ScoponeEngine onBack={() => setView("dashboard")} />}</main>;
}

export { CardFace, BriscolaEngine, ScoponeEngine };
