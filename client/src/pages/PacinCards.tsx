import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, ChevronUp, Grip, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINCARD_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import { getUserAvatar, readUserProfile } from "@shared/userProfile";
import { canMovePacinFoundation, canMovePacinTableau, choosePacinBotCard, dealPacinSolitaire, drawPacinStock, isPacinSolitaireComplete, passPacinTableTurn, playPacinTableCard, startPacinTable, type PacinCard, type PacinTableState, type SolitaireState } from "@shared/pacinCards";

type CardTab = "solitaire" | "bigtwo" | "presidents" | "hearts";
type Selection = { source: "waste" | "tableau" | "foundation"; pile: number; cardIndex?: number } | null;

const RULES: Record<CardTab, string> = {
  solitaire: "Build each foundation from Ace to King by suit. Tableau stacks descend in alternating colors. Select a face-up card or sequence, then tap a destination.",
  bigtwo: "World table protocol: 2 is high. Play singles, pairs, triples, or five-card hands that beat the previous hand, or pass. First operator to shed all cards wins.",
  presidents: "World table protocol: clear your hand to become President. The last operator carries the lowest rank into the next round. Higher combinations beat lower ones.",
  hearts: "Avoid hearts and the Queen of Spades. Follow suit when possible. Hearts score one penalty point and the Queen of Spades scores thirteen.",
};

function CardFace({ card, selected, onClick, top = 0 }: { card: PacinCard; selected?: boolean; onClick?: () => void; top?: number }) {
  return <button type="button" className={`pacincard-playing-card ${card.color} ${card.faceUp ? "face-up" : "face-down"} ${selected ? "selected" : ""}`} style={{ top }} onClick={onClick} aria-label={card.faceUp ? `${card.rank} of ${card.suit}` : "Face-down card"}><span>{card.faceUp ? `${card.rank}${card.suit}` : ""}</span><strong>{card.faceUp ? card.suit : "✦"}</strong></button>;
}

export default function PacinCards() {
  const [, navigate] = useLocation();
  const profile = useMemo(() => readUserProfile(), []);
  const avatar = getUserAvatar(profile.avatarId);
  const [tab, setTab] = useState<CardTab>("solitaire");
  const [game, setGame] = useState<SolitaireState>(() => dealPacinSolitaire());
  const [table, setTable] = useState<PacinTableState | null>(null);
  const [tableSelection, setTableSelection] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [hudOpen, setHudOpen] = useState(true);
  const [muted, setMuted] = useState(() => localStorage.getItem("pacingame:sound") === "false");
  const [hudOffset, setHudOffset] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const botTimer = useRef<number | null>(null);

  const cue = (kind: "select" | "win" | "loss") => { if (muted) return; if (kind === "select") sounds.playPieceSelect(); else if (kind === "win") sounds.playWin(); else sounds.playLoss(); };
  const newDeal = () => { setGame(dealPacinSolitaire()); setSelection(null); cue("select"); };
  const selectedCards = () => { if (!selection) return []; if (selection.source === "waste") return game.waste.length ? [game.waste[game.waste.length - 1]] : []; if (selection.source === "foundation") return game.foundations[selection.pile].slice(-1); return game.tableau[selection.pile].slice(selection.cardIndex ?? 0); };
  const removeSelection = (next: SolitaireState) => {
    if (!selection) return next;
    if (selection.source === "waste") return { ...next, waste: next.waste.slice(0, -1) };
    if (selection.source === "foundation") return { ...next, foundations: next.foundations.map((pile, index) => index === selection.pile ? pile.slice(0, -1) : pile) };
    return { ...next, tableau: next.tableau.map((pile, index) => index === selection.pile ? pile.slice(0, selection.cardIndex ?? 0) : pile) };
  };
  const chooseSource = (next: Selection) => { setSelection(next); cue("select"); };
  const moveToTableau = (destination: number) => {
    if (!selection) return;
    const moving = selectedCards();
    if (!canMovePacinTableau(moving, game.tableau[destination])) { cue("loss"); return; }
    const base = removeSelection(game);
    const movingFaceUp = moving.map((card) => ({ ...card, faceUp: true }));
    setGame({ ...base, tableau: base.tableau.map((pile, index) => index === destination ? [...pile, ...movingFaceUp] : pile) });
    setSelection(null); cue("select");
  };
  const moveToFoundation = (foundationIndex: number) => {
    if (!selection) return;
    const moving = selectedCards();
    if (moving.length !== 1 || !canMovePacinFoundation(moving[0], game.foundations[foundationIndex])) { cue("loss"); return; }
    const base = removeSelection(game);
    setGame({ ...base, foundations: base.foundations.map((pile, index) => index === foundationIndex ? [...pile, { ...moving[0], faceUp: true }] : pile) });
    setSelection(null); cue("select");
  };
  const selectTableauCard = (pile: number, cardIndex: number) => selection ? moveToTableau(pile) : chooseSource({ source: "tableau", pile, cardIndex });
  const draw = () => { setGame(drawPacinStock(game)); setSelection(null); cue("select"); };
  const complete = isPacinSolitaireComplete(game);
  const startTable = (gameType: Exclude<CardTab, "solitaire">) => { setTable(startPacinTable(gameType)); setTableSelection(null); cue("select"); };
  const operatorPlay = () => { if (!table || table.turnIndex !== 0 || !tableSelection) { cue("loss"); return; } const next = playPacinTableCard(table, tableSelection); setTable(next); setTableSelection(null); next.status === "complete" ? cue("win") : cue("select"); };
  const operatorPass = () => { if (!table || table.turnIndex !== 0) { cue("loss"); return; } setTable(passPacinTableTurn(table)); setTableSelection(null); cue("select"); };
  useEffect(() => () => { if (botTimer.current) window.clearTimeout(botTimer.current); }, []);
  useEffect(() => {
    if (!table || table.status !== "active" || table.turnIndex === 0) return;
    botTimer.current = window.setTimeout(() => {
      setTable((current) => {
        if (!current || current.status !== "active" || current.turnIndex === 0) return current;
        const cardId = choosePacinBotCard(current);
        return cardId ? playPacinTableCard(current, cardId) : passPacinTableTurn(current);
      });
    }, 720);
    return () => { if (botTimer.current) window.clearTimeout(botTimer.current); };
  }, [table?.turnIndex, table?.status, table?.leadCard?.id]);

  const renderTable = () => {
    if (!table) {
      const gameTitle = tab === "bigtwo" ? "Big Two" : tab[0].toUpperCase() + tab.slice(1);
      return <section className="pacincards-lobby"><div className="pacincards-status">SYSTEM: LOCAL MATCHMAKING ACTIVE</div><h3>{gameTitle} Lobby</h3><p>Assembling synthetic opponents from the PacinGuy Universe...</p><div className="pacincards-roster">{["Operator", "PacinMind", "Null_Router", "Echo_7"].map((name, index) => <div key={name} className={index === 0 ? "pacincards-roster-slot operator" : "pacincards-roster-slot"}><span>{name}</span><small>{index === 0 ? "OPERATOR" : "SYNTHETIC BOT"}</small></div>)}</div><button type="button" className="pacincards-commence" onClick={() => startTable(tab === "solitaire" ? "bigtwo" : tab)}>Commence Protocol</button><small>Check the floating HUD for rules.</small></section>;
    }
    const operator = table.players[0];
    const bots = table.players.slice(1);
    const activeName = table.players[table.turnIndex]?.name ?? "Operator";
    return <section className="pacincards-table-shell"><div className="pacincards-table-header"><b>{table.gameType.toUpperCase()} · UNIVERSAL TABLE</b><span>{table.status === "complete" ? `${table.winner} wins` : `TURN: ${activeName}`}</span></div><div className="pacincards-table-log" aria-live="polite">{table.log.map((entry, index) => <div key={`${entry}-${index}`}>{entry}</div>)}</div><div className="pacincards-station pacincards-station-top"><strong className={table.turnIndex === 1 ? "active-turn" : ""}>{bots[0].name}</strong><small>{bots[0].cards.length} cards remaining</small></div><div className="pacincards-station-row"><div className="pacincards-station"><strong className={table.turnIndex === 2 ? "active-turn" : ""}>{bots[1].name}</strong><small>{bots[1].cards.length} cards remaining</small></div><div className="pacincards-play-area">{table.leadCard ? <CardFace card={table.leadCard} /> : "Awaiting first move"}</div><div className="pacincards-station"><strong className={table.turnIndex === 3 ? "active-turn" : ""}>{bots[2].name}</strong><small>{bots[2].cards.length} cards remaining</small></div></div><div className="pacincards-operator-station"><strong className={table.turnIndex === 0 ? "active-turn" : ""}>OP: {profile.name.toUpperCase()}</strong><div className="pacincards-hand">{operator.cards.map((card) => <button type="button" key={card.id} className={`pacincards-mini-card ${card.color} ${tableSelection === card.id ? "selected" : ""}`} onClick={() => setTableSelection(card.id)} aria-pressed={tableSelection === card.id}><span>{card.rank}</span><b>{card.suit}</b></button>)}</div><div className="pacincards-table-actions"><button type="button" onClick={operatorPlay} disabled={table.status !== "active" || table.turnIndex !== 0 || !tableSelection}>Play Selected</button><button type="button" onClick={operatorPass} disabled={table.status !== "active" || table.turnIndex !== 0}>Pass</button><button type="button" onClick={() => startTable(table.gameType)}>New Table</button></div></div></section>;
  };

  return <main className="pacincards-shell">
    <aside className="pacincards-sidebar"><button className="pacincards-back" type="button" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button><div className="pacincards-logo"><img src={PACINCARD_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><h1>PacinTrio</h1><span>WORLD CARD TABLE · THREE MODES</span></div><div className="pacincards-operator"><span style={{ borderColor: profile.badgeColor }}>{avatar.emoji}</span><b>OP: {profile.name.toUpperCase()}</b></div><nav aria-label="Card table modes">{(["solitaire", "bigtwo", "presidents", "hearts"] as CardTab[]).map((item) => <button key={item} type="button" className={tab === item ? "active" : ""} onClick={() => { setTab(item); setTable(item === "solitaire" ? null : table?.gameType === item ? table : null); setTableSelection(null); cue("select"); }}>{item === "bigtwo" ? "Big Two" : item[0].toUpperCase() + item.slice(1)}</button>)}</nav><button className="pacincards-sound" type="button" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacingame:sound", String(!next)); }} aria-label={muted ? "Enable card table sound" : "Mute card table sound"}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />} {muted ? "Sound Off" : "Sound On"}</button></aside>
    <section className="pacincards-main"><div className="pacincards-titlebar"><div><p>TACTICAL CARD SYSTEM</p><h2>{tab === "solitaire" ? "Solitaire Protocol" : `${tab === "bigtwo" ? "Big Two" : tab[0].toUpperCase() + tab.slice(1)} Lobby`}</h2></div><span className="pacincards-world-tag">ENTIRE WORLD · KC TABLE</span></div>
      {tab === "solitaire" ? <section className="pacincards-solitaire"><div className="pacincards-actions"><button type="button" onClick={newDeal}>Deal New Protocol</button><span>Tap a card, then tap a destination pile.</span></div><div className="pacincards-top-row"><div className="pacincards-pile-wrap"><button type="button" className="pacincards-slot" onClick={draw} aria-label="Draw stock">{game.stock.length ? <CardFace card={{ ...game.stock[game.stock.length - 1], faceUp: false }} /> : "↻"}</button><button type="button" className="pacincards-slot" onClick={() => game.waste.length && chooseSource({ source: "waste", pile: 0 })} aria-label="Select waste pile">{game.waste.length ? <CardFace card={game.waste[game.waste.length - 1]} selected={selection?.source === "waste"} /> : "WASTE"}</button></div><div className="pacincards-foundations">{game.foundations.map((pile, index) => <button type="button" className="pacincards-slot" key={index} onClick={() => pile.length ? chooseSource({ source: "foundation", pile: index }) : moveToFoundation(index)} aria-label={`Foundation ${index + 1}`}>{pile.length ? <CardFace card={pile[pile.length - 1]} selected={selection?.source === "foundation" && selection.pile === index} /> : "A"}</button>)}</div></div><div className="pacincards-tableau">{game.tableau.map((pile, pileIndex) => <div key={pileIndex} className="pacincards-column" onClick={() => selection && moveToTableau(pileIndex)}>{pile.map((card, cardIndex) => <CardFace key={card.id} card={card} top={cardIndex * 24} selected={selection?.source === "tableau" && selection.pile === pileIndex && selection.cardIndex === cardIndex} onClick={() => selectTableauCard(pileIndex, cardIndex)} />)}</div>)}</div>{complete && <div className="pacincards-win">WORLD TABLE SECURED · SOLITAIRE COMPLETE <button type="button" onClick={newDeal}>Next Deal</button></div>}</section> : renderTable()}
    </section>
    <aside className="pacincards-hud" style={{ transform: `translate3d(${hudOffset.x}px, ${hudOffset.y}px, 0)` }}><header onPointerDown={(event) => setDragStart({ x: event.clientX - hudOffset.x, y: event.clientY - hudOffset.y })} onPointerMove={(event) => { if (dragStart) setHudOffset({ x: event.clientX - dragStart.x, y: event.clientY - dragStart.y }); }} onPointerUp={() => setDragStart(null)}><span><Grip size={14} /> PACIN-HUD: RULES</span><button type="button" onClick={() => setHudOpen((value) => !value)} aria-label={hudOpen ? "Collapse rules" : "Expand rules"}>{hudOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</button></header>{hudOpen && <div><strong>OBJECTIVE</strong><p dangerouslySetInnerHTML={{ __html: RULES[tab] }} /></div>}</aside>
  </main>;
}
