import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ChevronDown, CircleHelp, RotateCcw, Settings2, Users } from "lucide-react";
import { PACINJACK_LOGO } from "@/const";
import {
  actJack,
  claimJackSeat,
  dealJack,
  handValue,
  JACK_BETS,
  JACK_RULES,
  type JackAction,
  type JackCard,
  type JackMode,
  type JackRuleId,
  type JackSeatCount,
  type JackState,
  startPacinJack,
  unclaimJackSeat,
} from "@shared/pacinJack";

type CardDesignId = "classic" | "gold" | "midnight" | "teal" | "candy";
const CARD_DESIGNS: Record<CardDesignId, { label: string; back: string; accent: string }> = {
  classic: { label: "RYGAN CLASSIC", back: "#0A0F2A", accent: "#FF8C1A" },
  gold: { label: "RYGAN GOLD", back: "#FFB800", accent: "#0A0F2A" },
  midnight: { label: "MIDNIGHT NAVY", back: "#1E293B", accent: "#38BDF8" },
  teal: { label: "DRAGON TEAL", back: "#0F766E", accent: "#FF8C1A" },
  candy: { label: "CANDY POP", back: "#FF2E88", accent: "#FFE066" },
};
const RULE_IDS = Object.keys(JACK_RULES) as JackRuleId[];
const CHIP_VALUES = [10, 25, 50, 100, 500, 1000] as const;

export default function PacinJack() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<JackMode>("casino");
  const [ruleId, setRuleId] = useState<JackRuleId>("classic");
  const [seatCount, setSeatCount] = useState<JackSeatCount>(7);
  const [decks, setDecks] = useState(1);
  const [cardDesign, setCardDesign] = useState<CardDesignId>(() => (localStorage.getItem("pacinJack_cardDesign") as CardDesignId) || "classic");
  const [state, setState] = useState<JackState>(() => startPacinJack());
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const design = CARD_DESIGNS[cardDesign];
  const rules = JACK_RULES[ruleId];
  const operatorSeats = state.seats.filter((seat) => seat.operator).length;
  const occupied = useMemo(() => state.seats.filter((seat) => seat.claimed).length, [state.seats]);
  const activeSeat = state.activeSeat >= 0 ? state.seats[state.activeSeat] : undefined;
  const activeHand = activeSeat?.hands[activeSeat.activeHand];
  const canAct = Boolean(activeSeat?.operator && activeHand?.status === "active" && state.phase === "players");

  useEffect(() => { localStorage.setItem("pacinJack_cardDesign", cardDesign); }, [cardDesign]);
  useEffect(() => {
    if (state.phase !== "players" || state.activeSeat < 0) return;
    const seat = state.seats[state.activeSeat];
    if (seat && seat.claimed && !seat.operator) {
      const timer = window.setTimeout(() => setState((current) => actJack(current, seat.id, handValue(seat.hands[seat.activeHand].cards).total < 17 ? "hit" : "stand")), 520);
      return () => window.clearTimeout(timer);
    }
  }, [state]);

  const reset = () => setState(startPacinJack({ mode, ruleId, seatCount, decks }));
  const configure = (nextMode: JackMode, nextRule: JackRuleId, nextSeats: JackSeatCount) => {
    setMode(nextMode); setRuleId(nextRule); setSeatCount(nextSeats); setState(startPacinJack({ mode: nextMode, ruleId: nextRule, seatCount: nextSeats, decks }));
  };
  const toggleSeat = (id: number) => setState((current) => current.seats[id]?.claimed ? unclaimJackSeat(current, id) : claimJackSeat(current, id));
  const setBet = (id: number, bet: number) => setState((current) => current.phase !== "lobby" ? current : ({ ...current, seats: current.seats.map((seat) => seat.id === id ? { ...seat, hands: [{ ...seat.hands[0], bet }] } : seat) }));
  const addChip = (id: number, value: number) => setBet(id, Math.min(1000, (state.seats[id]?.hands[0]?.bet ?? 0) + value));
  const clearBet = (id: number) => setBet(id, 0);
  const doAction = (action: JackAction) => { if (state.activeSeat >= 0) setState((current) => actJack(current, current.activeSeat, action)); };

  return <main className="pacinjack-page">
    <div className="pacinjack-shell">
      <header className="pacinjack-header pacinjack-v3-topbar">
        <button className="pacinjack-icon-button" onClick={() => navigate("/")} aria-label="Back to PacinGame hub"><ArrowLeft size={17} /></button>
        <img src={PACINJACK_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
        <div className="pacinjack-brand"><h1>PacinJack</h1><p>CASINO GREEN FELT · PLAY CHIPS ONLY</p></div>
        <div className="pacinjack-total"><span>⭐ PLAY CHIPS TOTAL</span><strong>{state.totalChips.toLocaleString()}</strong></div>
        <div className="pacinjack-mode-toggle" aria-label="PacinJack mode">
          <button className={mode === "casino" ? "selected" : ""} onClick={() => configure("casino", ruleId, 7)}>CASINO</button>
          <button className={mode === "home" ? "selected" : ""} onClick={() => configure("home", ruleId, seatCount)}>HOME</button>
        </div>
        <button className="pacinjack-icon-button" onClick={() => setSettingsOpen((value) => !value)} aria-label="Open PacinJack settings"><Settings2 size={17} /></button>
      </header>
      <div className="pacinjack-safety-banner">SIMULATED PLAY ONLY · PLAY CHIPS / POINTS · NO MONEY · NO CASH VALUE</div>

      <section className="pacinjack-table pacinjack-felt" style={{ "--jack-accent": design.accent } as React.CSSProperties}>
        <div className="pacinjack-inner-arc" aria-hidden="true" />
        <div className="pacinjack-watermark"><img src={PACINJACK_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></div>
        <DealerZone state={state} design={design} />
        <div className="pacinjack-seat-arc" style={{ gridTemplateColumns: `repeat(${state.seatCount}, minmax(88px, 1fr))` }}>
          {state.seats.map((seat) => <SeatComponent key={seat.id} seat={seat} design={design} active={state.activeSeat === seat.id} phase={state.phase} onToggle={() => toggleSeat(seat.id)} onBet={(bet) => setBet(seat.id, bet)} onAddChip={(value) => addChip(seat.id, value)} onClearBet={() => clearBet(seat.id)} />)}
        </div>
        <div className="pacinjack-table-status">{state.phase === "lobby" ? `Tap empty seats to sit · ${Math.max(0, 3 - operatorSeats)} operator position${3 - operatorSeats === 1 ? "" : "s"} available` : state.phase === "complete" ? "HAND COMPLETE · Review individual seat results" : state.activeSeat >= 0 ? `YOUR TURN · SEAT ${state.activeSeat + 1}` : "DEALER ZONE ACTIVE"}</div>
      </section>

      <section className="pacinjack-action-bar" aria-label="Hand actions">
        <span className="pacinjack-action-context">{activeSeat?.operator ? `SEAT ${activeSeat.id + 1} · ${activeHand?.bet ?? 0} PLAY CHIPS` : "SELECT YOUR SEAT TO PLAY"}</span>
        <button onClick={() => doAction("hit")} disabled={!canAct}>HIT</button>
        <button onClick={() => doAction("stand")} disabled={!canAct}>STAND</button>
        <button onClick={() => doAction("double")} disabled={!canAct || activeHand?.cards.length !== 2}>DOUBLE</button>
        <button onClick={() => doAction("split")} disabled={!canAct || activeHand?.cards.length !== 2 || activeHand.cards[0].rank !== activeHand.cards[1].rank}>SPLIT</button>
        <button onClick={() => doAction("surrender")} disabled={!canAct || !rules.allowSurrender}>SURRENDER</button>
      </section>
      <section className="pacinjack-deal-controls">
        <button onClick={() => setState((current) => dealJack(current))} disabled={state.phase !== "lobby" || occupied === 0}><Users size={14} /> DEAL HAND</button>
        <button onClick={reset}><RotateCcw size={14} /> NEW HAND</button>
        <span>SHOE {state.shoe.length} · DISCARD {state.discard.length} · {occupied}/{state.seatCount} SEATS</span>
      </section>

      <section className="pacinjack-bottom-drawer">
        <button className="pacinjack-drawer-toggle" onClick={() => setRulesOpen((value) => !value)}><span><CircleHelp size={16} /> {mode === "casino" ? "CASINO RULES" : "HOME RULES · HOST'S HOUSE RULES"}</span><ChevronDown className={rulesOpen ? "rotate" : ""} size={18} /></button>
        {rulesOpen && <div className="pacinjack-drawer-content"><b>{rules.label}</b><span>{rules.decks}-deck shoe · Dealer {rules.dealerHitsSoft17 ? "hits" : "stands on"} soft 17 · Blackjack {rules.blackjackPayout}:2 · {rules.allowDouble ? "Double" : "No double"} · {rules.allowSplit ? "Split" : "No split"} · {rules.allowSurrender ? "Surrender" : "No surrender"}</span></div>}
      </section>
      {settingsOpen && <section className="pacinjack-settings-panel pacinjack-bottom-drawer">
        <div className="pacinjack-setting-row"><b>RULESET</b>{RULE_IDS.map((id) => <button key={id} className={ruleId === id ? "selected" : ""} onClick={() => configure(mode, id, mode === "casino" ? 7 : seatCount)}>{JACK_RULES[id].label}</button>)}</div>
        {mode === "home" && <div className="pacinjack-setting-row"><b>SEATS</b>{([3, 5, 7, 9] as JackSeatCount[]).map((count) => <button key={count} className={seatCount === count ? "selected" : ""} onClick={() => configure(mode, ruleId, count)}>{count}</button>)}<b>DECKS</b><button className={decks === 1 ? "selected" : ""} onClick={() => { setDecks(1); configure(mode, ruleId, seatCount); }}>1</button><button className={decks === 2 ? "selected" : ""} onClick={() => { setDecks(2); configure(mode, ruleId, seatCount); }}>2</button></div>}
        <div className="pacinjack-card-picker"><b>CARD BACK</b>{(Object.keys(CARD_DESIGNS) as CardDesignId[]).map((id) => <button key={id} onClick={() => setCardDesign(id)} className={cardDesign === id ? "selected" : ""}><span style={{ background: CARD_DESIGNS[id].back, color: CARD_DESIGNS[id].accent }}>♛</span>{CARD_DESIGNS[id].label}</button>)}</div>
      </section>}
      <section className="pacinjack-log"><b>TABLE LOG</b>{state.log.slice(-4).map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</section>
      <footer className="pacinjack-footer"><Users size={14} /> Virtual Opponents use basic strategy · Independent seat wagers · Every result settles separately</footer>
    </div>
  </main>;
}

function DealerZone({ state, design }: { state: JackState; design: { back: string; accent: string } }) {
  const showFirst = state.rules.doubleExposure || state.phase === "complete";
  return <div className="pacinjack-dealer-zone"><div className="pacinjack-dealer-label">DEALER ZONE · HOUSE HAND</div><div className="pacinjack-tray"><div className="pacinjack-tray-pile">DISCARD<br /><b>{state.discard.length}</b><i className="pacinjack-mini-pile" /></div><div className="pacinjack-dealer-hand">{state.dealer.cards.length ? state.dealer.cards.map((card, index) => <PacinCard key={card.id} card={card} design={design} faceDown={index === 0 && !showFirst && state.phase !== "complete"} large />) : <i>Dealer Hand Area</i>}</div><div className="pacinjack-tray-pile">SHOE<br /><b>{state.shoe.length}</b><i className="pacinjack-shoe-pile" /></div></div><div className="pacinjack-dealer-chips"><PokerChip value={100} /><PokerChip value={25} /><PokerChip value={10} /><span>HOUSE CHIP TRAY · PLAY ONLY</span></div></div>;
}

function PokerChip({ value }: { value: number }) { return <span className={`pacinjack-chip chip-${value}`} aria-label={`${value} play chips`}>{value}</span>; }
function chipStack(value: number) { const values: number[] = []; let remaining = value; for (const denomination of [1000, 500, 100, 50, 25, 10]) while (remaining >= denomination && values.length < 10) { values.push(denomination); remaining -= denomination; } return values.length ? values : [0]; }

function SeatComponent({ seat, design, active, phase, onToggle, onBet, onAddChip, onClearBet }: { seat: JackState["seats"][number]; design: { back: string; accent: string }; active: boolean; phase: JackState["phase"]; onToggle: () => void; onBet: (bet: number) => void; onAddChip: (value: number) => void; onClearBet: () => void }) {
  const hand = seat.hands[seat.activeHand]; const valueInfo = hand ? handValue(hand.cards) : { label: "EMPTY", total: 0, soft: false, blackjack: false };
  return <article className={`pacinjack-seat ${active ? "active" : ""} ${!seat.claimed ? "empty" : ""}`}>
    <div className="pacinjack-seat-title"><b>SEAT {seat.id + 1}</b>{seat.operator && <span>YOU</span>}</div>
    {!seat.claimed ? <button className="pacinjack-sit" onClick={onToggle}>＋ TAP TO SIT</button> : <>
      <div className="pacinjack-seat-player">{seat.name}</div>
      <div className="pacinjack-bet-spot" aria-label={`${hand?.bet ?? 0} play chips bet`}><div className="pacinjack-chip-stack">{chipStack(hand?.bet ?? 0).map((value, index) => <PokerChip key={`${value}-${index}`} value={value} />)}</div><strong>{hand?.bet ?? 0}</strong><small>PLAY CHIPS</small></div>
      {phase === "lobby" && <div className="pacinjack-bet-controls"><div>{[10, 25, 50, 100].map((value) => <button key={value} onClick={() => onAddChip(value)}><PokerChip value={value} /></button>)}</div><button className="pacinjack-clear-bet" onClick={onClearBet}>CLEAR BET</button></div>}
      <div className="pacinjack-hand">{hand?.cards.length ? hand.cards.map((card) => <PacinCard key={card.id} card={card} design={design} />) : <i>Hand Area</i>}</div>
      <div className={`pacinjack-value ${valueInfo.total > 21 ? "bust" : ""}`}>{valueInfo.label}</div>
      {phase === "lobby" && <button className="pacinjack-unclaim" onClick={onToggle}>UNCLAIM BEFORE DEAL</button>}
      {seat.result && <div className="pacinjack-result">{seat.result}</div>}
    </>}
  </article>;
}

function PacinCard({ card, design, faceDown = false, large = false }: { card: JackCard; design: { back: string; accent: string }; faceDown?: boolean; large?: boolean }) { return faceDown ? <div className={`pacinjack-card pacinjack-card-back ${large ? "large" : ""}`} style={{ background: design.back, borderColor: design.accent, color: design.accent }}>♛<small>PacinJack</small></div> : <div className={`pacinjack-card ${large ? "large" : ""} ${["♥", "♦"].includes(card.suit) ? "red" : "black"}`}><b>{card.rank}</b><span>{card.suit}</span></div>; }
