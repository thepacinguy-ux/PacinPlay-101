import { useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { useLocation } from "wouter";
import { PACINSOLITAIRE_LOGO } from "@/const";
import { Card, Card as CardType, SolitaireSelection, SolitaireState, SUITS, createSolitaireState, drawSolitaireStock, getRankString, moveSolitaireCards, restartSolitaire } from "@shared/pacinSolitaire";

const backCard: CardType = { id: "back", suit: "♠", rank: 1, color: "black", isFaceUp: false };

export default function PacinSolitaire() {
  const [, navigate] = useLocation();
  const [state, setState] = useState<SolitaireState>(() => createSolitaireState());
  const [selected, setSelected] = useState<SolitaireSelection | null>(null);
  const [showRules, setShowRules] = useState(false);
  const selectOrMove = (next: SolitaireSelection) => {
    if (!selected) { setSelected(next); return; }
    if (selected.source === next.source && selected.colIdx === next.colIdx && selected.cardIdx === next.cardIdx) { setSelected(null); return; }
    setSelected(next);
  };
  const moveToTableau = (index: number) => { if (!selected) return; const next = moveSolitaireCards(state, selected, { type: "tableau", index }); setState(next); setSelected(next.error ? selected : null); };
  const moveToFoundation = (index: number) => { if (!selected) return; const next = moveSolitaireCards(state, selected, { type: "foundation", index }); setState(next); setSelected(next.error ? selected : null); };
  const cardClass = (card?: CardType, selectedCard = false) => `flex h-16 w-11 items-center justify-center rounded-lg border text-base shadow-md transition sm:h-20 sm:w-14 ${!card ? "border-orange-300/25 bg-white/5" : !card.isFaceUp ? "border-orange-600 bg-orange-400 text-slate-950" : card.color === "red" ? "border-slate-200 bg-white text-red-600" : "border-slate-200 bg-white text-slate-950"} ${selectedCard ? "-translate-y-2 ring-2 ring-orange-400" : ""}`;
  const renderCard = (card: CardType | undefined, onClick?: () => void, selectedCard = false) => <button type="button" className={cardClass(card, selectedCard)} onClick={onClick}>{card ? card.isFaceUp ? <span className="font-black">{getRankString(card.rank)}{card.suit}</span> : <span className="text-2xl">👻</span> : ""}</button>;
  return <main className="min-h-screen bg-slate-950 px-3 py-6 text-white sm:px-5"><div className="mx-auto w-full max-w-4xl">
    <button type="button" className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-400/60 px-4 py-2 text-sm text-orange-200" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button>
    <section className="overflow-hidden rounded-[24px] border-2 border-orange-400 bg-slate-950 p-4 shadow-[0_20px_80px_rgba(245,158,11,0.12)] sm:p-6">
      <header className="mb-5 flex items-center gap-3"><img src={PACINSOLITAIRE_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-14 w-14 rounded-2xl object-cover" /><div><h1 className="text-xl font-black text-orange-400">PacinSolitaire</h1><p className="text-xs tracking-widest text-slate-400">WELLNESS · PEACE OF MIND</p></div><div className="ml-auto text-right"><b className="block text-[10px] text-orange-300">MOVES {state.moves}</b><button type="button" className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs" onClick={() => { setState(restartSolitaire()); setSelected(null); }}><RotateCcw size={12} /> Restart</button></div></header>
      <div className="mb-5 flex items-center justify-between gap-3"><div className="flex gap-2"><button type="button" aria-label="Draw or recycle stock" onClick={() => { setState(drawSolitaireStock(state)); setSelected(null); }}>{renderCard(state.deck.length ? backCard : undefined)}</button><button type="button" aria-label="Select waste card" onClick={() => state.waste.length && selectOrMove({ source: "waste" })}>{renderCard(state.waste.at(-1), undefined, selected?.source === "waste")}</button></div><div className="flex gap-1 sm:gap-3">{state.foundations.map((pile, index) => <button type="button" key={index} aria-label={`Foundation ${SUITS[index]}`} onClick={() => moveToFoundation(index)}>{pile.length ? renderCard(pile.at(-1)) : <span className={cardClass()}>{SUITS[index]}</span>}</button>)}</div></div>
      <div className="grid min-h-[330px] grid-cols-7 gap-1 sm:gap-2">{state.tableau.map((column, colIdx) => <div key={colIdx} className="relative min-h-[300px]" onClick={() => column.length === 0 && moveToTableau(colIdx)}>{column.length === 0 ? renderCard(undefined) : column.map((card, cardIdx) => <div key={card.id} className="absolute left-0 w-full" style={{ top: `${cardIdx * 24}px`, zIndex: cardIdx }}><span className="inline-block" onClick={() => card.isFaceUp ? selectOrMove({ source: "tableau", colIdx, cardIdx }) : undefined}>{renderCard(card, undefined, selected?.source === "tableau" && selected.colIdx === colIdx && selected.cardIdx !== undefined && cardIdx >= selected.cardIdx)}</span></div>)}</div>)}</div>
      <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300"><span>{state.won ? "BOARD COMPLETE · WELL DONE" : selected ? "Select a destination column or foundation." : "Click a face-up card to select it."}</span><button type="button" className="text-orange-300 underline" onClick={() => setShowRules(true)}>Rules</button></div>
      {state.error && <p className="mt-3 rounded-lg border border-red-400/40 bg-red-950/30 px-3 py-2 text-xs text-red-200" role="alert">{state.error}</p>}
      {showRules && <div className="mt-4 rounded-xl border border-orange-400/40 bg-slate-900 p-4 text-sm text-slate-200"><div className="mb-2 flex items-center justify-between"><b className="text-orange-300">PacinSolitaire rules</b><button type="button" onClick={() => setShowRules(false)}>Close</button></div><p>Build tableau columns downward with alternating colors. Empty columns accept Kings. Build each foundation upward by suit from Ace. Click the stock to draw, and click it again when empty to recycle the waste.</p></div>}
    </section>
  </div></main>;
}

export const PacinSolitaireConfig = { id: "pacinSolitaire", name: "PacinSolitaire", sector: "Card Table", description: "Frictionless click-to-move Klondike for focus anchoring", icon: PACINSOLITAIRE_LOGO, tier: { free: ["klondike"], silver: ["klondike", "draw-three"], gold: ["custom-backs", "zen-mode"] }, pairsWith: ["pacinFlow"] } as const;
