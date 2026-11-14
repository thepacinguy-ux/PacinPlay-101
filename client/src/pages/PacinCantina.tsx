import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";
import { useSound } from "@/contexts/SoundContext";
import { PACINCANTINA_LOGO } from "@/const";

export type ViewState = "locked" | "dashboard" | "briscola" | "scopone";
export type DeckRegion = "neapolitan" | "napoletane" | "sicilian" | "milanese";
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type SuitConfig = { id: string; symbol: string };
export type Card = { id: string; suit: string; rank: Rank; value: number; symbol: string; color?: string };

export const DECK_MATRICES: Record<DeckRegion, { name: string; suits: SuitConfig[] }> = {
  neapolitan: { name: "Napoletane (Spanish Suits)", suits: [{ id: "Denari", symbol: "🟡" }, { id: "Coppe", symbol: "🍷" }, { id: "Spade", symbol: "⚔️" }, { id: "Bastoni", symbol: "🪵" }] },
  napoletane: { name: "NAPOLETANE DECK", suits: [{ id: "Denari", symbol: "🟡" }, { id: "Coppe", symbol: "🍷" }, { id: "Bastoni", symbol: "🪵" }, { id: "Spade", symbol: "⚔️" }] },
  sicilian: { name: "Siciliane (Spanish Suits)", suits: [{ id: "Denari", symbol: "💠" }, { id: "Coppe", symbol: "🏺" }, { id: "Spade", symbol: "🗡️" }, { id: "Bastoni", symbol: "🌿" }] },
  milanese: { name: "Milanesi (French Suits)", suits: [{ id: "Cuori", symbol: "❤️" }, { id: "Quadri", symbol: "♦️" }, { id: "Fiori", symbol: "♣️" }, { id: "Picche", symbol: "♠️" }] },
};

export const NAPOLETANE_SHEET_ASSET = "/manus-storage/109628_2268ab91.jpg";
export const NAPOLETANE_SUIT_ORDER = ["Denari", "Coppe", "Bastoni", "Spade"] as const;

export const BRISCOLA_VALUES: Record<Rank, number> = { 1: 11, 2: 0, 3: 10, 4: 0, 5: 0, 6: 0, 7: 0, 8: 2, 9: 3, 10: 4 };

export function generateDeck(region: DeckRegion, random: () => number = Math.random): Card[] {
  const deck: Card[] = [];
  for (const suit of DECK_MATRICES[region].suits) {
    for (let rank = 1; rank <= 10; rank += 1) {
      const typedRank = rank as Rank;
      deck.push({ id: `${suit.id}-${rank}`, suit: suit.id, rank: typedRank, value: BRISCOLA_VALUES[typedRank], symbol: suit.symbol, color: region === "milanese" && /Cuori|Quadri/.test(suit.id) ? "#ef4444" : "#0f172a" });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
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
  const rank = card.rank === 1 ? "A" : card.rank === 8 ? "J" : card.rank === 9 ? "Q" : card.rank === 10 ? "K" : card.rank;
  if (deckRegion === "napoletane") {
    const suitIndex = NAPOLETANE_SUIT_ORDER.indexOf(card.suit as typeof NAPOLETANE_SUIT_ORDER[number]);
    const column = card.rank - 1;
    return <button type="button" aria-label={`${rank} of ${card.suit} — Napoletane Deck`} onClick={onClick} className={`cantina-napoletane-face ${active ? "is-active" : ""}`} style={{ backgroundImage: `url(${NAPOLETANE_SHEET_ASSET})`, backgroundPosition: `${column * 11.1111}% ${Math.max(0, suitIndex) * 33.3333}%` }} />;
  }
  return <button type="button" aria-label={`${rank} of ${card.suit}`} onClick={onClick} className={`h-28 w-20 shrink-0 rounded-xl bg-slate-50 p-2 text-left text-slate-950 shadow-2xl transition-transform ${active ? "ring-4 ring-amber-500 hover:-translate-y-2" : "opacity-90"}`}>
    <span className="font-serif text-lg font-black" style={{ color: card.color }}>{rank}</span><span className="flex h-16 items-center justify-center text-3xl">{card.symbol}</span><span className="block rotate-180 text-right font-serif text-lg font-black" style={{ color: card.color }}>{rank}</span>
  </button>;
}

function BriscolaEngine({ deckRegion, onBack }: { deckRegion: DeckRegion; onBack: () => void }) {
  const { vibrate } = useHaptics();
  const [deck, setDeck] = useState<Card[]>([]);
  const [trump, setTrump] = useState<Card>();
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [aiHand, setAiHand] = useState<Card[]>([]);
  const [tablePlayer, setTablePlayer] = useState<Card>();
  const [tableAi, setTableAi] = useState<Card>();
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [playerLeads, setPlayerLeads] = useState(true);
  const [status, setStatus] = useState("YOUR TURN: deploy an asset.");
  const [gameOver, setGameOver] = useState(false);
  const trumpSuit = trump?.suit;

  const startNewGame = useCallback(() => {
    const cards = generateDeck(deckRegion);
    const nextPlayer = cards.splice(0, 3);
    const nextAi = cards.splice(0, 3);
    const nextTrump = cards.pop();
    setDeck(cards); setPlayerHand(nextPlayer); setAiHand(nextAi); setTrump(nextTrump); setTablePlayer(undefined); setTableAi(undefined);
    setPlayerScore(0); setAiScore(0); setPlayerLeads(true); setGameOver(false); setStatus("YOUR TURN: deploy an asset.");
    vibrate("progress");
  }, [deckRegion, vibrate]);

  useEffect(() => { startNewGame(); }, [startNewGame]);

  const drawAfterTrick = useCallback((playerWon: boolean, nextPlayer: Card[], nextAi: Card[]) => {
    const nextDeck = [...deck];
    if (nextDeck.length) {
      const first = nextDeck.shift()!;
      const second = nextDeck.shift() ?? trump;
      if (second) playerWon ? nextAi.push(second) : nextPlayer.push(second);
      playerWon ? nextPlayer.push(first) : nextAi.push(first);
    }
    setDeck(nextDeck); setPlayerHand(nextPlayer); setAiHand(nextAi); setTablePlayer(undefined); setTableAi(undefined); setPlayerLeads(playerWon);
    if (!nextPlayer.length && !nextAi.length) { setGameOver(true); setStatus("SIMULATION CONCLUDED."); vibrate("complete"); }
    else setStatus(playerWon ? "TRICK WON. You maintain initiative." : "TRICK LOST. Virtual Opponent takes initiative.");
  }, [deck, trump, vibrate]);

  const resolve = useCallback((playerCard: Card, aiCard: Card, playerWasLead: boolean) => {
    if (!trumpSuit) return;
    const lead = playerWasLead ? playerCard : aiCard;
    const follower = playerWasLead ? aiCard : playerCard;
    const leadWins = compareBriscolaCards(lead, follower, trumpSuit);
    const playerWon = playerWasLead ? leadWins : !leadWins;
    const points = playerCard.value + aiCard.value;
    if (playerWon) { setPlayerScore(score => score + points); vibrate("complete"); } else { setAiScore(score => score + points); vibrate("error"); }
    window.setTimeout(() => drawAfterTrick(playerWon, playerHand.filter(card => card.id !== playerCard.id), aiHand.filter(card => card.id !== aiCard.id)), 450);
  }, [aiHand, drawAfterTrick, playerHand, trumpSuit, vibrate]);

  const playPlayerCard = (card: Card) => {
    if (gameOver || tablePlayer || (playerLeads && tableAi) || (!playerLeads && !tableAi)) return;
    vibrate("progress"); setTablePlayer(card);
    if (playerLeads) {
      setStatus("ASSET DEPLOYED. Awaiting Virtual Opponent response...");
      window.setTimeout(() => { const aiCard = aiHand[Math.floor(Math.random() * aiHand.length)]; setTableAi(aiCard); resolve(card, aiCard, true); }, 500);
    } else if (tableAi) resolve(card, tableAi, false);
  };

  useEffect(() => {
    if (!gameOver && !playerLeads && !tableAi && !tablePlayer && aiHand.length) {
      setStatus("VIRTUAL OPPONENT IS CALCULATING...");
      const timer = window.setTimeout(() => { const aiCard = aiHand[Math.floor(Math.random() * aiHand.length)]; setTableAi(aiCard); setStatus("VIRTUAL OPPONENT DEPLOYED. Awaiting your counter."); }, 650);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [aiHand, gameOver, playerLeads, tableAi, tablePlayer]);

  return <section className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-auto rounded-2xl border border-white/10 bg-black/50 p-3 sm:p-5">
    {gameOver && <div className="absolute inset-0 z-10 grid place-items-center rounded-2xl bg-black/90 p-6 text-center"><div><h2 className="text-3xl font-black text-amber-400">{playerScore > aiScore ? "VICTORY SECURED" : playerScore < aiScore ? "SYSTEM COMPROMISED" : "STALEMATE"}</h2><p className="my-4 text-white/70">Operator {playerScore} · Virtual Opponent Hostile {aiScore}</p><button type="button" onClick={startNewGame} className="rounded-xl bg-amber-500 px-6 py-3 font-black text-black">REINITIALIZE DECK</button></div></div>}
    <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-widest text-red-400">Hostile Intelligence</p><p className="font-mono text-xl">{aiScore} PTS</p></div><div className="flex max-w-[55vw] gap-1 overflow-hidden">{aiHand.map(card => <CardFace key={card.id} hidden />)}</div></div>
    <div className="flex min-h-[250px] flex-1 flex-col items-center justify-center gap-5"><p aria-live="polite" className="pacin-status text-center text-xs uppercase tracking-widest text-white/55">{status}</p><div className="flex flex-wrap items-center justify-center gap-5"><div className="flex items-center gap-2"><CardFace hidden={deck.length === 0} /><span className="rounded-full bg-white px-2 py-1 text-xs font-black text-black">{deck.length}</span>{trump && <CardFace card={trump} deckRegion={deckRegion} />}</div><div className="flex min-h-36 min-w-[190px] items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-3">{tableAi ? <CardFace card={tableAi} deckRegion={deckRegion} /> : <div className="h-28 w-20 rounded-xl border-2 border-dashed border-white/10" />}{tablePlayer ? <CardFace card={tablePlayer} deckRegion={deckRegion} /> : <div className="h-28 w-20 rounded-xl border-2 border-dashed border-white/10" />}</div></div></div>
    <div className="flex items-end justify-between gap-3"><div className="flex min-w-0 gap-2 overflow-x-auto pb-1">{playerHand.map(card => <CardFace key={card.id} card={card} deckRegion={deckRegion} active={!gameOver && ((playerLeads && !tablePlayer) || (!playerLeads && !!tableAi && !tablePlayer))} onClick={() => playPlayerCard(card)} />)}</div><div className="text-right"><p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Operator Integrity</p><p className="font-mono text-xl">{playerScore} PTS</p></div></div>
    <button type="button" onClick={onBack} className="self-start rounded-lg bg-white/10 px-3 py-2 text-xs font-bold">ABORT SIMULATION</button>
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

export default function PacinCantina() {
  const [view, setView] = useState<ViewState>("dashboard");
  const [deckRegion, setDeckRegion] = useState<DeckRegion>(() => {
    const stored = window.localStorage.getItem("pacincantina_card_deck") as DeckRegion | null;
    return stored && stored in DECK_MATRICES ? stored : "neapolitan";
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
  const unlock = () => { if (pin === savedPin) setView("dashboard"); else if (!savedPin && pin) { window.localStorage.setItem("pacincantina_pin", pin); setSavedPin(pin); setView("dashboard"); } else window.alert("ERR: INVALID PIN"); };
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
  const header = <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3"><div className="flex items-center gap-3"><img src={PACINCANTINA_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-11 w-11 rounded-xl border border-amber-500/50 object-cover" /><div><h1 className="text-lg font-black leading-none text-amber-500 [text-shadow:1px_1px_0_#000]">PacinCantina</h1><p className="mt-1 text-[10px] uppercase tracking-widest text-white/50">Italian archive · local table</p></div></div><div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/50 p-2"><button type="button" aria-label="Toggle cantina audio" onClick={toggleMusic} disabled={!soundEnabled} className={`rounded-md px-2 py-1 text-xs ${isPlaying ? "bg-amber-500 text-black" : "bg-white/10"}`}>{isPlaying ? "⏸ MUSIC" : "▶ MUSIC"}</button><select aria-label="Cantina audio track" value={activeTrack} onChange={event => setActiveTrack(Number(event.target.value))} className="max-w-[150px] bg-transparent text-[10px] text-white outline-none">{CANTINA_TRACKS.map((track, index) => <option className="bg-slate-900" key={track.name} value={index}>{track.name}</option>)}</select>{!soundEnabled && <span className="text-[9px] text-red-300">GLOBAL SOUND OFF</span>}</div></header>;

  if (view === "locked") return <main className="mx-auto flex min-h-[70vh] w-full max-w-5xl flex-col rounded-3xl border-2 border-amber-600 bg-slate-900 p-4 text-white sm:p-6"><div className="grid flex-1 place-items-center text-center"><div><div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full border-2 border-amber-500 bg-amber-500/10 text-4xl">🍷</div><h2 className="mb-2 text-2xl font-black text-amber-500">CANTINA SECURED</h2><p className="mb-6 text-xs text-white/50">Enter an Operator PIN to access recreational archives.</p><input autoFocus type="password" inputMode="numeric" placeholder="PIN" value={pin} onChange={event => setPin(event.target.value)} onKeyDown={event => { if (event.key === "Enter") unlock(); }} className="mb-3 block w-full max-w-xs rounded-xl border border-white/20 bg-black/50 px-5 py-3 text-center text-2xl tracking-[.5em] text-amber-500 outline-none focus:border-amber-500" /><button type="button" onClick={unlock} className="w-full max-w-xs rounded-xl bg-amber-500 py-3 font-black text-black">ACCESS</button></div></div></main>;

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-5xl flex-col gap-4 rounded-3xl border-2 border-amber-600 bg-slate-900 p-3 text-white shadow-2xl sm:min-h-[700px] sm:p-5">{header}{view === "dashboard" && <section className="flex flex-1 flex-col justify-center gap-5"><div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/40 p-4 sm:flex-row"><div><h2 className="text-sm font-bold uppercase tracking-widest text-amber-500">Settings · Card Deck <span className="sr-only">Deck Matrix Selection</span></h2><p className="text-[10px] text-white/50">Choose the deck used by all Cantina card games.</p></div><div className="flex flex-wrap justify-center gap-2">{(Object.keys(DECK_MATRICES) as DeckRegion[]).map(region => <button type="button" key={region} aria-pressed={deckRegion === region} onClick={() => setDeckRegion(region)} className={`rounded-lg px-3 py-2 text-xs font-bold uppercase ${deckRegion === region ? "bg-amber-500 text-black" : "bg-white/10 text-white/70"}`}>{region === "napoletane" ? "NAPOLETANE DECK" : region}</button>)}</div></div><div className="grid gap-4 sm:grid-cols-2"><button type="button" onClick={() => setView("briscola")} className="rounded-2xl border border-white/10 bg-black/40 p-6 text-left transition hover:border-amber-500"><div className="mb-3 text-4xl">🗡️</div><h2 className="text-2xl font-black text-amber-500">BRISCOLA</h2><p className="mt-2 text-xs leading-relaxed text-white/60">Live 1v1 trick-taking with trump hierarchy, regional decks, draw order, scoring, and Virtual Opponent response.</p><span className="mt-4 inline-block rounded bg-emerald-500/10 px-3 py-1 text-[10px] uppercase tracking-widest text-emerald-400">Ready for execution</span></button><button type="button" onClick={() => setView("scopone")} className="rounded-2xl border border-white/10 bg-black/40 p-6 text-left transition hover:border-blue-400"><div className="mb-3 text-4xl">🧹</div><h2 className="text-2xl font-black text-blue-400">SCOPONE</h2><p className="mt-2 text-xs leading-relaxed text-white/60">Archive entry for the 2v2 board-clearing and Primiera scoring protocol.</p><span className="mt-4 inline-block rounded bg-amber-500/10 px-3 py-1 text-[10px] uppercase tracking-widest text-amber-400">Training archive</span></button></div></section>}{view === "briscola" && <BriscolaEngine deckRegion={deckRegion} onBack={() => setView("dashboard")} />}{view === "scopone" && <ScoponeEngine onBack={() => setView("dashboard")} />}</main>;
}

export { CardFace, BriscolaEngine, ScoponeEngine };
