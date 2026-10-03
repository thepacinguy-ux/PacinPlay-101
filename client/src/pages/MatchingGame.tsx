import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Download, RotateCcw, Sparkles } from "lucide-react";
import { PACINGLEICH_LOGO } from "@/const";
import { Link } from "wouter";
import OfflineInstallModal from "@/components/OfflineInstallModal";
import {
  buildMatchingDeck,
  isMatchingPair,
  matchingAccuracy,
  matchingLevelComplete,
  matchingLevelSummary,
  MATCHING_LEVELS,
  type MatchingCard,
  type MatchingLevel,
} from "@shared/matchingGame";
import ProductionCredit from "@/components/ProductionCredit";

const LEVELS: MatchingLevel[] = ["easy", "medium", "hard"];

export default function MatchingGame() {
  const [level, setLevel] = useState<MatchingLevel>("easy");
  const [deck, setDeck] = useState<MatchingCard[]>(() => buildMatchingDeck("easy"));
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);

  const matchedPairs = matchedIds.length;
  const complete = matchingLevelComplete(matchedPairs, level);
  const accuracy = matchingAccuracy(moves, matchedPairs);
  const levelConfig = MATCHING_LEVELS[level];

  const startLevel = useCallback((nextLevel: MatchingLevel) => {
    setLevel(nextLevel);
    setDeck(buildMatchingDeck(nextLevel));
    setFlipped([]);
    setMatchedIds([]);
    setMoves(0);
    setLocked(false);
  }, []);

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [firstId, secondId] = flipped;
    const first = deck.find((card) => card.cardId === firstId) ?? null;
    const second = deck.find((card) => card.cardId === secondId) ?? null;
    if (isMatchingPair(first, second)) {
      setMatchedIds((current) => [...current, first?.id ?? ""]);
      setFlipped([]);
      setLocked(false);
      return;
    }
    setLocked(true);
    const timer = window.setTimeout(() => {
      setFlipped([]);
      setLocked(false);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [flipped, deck]);

  const toggleCard = (card: MatchingCard) => {
    if (locked || flipped.includes(card.cardId) || matchedIds.includes(card.id) || flipped.length >= 2) return;
    const next = [...flipped, card.cardId];
    setFlipped(next);
    if (next.length === 2) setMoves((current) => current + 1);
  };

  const isVisible = (card: MatchingCard) => flipped.includes(card.cardId) || matchedIds.includes(card.id);
  const summary = useMemo(() => matchingLevelSummary(level, moves, matchedPairs), [level, moves, matchedPairs]);

  return (
    <main className="min-h-screen bg-[#0f172a] text-white px-4 py-5 sm:px-6">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 border-b border-sky-400/30 pb-4">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-sky-300 hover:text-white"><ArrowLeft size={16} /> PacinGame</Link>
        <button type="button" onClick={() => setInstallOpen(true)} className="inline-flex items-center gap-2 rounded-xl border-2 border-sky-300 bg-sky-400 px-3 py-2 text-xs font-black uppercase tracking-wider text-slate-950 shadow-[3px_3px_0_#000] active:translate-y-0.5"><Download size={15} /> Offline Play</button>
      </header>

      <section className="mx-auto w-full max-w-5xl pt-7 text-center">
        <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-orange-300/60 bg-orange-300/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-orange-300"><Sparkles size={13} /> PacinGleich Protocol</div>
        <div className="mx-auto mb-4 w-28 overflow-hidden rounded-2xl border-2 border-orange-400 bg-slate-950 shadow-[4px_4px_0_#000] sm:w-36"><img src={PACINGLEICH_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-auto w-full" /></div>
        <h1 className="text-4xl font-black uppercase tracking-tight sm:text-6xl">Pacin<span className="text-orange-400">Gleich</span></h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">Pair standard emojis and the supplied PacinGuy Productions artwork across up to sixteen image slots. Flip two cards, secure the match, and clear the board with disciplined recall.</p>
      </section>

      <section className="mx-auto mt-6 w-full max-w-5xl rounded-2xl border-2 border-sky-300/50 bg-slate-900/80 p-4 shadow-[5px_5px_0_rgba(56,189,248,0.25)] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">Select training level</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {LEVELS.map((item) => (
                <button key={item} type="button" onClick={() => startLevel(item)} className={`rounded-lg border-2 px-3 py-2 text-xs font-black uppercase tracking-wider transition ${level === item ? "border-white bg-sky-300 text-slate-950 shadow-[3px_3px_0_#000]" : "border-slate-600 bg-slate-800 text-slate-300 hover:border-sky-300"}`} aria-pressed={level === item}>{MATCHING_LEVELS[item].label}<span className="mt-1 block text-[9px] opacity-70">{MATCHING_LEVELS[item].pairs} pairs</span></button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2"><strong className="block text-xl text-sky-300">{moves}</strong><span className="text-[9px] font-black uppercase text-slate-500">Moves</span></div>
            <div className="rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2"><strong className="block text-xl text-emerald-300">{matchedPairs}/{levelConfig.pairs}</strong><span className="text-[9px] font-black uppercase text-slate-500">Pairs</span></div>
            <div className="rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2"><strong className="block text-xl text-amber-300">{accuracy}%</strong><span className="text-[9px] font-black uppercase text-slate-500">Efficiency</span></div>
          </div>
        </div>

        <div className={`mx-auto mt-6 grid max-w-[720px] gap-2 sm:gap-3 ${level === "hard" ? "grid-cols-4 sm:grid-cols-8" : "grid-cols-4"}`} aria-label={`${levelConfig.label} matching board`}>
          {deck.map((card) => {
            const visible = isVisible(card);
            return <button key={card.cardId} type="button" onClick={() => toggleCard(card)} aria-label={visible ? `Reveal ${card.label}` : "Hidden matching card"} className={`relative aspect-square min-h-[62px] overflow-hidden rounded-xl border-2 transition duration-200 sm:min-h-[78px] ${matchedIds.includes(card.id) ? "scale-[0.96] border-emerald-300 bg-emerald-400/80" : visible ? "rotate-y-180 border-sky-300 bg-slate-700" : "border-slate-600 bg-slate-800 hover:-translate-y-1 hover:border-sky-300"}`}>
              {visible ? (card.kind === "image" ? <img src={card.src} alt="PacinGuy Productions- PcinGame Universe" className="h-full w-full object-cover" /> : <span className="text-3xl sm:text-4xl">{card.label}</span>) : <span className="text-2xl font-black text-sky-300">?</span>}
              {matchedIds.includes(card.id) && <span className="absolute right-1 top-1 rounded-full bg-emerald-950/80 p-1 text-emerald-200"><Check size={12} /></span>}
            </button>;
          })}
        </div>

        <div className="mt-6 flex flex-col items-center gap-3 text-center">
          {complete ? <div className="w-full rounded-xl border-2 border-emerald-300 bg-emerald-300/10 p-4"><p className="text-lg font-black uppercase text-emerald-300">Level cleared.</p><p className="mt-1 text-sm text-slate-200">{summary}</p><button type="button" className="mt-3 inline-flex items-center gap-2 rounded-lg border-2 border-white bg-white px-4 py-2 text-xs font-black uppercase text-slate-950 shadow-[3px_3px_0_#000]" onClick={() => startLevel(level)}><RotateCcw size={14} /> Replay Level</button></div> : <p className="text-xs text-slate-400">{locked ? "Cards are resetting. Hold the pattern." : "Choose two cards to reveal a pair."}</p>}
        </div>
      </section>
      <div className="mx-auto mt-5 w-full max-w-5xl"><ProductionCredit /></div>
      {installOpen && <OfflineInstallModal onClose={() => setInstallOpen(false)} />}
    </main>
  );
}
