import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronDown, Settings2, Pin, Search } from "lucide-react";
import { useLocation } from "wouter";
import { PACINKING_LOGO } from "@/const";
import { ActionButtons } from "@/components/ActionButtons";
import { BaseTableLayout } from "@/components/BaseTableLayout";
import { ChipFiddlePile } from "@/components/ChipFiddlePile";
import { SeatSelect } from "@/components/SeatSelect";
import { WireframeFace } from "@/components/WireframeFace";
import { actKing, advanceKingStreet, claimKingSeat, dealKing, evaluateKingHand, handsUntilBlindIncrease, removeKingSeat, startNextKingHand, startPacinKing, type KingAction, type KingEnvironment, type KingState, type KingSuit } from "@shared/pacinKing";
import { KING_BETTING, KING_RULES, KING_TABLE_MODES, PACINKING_ENVIRONMENTS } from "@shared/pacinKingConfig";

const opponentNames = ["MyMy", "Rygan", "Pip", "Momo", "Kiki", "Zed", "Lulu", "Max"];
const safeName = (seat: KingState["seats"][number]) => seat.name || `Seat ${seat.id + 1}`;

export default function PacinKing() {
  const [, navigate] = useLocation();
  const [state, setState] = useState(() => startPacinKing());
  const [warningOpen, setWarningOpen] = useState(() => localStorage.getItem("pacinKing_understood") !== "1");
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [environment, setEnvironment] = useState<KingEnvironment>("casino");
  const [seatMenu, setSeatMenu] = useState<number | null>(null);
  const [seatPickerOpen, setSeatPickerOpen] = useState(false);
  const [examining, setExamining] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [betAmount, setBetAmount] = useState(40);
  const [gameBanner, setGameBanner] = useState<string | null>(null);
  const skin = PACINKING_ENVIRONMENTS[environment];
  const you = state.seats.find((seat) => seat.operator);
  const callAmount = Math.max(0, (you ? state.currentBet - you.bet : 0));
  const canAct = state.activeSeat >= 0 && state.seats[state.activeSeat]?.operator === true && state.street !== "showdown";
  const helper = you && state.board.length >= 3 ? evaluateKingHand([...you.hole, ...state.board]) : null;
  const visibleOpponents = useMemo(() => state.seats.filter((seat) => !seat.operator).sort((a, b) => (a.id === pinned ? -1 : b.id === pinned ? 1 : a.id - b.id)), [state.seats, pinned]);

  useEffect(() => { document.title = "PacinKing · Play Chips Only"; const saved = Number(localStorage.getItem("pacinking-seat")); if (Number.isInteger(saved) && saved >= 0) setState((current) => claimKingSeat(current, saved, true, "YOU")); }, []);
  const configure = (patch: Partial<KingState> & { environment?: KingEnvironment }) => setState(startPacinKing({ environment: patch.environment || environment, rules: patch.rules || state.rules, betting: patch.betting || state.betting, tableMode: patch.tableMode || state.tableMode, seatCount: patch.seatCount || state.seatCount }));
  const sitHere = (id: number) => { localStorage.setItem("pacinking-seat", String(id)); setState((current) => claimKingSeat(current, id, true, "YOU")); setSeatPickerOpen(false); };
  const leaveSeat = () => { if (state.street !== "preflop") return; if (you) setState((current) => removeKingSeat(current, you.id)); localStorage.removeItem("pacinking-seat"); setSeatPickerOpen(true); };
  const chooseOpponent = (id: number, name: string) => { setState((current) => claimKingSeat(current, id, false, name)); setSeatMenu(null); };
  const action = (move: KingAction, amount?: number) => { if (state.activeSeat >= 0) setState((current) => actKing(current, current.activeSeat, move, amount)); };
  const dealOrAdvance = () => setState((current) => current.street === "showdown" ? startNextKingHand(current) : current.street === "preflop" && current.board.length === 0 ? dealKing(current) : advanceKingStreet(current));
  const activeLabel = state.street === "showdown" ? "SHOWDOWN" : state.street.toUpperCase();

  useEffect(() => {
    if (state.street === "showdown" && !state.handInProgress && state.seats.some((seat) => seat.claimed)) {
      const next = state.seats.find((seat) => seat.claimed && seat.id !== state.puckSeat) || state.seats[state.puckSeat];
      setGameBanner(`Puck moves → Seat ${(next?.id ?? state.puckSeat) + 1} · ${next ? safeName(next) : "next occupied player"} is now Dealer`);
      const timer = window.setTimeout(() => setState((current) => startNextKingHand(current)), 2000);
      return () => window.clearTimeout(timer);
    }
    if (!state.handInProgress) return;
    const active = state.seats[state.activeSeat];
    if (active && active.claimed && !active.operator && !active.folded && state.street !== "showdown") {
      const delay = 650 + (active.id % 4) * 160;
      const timer = window.setTimeout(() => setState((current) => {
        const seat = current.seats[current.activeSeat];
        if (!seat || seat.operator || seat.folded || current.street === "showdown") return current;
        const needsCall = current.currentBet > seat.bet;
        const style = seat.name === "Momo" ? "loose" : seat.name === "Pip" ? "tight" : seat.name === "MyMy" ? "strong" : "balanced";
        const move: KingAction = needsCall ? (style === "tight" && current.currentBet - seat.bet > current.bigBlind * 2 ? "fold" : style === "strong" ? "raise" : "call") : (style === "loose" && current.pot > current.bigBlind * 3 ? "bet" : "check");
        return actKing(current, seat.id, move, Math.max(current.bigBlind * 2, 40));
      }), delay);
      return () => window.clearTimeout(timer);
    }
    if (state.activeSeat < 0 && state.street !== "showdown") {
      const timer = window.setTimeout(() => setState((current) => advanceKingStreet(current)), 550);
      return () => window.clearTimeout(timer);
    }
  }, [state.activeSeat, state.street, state.handInProgress, state.round]);

  return <main className={`pacinking-page pacinking-${environment}`} style={{ "--king-felt": skin.felt, "--king-rail": skin.rail } as React.CSSProperties}>
    <div className="pacinking-shell">
      <header className="pacinking-header"><button className="pacinking-icon" onClick={() => navigate("/")} aria-label="Back to PacinGame hub"><ArrowLeft size={17} /></button><img src={PACINKING_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><h1>PacinKing</h1><p>TEXAS HOLD'EM · PLAY CHIPS ONLY</p></div><div className="pacinking-points">⭐ PLAY CHIPS <b>{you?.chips.toLocaleString() || "1,000"}</b></div><select value={environment} onChange={(event) => { const next = event.target.value as KingEnvironment; setEnvironment(next); configure({ environment: next }); }} aria-label="PacinKing environment"><option value="casino">CASINO ROOM</option><option value="home">HOME GAME</option><option value="garage">FILTHY GARAGE</option></select><button className="pacinking-seat-button" onClick={() => setSeatPickerOpen(true)}>{you ? "CHANGE SEAT" : "CHOOSE SEAT"}</button><button className="pacinking-icon" onClick={() => setSettingsOpen((value) => !value)} aria-label="Open PacinKing settings"><Settings2 size={17} /></button></header>
      <div className="pacinking-warning">SIMULATED PLAY ONLY · PLAY CHIPS HAVE NO CASH VALUE · NO REAL MONEY · NO PRIZES</div>
      {gameBanner && <div className="pacin-v5-toast" role="status">{gameBanner}</div>}
      <BaseTableLayout
        opponents={<>{visibleOpponents.map((seat) => <OpponentCard key={seat.id} seat={seat} pinned={pinned === seat.id} onPin={() => setPinned((current) => current === seat.id ? null : seat.id)} onExamine={() => setExamining(seat.id)} onRemove={() => setState((current) => removeKingSeat(current, seat.id))} onOpen={() => setSeatMenu(seat.id)} menuOpen={seatMenu === seat.id} onChoose={(name) => chooseOpponent(seat.id, name)} />)}</>}
        table={<div className="base-felt"><div className="base-felt-watermark">PacinKing · PLAY CHIPS</div><div className="pacinking-board-label">{skin.label} · {activeLabel} · HAND #{state.round} · DEALER D{state.puckSeat + 1}</div><div className="pacin-v5-puck">D · PUCK / DEALER · SEAT {state.puckSeat + 1}</div><div className="base-board-cards">{[0, 1, 2, 3, 4].map((index) => <Card key={state.board[index]?.id || index} card={state.board[index]} compact />)}</div><div className="pacin-v5-pot"><div className="pacin-v5-pot-stack">{Array.from({ length: Math.min(7, Math.max(1, Math.ceil(state.pot / 80))) }, (_, index) => <span key={index} />)}</div><b>POT {state.pot} ⭐</b><small>BLINDS {state.smallBlind}/{state.bigBlind} · LEVEL {state.blindLevel} · {handsUntilBlindIncrease(state) ? `UP IN ${handsUntilBlindIncrease(state)} HANDS` : "FIXED BLINDS"}</small></div><div className="base-felt-status">{state.seats.filter((seat) => seat.claimed).length === 2 ? "Heads-Up: Puck = Small Blind · " : ""}{skin.note} {helper ? `· ${helper.label}` : ""}</div>{state.puckHistory.length > 0 && <div className="pacin-v5-history">{state.puckHistory[state.puckHistory.length - 1]} · NEXT HAND PUCK CLOCKWISE</div>}{state.winner && <strong className="pacinking-winner">🏆 {state.winner} WINS · {state.seats.find((seat) => seat.name === state.winner)?.handLabel}</strong>}<div className="base-your-hole">{you ? <><span>YOUR HOLE CARDS · {you.handLabel}</span><div>{you.hole.map((card) => <Card key={card.id} card={card} compact />)}</div></> : <span>CHOOSE YOUR SEAT TO JOIN THE TABLE</span>}</div></div>}
        actions={<><ActionButtons canAct={canAct} callAmount={callAmount} betAmount={betAmount} onAction={action} onBetChange={setBetAmount} onDeal={dealOrAdvance} canDeal={state.seats.some((seat) => seat.claimed)} dealLabel={state.street === "preflop" && state.board.length === 0 ? "DEAL / NEXT HAND" : state.street === "river" ? "SHOWDOWN" : "DEAL NEXT"} onClear={() => setBetAmount(40)} /><ChipFiddlePile chips={you?.chips || 1000} mode={environment} onBet={(amount) => setBetAmount((value) => value + amount)} /></>}
      />
      <section className="pacinking-drawer"><button onClick={() => setRulesOpen((value) => !value)}><span>♠ RULES · {KING_RULES[state.rules].label} · {KING_BETTING[state.betting].label}</span><ChevronDown className={rulesOpen ? "rotate" : ""} size={17} /></button>{rulesOpen && <div><b>{KING_RULES[state.rules].label}</b><p>{KING_RULES[state.rules].diff} Best learning result: <strong>{helper?.label || "deal a flop to evaluate"}</strong>.</p><p>Player versus player Hold'em practice. Virtual Opponents are simulated profiles; play chips are points only.</p></div>}</section>
      {settingsOpen && <section className="pacinking-settings"><div><b>RULES</b>{(Object.keys(KING_RULES) as Array<keyof typeof KING_RULES>).map((id) => <button key={id} className={state.rules === id ? "selected" : ""} onClick={() => configure({ rules: id })}>{KING_RULES[id].label}</button>)}</div><div><b>BETTING</b>{(Object.keys(KING_BETTING) as Array<keyof typeof KING_BETTING>).map((id) => <button key={id} className={state.betting === id ? "selected" : ""} onClick={() => configure({ betting: id })}>{KING_BETTING[id].label}</button>)}</div><div><b>TABLE MODE</b>{(Object.keys(KING_TABLE_MODES) as Array<keyof typeof KING_TABLE_MODES>).map((id) => <button key={id} className={state.tableMode === id ? "selected" : ""} onClick={() => configure({ tableMode: id })}>{id}</button>)}</div><button className="leave-seat" onClick={leaveSeat}>LEAVE TABLE</button></section>}
      <footer className="pacinking-log">{state.log.slice(-3).map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</footer>
      {seatPickerOpen && <div className="pacinking-seat-modal"><SeatSelect seats={state.seats} selected={you?.id ?? null} onSit={sitHere} onClose={() => setSeatPickerOpen(false)} /></div>}
      {examining !== null && <div className="pacinking-examine-sheet"><button onClick={() => setExamining(null)}>CLOSE</button><h3><Search size={16} /> EXAMINE {safeName(state.seats[examining])}</h3><p>Last five expressions</p><div>{state.seats[examining]?.tellChain.length ? state.seats[examining].tellChain.join(" · ") : "Neutral · observing the table"}</div></div>}
      {warningOpen && <div className="pacinking-modal"><div><img src={PACINKING_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><h2>WELCOME TO PACINKING</h2><p>PacinKing is a play-chip learning game. No real money, no real gambling, no cash-out. If gambling affects you, take a break. Play for fun and learning only.</p><button onClick={() => { localStorage.setItem("pacinKing_understood", "1"); setWarningOpen(false); }}>I UNDERSTAND · PLAY FOR FUN</button></div></div>}
    </div>
  </main>;
}

function Card({ card, compact = false }: { card?: { rank: string; suit: KingSuit }; compact?: boolean }) { return <div className={`pacinking-card ${compact ? "compact" : ""} ${card?.suit === "♥" || card?.suit === "♦" ? "red" : ""}`}>{card ? <><b>{card.rank}</b><span>{card.suit}</span></> : "?"}</div>; }
function OpponentCard({ seat, pinned, onPin, onExamine, onRemove, onOpen, menuOpen, onChoose }: { seat: KingState["seats"][number]; pinned: boolean; onPin: () => void; onExamine: () => void; onRemove: () => void; onOpen: () => void; menuOpen: boolean; onChoose: (name: string) => void }) { return <article className={`base-opponent-card ${seat.claimed ? "claimed" : "empty"} ${pinned ? "pinned" : ""}`}><button className="base-face-button" onClick={seat.claimed ? onExamine : onOpen}><WireframeFace expression={seat.expression} pulse={seat.expression !== "Neutral"} /><b>{seat.claimed ? safeName(seat) : `SEAT ${seat.id + 1}`}</b></button><small>{seat.claimed ? `${seat.chips} ⭐ · ${seat.expression}` : "EMPTY · SELECT"}</small>{seat.claimed ? <><span className="base-tell">{seat.expression !== "Neutral" ? "😏 TELL!" : "WATCHING"}</span><div className="base-mini-hole">{seat.hole.slice(0, 2).map((card) => <Card key={card.id} card={undefined} compact />)}</div><div className="base-seat-tools"><button onClick={onPin} aria-label={pinned ? "Unpin opponent" : "Pin opponent"}><Pin size={12} /></button><button onClick={onRemove}>REMOVE</button></div></> : menuOpen && <div className="pacinking-opponent-menu">{opponentNames.slice(0, 4).map((name) => <button key={name} onClick={() => onChoose(name)}>{name}</button>)}</div>}</article>; }
