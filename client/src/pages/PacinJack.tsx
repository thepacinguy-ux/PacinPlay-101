import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ChevronDown, CircleHelp, RotateCcw, Settings2, Users } from "lucide-react";
import { PACINJACK_LOGO } from "@/const";
import { actJack, claimJackSeat, dealJack, handValue, JACK_BETS, JACK_RULES, type JackAction, type JackCard, type JackMode, type JackRuleId, type JackSeatCount, type JackState, startPacinJack, unclaimJackSeat } from "@shared/pacinJack";

type CardDesignId = "classic" | "gold" | "midnight" | "teal" | "candy";
const CARD_DESIGNS: Record<CardDesignId, { label: string; back: string; accent: string }> = {
  classic: { label: "RYGAN CLASSIC", back: "#0A0F2A", accent: "#FF8C1A" }, gold: { label: "RYGAN GOLD", back: "#FFB800", accent: "#0A0F2A" }, midnight: { label: "MIDNIGHT NAVY", back: "#1E293B", accent: "#38BDF8" }, teal: { label: "DRAGON TEAL", back: "#0F766E", accent: "#FF8C1A" }, candy: { label: "CANDY POP", back: "#FF2E88", accent: "#FFE066" },
};
const RULE_IDS = Object.keys(JACK_RULES) as JackRuleId[];

export default function PacinJack() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<JackMode>("casino");
  const [ruleId, setRuleId] = useState<JackRuleId>("classic");
  const [seatCount, setSeatCount] = useState<JackSeatCount>(7);
  const [decks, setDecks] = useState(1);
  const [cardDesign, setCardDesign] = useState<CardDesignId>(() => (localStorage.getItem("pacinJack_cardDesign") as CardDesignId) || "classic");
  const [state, setState] = useState<JackState>(() => startPacinJack());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(true);
  const design = CARD_DESIGNS[cardDesign];
  const rules = JACK_RULES[ruleId];
  const operatorSeats = state.seats.filter((seat) => seat.operator).length;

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
  const doAction = (id: number, action: JackAction) => setState((current) => actJack(current, id, action));
  const occupied = useMemo(() => state.seats.filter((seat) => seat.claimed).length, [state.seats]);

  return <main className="pacinjack-page">
    <div className="pacinjack-shell">
      <header className="pacinjack-header">
        <button className="pacinjack-icon-button" onClick={() => navigate("/")} aria-label="Back to PacinGame hub"><ArrowLeft size={17} /></button>
        <img src={PACINJACK_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
        <div><h1>PacinJack</h1><p>SEVEN-SEAT BLACKJACK TABLE · PLAY CHIPS ONLY</p></div>
        <button className="pacinjack-icon-button" onClick={() => setSettingsOpen((value) => !value)} aria-label="Open PacinJack settings"><Settings2 size={17} /></button>
      </header>
      <div className="pacinjack-safety-banner">SIMULATED PLAY ONLY · PLAY CHIPS / POINTS · NO MONEY · NO CASH VALUE</div>
      <section className="pacinjack-topbar">
        <div><span>YOUR TOTAL</span><strong>⭐ {state.totalChips.toLocaleString()}</strong></div>
        <div><span>SHOE</span><strong>{state.shoe.length} / {rules.decks * (rules.spanishDeck ? 48 : 52)} left</strong></div>
        <div><span>ACTIVE SEATS</span><strong>{occupied} / {state.seatCount}</strong></div>
        <button onClick={() => setState((current) => dealJack(current))} className="pacinjack-reset" disabled={state.phase !== "lobby" || occupied === 0}><Users size={14} /> DEAL HAND</button>
        <button onClick={reset} className="pacinjack-reset"><RotateCcw size={14} /> NEW HAND</button>
      </section>
      {settingsOpen && <section className="pacinjack-settings-panel">
        <div className="pacinjack-setting-row"><b>MODE</b><button className={mode === "casino" ? "selected" : ""} onClick={() => configure("casino", ruleId, 7)}>CASINO MODE</button><button className={mode === "home" ? "selected" : ""} onClick={() => configure("home", ruleId, seatCount)}>HOME MODE</button></div>
        <div className="pacinjack-setting-row"><b>RULESET</b>{RULE_IDS.map((id) => <button key={id} className={ruleId === id ? "selected" : ""} onClick={() => configure(mode, id, mode === "casino" ? 7 : seatCount)}>{JACK_RULES[id].label}</button>)}</div>
        {mode === "home" && <div className="pacinjack-setting-row"><b>SEATS</b>{([3, 5, 7, 9] as JackSeatCount[]).map((count) => <button key={count} className={seatCount === count ? "selected" : ""} onClick={() => configure(mode, ruleId, count)}>{count}</button>)}<b>DECKS</b><button className={decks === 1 ? "selected" : ""} onClick={() => { setDecks(1); configure(mode, ruleId, seatCount); }}>1</button><button className={decks === 2 ? "selected" : ""} onClick={() => { setDecks(2); configure(mode, ruleId, seatCount); }}>2</button></div>}
        <div className="pacinjack-card-picker"><b>CARD BACK</b>{(Object.keys(CARD_DESIGNS) as CardDesignId[]).map((id) => <button key={id} onClick={() => setCardDesign(id)} className={cardDesign === id ? "selected" : ""}><span style={{ background: CARD_DESIGNS[id].back, color: CARD_DESIGNS[id].accent }}>♛</span>{CARD_DESIGNS[id].label}</button>)}</div>
      </section>}
      <section className="pacinjack-rules-panel">
        <button onClick={() => setRulesOpen((value) => !value)}><span><CircleHelp size={16} /> {mode === "casino" ? "CASINO RULES" : "HOME RULES · HOST'S HOUSE RULES, NOT UNIVERSAL"}</span><ChevronDown className={rulesOpen ? "rotate" : ""} size={18} /></button>
        {rulesOpen && <div><b>{rules.label}</b><span>{rules.decks}-deck shoe · Dealer {rules.dealerHitsSoft17 ? "hits" : "stands on"} soft 17 · Blackjack {rules.blackjackPayout}:2 · {rules.allowDouble ? "Double" : "No double"} · {rules.allowSplit ? "Split" : "No split"} · {rules.allowSurrender ? "Surrender" : "No surrender"}</span></div>}
      </section>
      <section className="pacinjack-table" style={{ "--jack-accent": design.accent } as React.CSSProperties}>
        <div className="pacinjack-watermark"><img src={PACINJACK_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></div>
        <DealerZone state={state} design={design} />
        <div className="pacinjack-seat-arc" style={{ gridTemplateColumns: `repeat(${state.seatCount}, minmax(88px, 1fr))` }}>
          {state.seats.map((seat) => <SeatComponent key={seat.id} seat={seat} design={design} active={state.activeSeat === seat.id} phase={state.phase} onToggle={() => toggleSeat(seat.id)} onBet={(bet) => setBet(seat.id, bet)} onAction={(action) => doAction(seat.id, action)} />)}
        </div>
        <div className="pacinjack-table-status">{state.phase === "lobby" ? `Tap empty seats to sit · ${3 - operatorSeats} operator position${3 - operatorSeats === 1 ? "" : "s"} available` : state.phase === "complete" ? "HAND COMPLETE · Review individual seat results" : state.activeSeat >= 0 ? `YOUR TURN · SEAT ${state.activeSeat + 1}` : "DEALER ZONE ACTIVE"}</div>
      </section>
      <section className="pacinjack-log"><b>TABLE LOG</b>{state.log.slice(-4).map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</section>
      <footer className="pacinjack-footer"><Users size={14} /> Virtual Opponents use basic strategy · Independent seat wagers · Every result settles separately</footer>
    </div>
  </main>;
}

function DealerZone({ state, design }: { state: JackState; design: { back: string; accent: string } }) {
  const showFirst = state.rules.doubleExposure || state.phase === "complete";
  return <div className="pacinjack-dealer-zone"><div className="pacinjack-dealer-label">DEALER ZONE · HOUSE HAND</div><div className="pacinjack-tray"><span>DISCARD<br /><b>{state.discard.length}</b></span><div className="pacinjack-dealer-hand">{state.dealer.cards.length ? state.dealer.cards.map((card, index) => <PacinCard key={card.id} card={card} design={design} faceDown={index === 0 && !showFirst && state.phase !== "complete"} />) : <i>Dealer Hand Area</i>}</div><span>SHOE<br /><b>{state.shoe.length}</b></span><span>⭐ CHIP TRAY<br /><b>PLAY ONLY</b></span></div></div>;
}
function SeatComponent({ seat, design, active, phase, onToggle, onBet, onAction }: { seat: JackState["seats"][number]; design: { back: string; accent: string }; active: boolean; phase: JackState["phase"]; onToggle: () => void; onBet: (bet: number) => void; onAction: (action: JackAction) => void }) {
  const hand = seat.hands[seat.activeHand]; const valueInfo = hand ? handValue(hand.cards) : { label: "EMPTY", total: 0, soft: false, blackjack: false }; const canAct = active && phase === "players" && hand?.status === "active";
  return <article className={`pacinjack-seat ${active ? "active" : ""} ${!seat.claimed ? "empty" : ""}`}>
    <div className="pacinjack-seat-title"><b>SEAT {seat.id + 1}</b>{seat.operator && <span>YOU</span>}</div>
    {!seat.claimed ? <button className="pacinjack-sit" onClick={onToggle}>＋ TAP TO SIT</button> : <>
      <div className="pacinjack-seat-player">{seat.name}</div><div className="pacinjack-bet-spot">⭐ {hand?.bet ?? 25} <small>PLAY CHIPS</small></div>
      {phase === "lobby" && <label className="pacinjack-bet-select">BET <select value={hand?.bet ?? 25} onChange={(event) => onBet(Number(event.target.value))}>{JACK_BETS.map((bet) => <option key={bet} value={bet}>{bet} ⭐</option>)}</select></label>}
      <div className="pacinjack-hand">{hand?.cards.length ? hand.cards.map((card) => <PacinCard key={card.id} card={card} design={design} />) : <i>Hand Area</i>}</div>
      <div className={`pacinjack-value ${valueInfo.total > 21 ? "bust" : ""}`}>{valueInfo.label}</div>
      <div className="pacinjack-actions">{(["hit", "stand", "double", "split", "surrender"] as JackAction[]).map((action) => <button key={action} disabled={!canAct || (action === "double" && hand.cards.length !== 2) || (action === "split" && !(hand.cards.length === 2 && hand.cards[0].rank === hand.cards[1].rank)) || (action === "surrender" && !stateAllowSurrender(seat))} onClick={() => onAction(action)}>{action}</button>)}</div>
      {phase === "lobby" && <button className="pacinjack-unclaim" onClick={onToggle}>UNCLAIM BEFORE DEAL</button>}
      {seat.result && <div className="pacinjack-result">{seat.result}</div>}
    </>}
  </article>;
}
function stateAllowSurrender(seat: JackState["seats"][number]) { return Boolean(seat.hands[0]); }
function PacinCard({ card, design, faceDown = false }: { card: JackCard; design: { back: string; accent: string }; faceDown?: boolean }) { return faceDown ? <div className="pacinjack-card pacinjack-card-back" style={{ background: design.back, borderColor: design.accent, color: design.accent }}>♛<small>PacinJack</small></div> : <div className={`pacinjack-card ${["♥", "♦"].includes(card.suit) ? "red" : "black"}`}><b>{card.rank}</b><span>{card.suit}</span></div>; }
