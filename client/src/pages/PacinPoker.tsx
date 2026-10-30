import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, BookOpen, Brain, ChevronRight, Coins, Eye, RotateCcw, ShieldAlert, Sparkles } from "lucide-react";
import { PACINPOKER_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import {
  AI_POKER_ROSTER,
  advisorForHand,
  applyPokerAction,
  choosePokerAIMove,
  createPokerState,
  type PokerAction,
  type PokerCard,
  type PokerState,
  type PokerTell,
  type PokerVariant,
  variantLabel,
  tellForAIAction,
} from "@shared/pacinPoker";

const variantOptions: { value: PokerVariant; label: string; detail: string }[] = [
  { value: "texas", label: "Texas Hold’em", detail: "2 private cards + 5-card Macro Grid" },
  { value: "draw", label: "5-Card Draw", detail: "Five private assets, one tactical exchange" },
  { value: "omaha", label: "Omaha Hold’em", detail: "Four private assets, stronger connectivity" },
  { value: "stud", label: "7-Card Stud", detail: "Seven exposed/private assets, no community" },
  { value: "short", label: "Short Deck Hold’em", detail: "36-card high-voltage deck" },
];

const tellFrames: Record<PokerTell, string[]> = {
  strong: ["-_-", "O_O", "▼_▼", "$-_-$"],
  weak: ["-_-", "o_o", ">_<", "-_-;"],
  bluffing: ["-_-", "O_o", "o_O", "-_-"],
};

function formatCard(card: PokerCard) { return `${card.rank}${card.suit}`; }
function cardIsRed(card: PokerCard) { return card.suit === "♥" || card.suit === "♦"; }

export default function PacinPoker() {
  const [variant, setVariant] = useState<PokerVariant>("texas");
  const [playerCount, setPlayerCount] = useState(4);
  const [learnerMode, setLearnerMode] = useState(true);
  const [state, setState] = useState<PokerState>(() => createPokerState("texas", 4, true, 101));
  const [deployed, setDeployed] = useState(false);
  const [telemetry, setTelemetry] = useState<Record<number, PokerTell>>({});
  const showdownCueRef = useRef(false);

  const humanTurn = deployed && state.street !== "showdown" && state.currentPlayer === 0;
  const advisorText = useMemo(() => advisorForHand(state), [state]);
  const currentName = state.players[state.currentPlayer]?.name ?? "Sovereign Operator";
  const selectedVariant = variantOptions.find((option) => option.value === state.variant) ?? variantOptions[0];
  const humanNeedsToCall = state.currentBet > state.players[0].currentBet;
  const humanCanCheck = humanTurn && !humanNeedsToCall;

  useEffect(() => {
    if (state.street === "showdown" && !showdownCueRef.current) {
      showdownCueRef.current = true;
      if (state.winners.includes(0)) sounds.playWin();
      else sounds.playLoss();
    }
    if (state.street !== "showdown") showdownCueRef.current = false;
  }, [state.street, state.winners]);

  useEffect(() => {
    if (!deployed || state.street === "showdown" || state.currentPlayer === 0) return;
    const aiId = state.currentPlayer;
    const timer = window.setTimeout(() => {
      const action = choosePokerAIMove(state, aiId);
      setTelemetry((previous) => ({ ...previous, [aiId]: tellForAIAction(action, aiId, state.seed) }));
      setState((previous) => {
        const next = applyPokerAction(previous, action);
        return { ...next, players: next.players.map((player) => player.id === aiId ? { ...player, tell: tellForAIAction(action, aiId, previous.seed) } : player) };
      });
    }, 820);
    return () => window.clearTimeout(timer);
  }, [deployed, state]);

  const deployMatrix = () => {
    setTelemetry({});
    setState(createPokerState(variant, playerCount, learnerMode, Date.now() % 100000));
    setDeployed(true);
  };

  const executeHumanAction = (action: PokerAction) => {
    if (!humanTurn) return;
    setState((previous) => applyPokerAction(previous, action));
  };

  const resetHand = () => {
    setTelemetry({});
    setState(createPokerState(state.variant, state.playerCount, state.learnerMode, (state.seed + 97) % 100000));
    setDeployed(true);
  };

  return (
    <main className="presidents-shell poker-shell">
      <header className="presidents-topbar poker-topbar">
        <Link href="/" className="presidents-back"><ArrowLeft size={15} /> PacinGame</Link>
        <div className="presidents-brand"><img src={PACINPOKER_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PACIN<span>POKER</span></span></div>
        <div className="presidents-status"><span className="status-dot" /> PLAY MONEY ONLY</div>
      </header>

      {!deployed ? (
        <section className="poker-setup">
          <div className="poker-setup-art"><img src={PACINPOKER_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></div>
          <div className="presidents-kicker"><Coins size={14} /> KINETIC CAPITAL TRAINING</div>
          <h1>Read the grid.<br /><strong>Protect the stack.</strong></h1>
          <p>Practice five poker formats with local Virtual Opponent Saboteurs. This is a play-money discipline lab: no deposits, wagering, cash value, or prizes.</p>
          <div className="poker-setup-grid">
            <label className="poker-field"><span className="presidents-label">Operational variant</span><select value={variant} onChange={(event) => setVariant(event.target.value as PokerVariant)}>{variantOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select><small>{variantOptions.find((option) => option.value === variant)?.detail}</small></label>
            <label className="poker-field"><span className="presidents-label">Perimeter size</span><select value={playerCount} onChange={(event) => setPlayerCount(Number(event.target.value))}>{[2, 3, 4, 5, 6, 7, 8].map((count) => <option key={count} value={count}>{count} operators</option>)}</select><small>One human operator plus local Virtual Opponent profiles.</small></label>
          </div>
          <label className="poker-toggle"><input type="checkbox" checked={learnerMode} onChange={(event) => setLearnerMode(event.target.checked)} /><span><Brain size={16} /> Tactical Advisor learner mode</span><small>{learnerMode ? "Active: discipline feedback is visible." : "Off: unassisted combat."}</small></label>
          <button type="button" className="presidents-deploy poker-deploy" onClick={deployMatrix}><Sparkles size={16} /> Deploy play-money matrix <ChevronRight size={16} /></button>
        </section>
      ) : (
        <>
          <section className="poker-hero"><div className="presidents-kicker"><Coins size={14} /> {selectedVariant.label.toUpperCase()} · PLAY-MONEY SIMULATION</div><h1>Control the <strong>capital.</strong><br />Audit the tell.</h1><p>Chips have no cash value. Use each decision to train pacing, probability awareness, and disciplined play. Check when no bet is outstanding; call to match a live bet, or raise to increase it.</p></section>
          <section className="poker-board-card">
            <div className="poker-board-heading"><div><span className="presidents-label">The Macro Grid</span><h2>Active capital pool <strong>${state.pot.toLocaleString()}</strong></h2><p className="poker-bet-context">Current bet: ${state.currentBet.toLocaleString()} · Your contribution: ${state.players[0].currentBet.toLocaleString()}</p></div><div className="presidents-turn-chip">{state.street.toUpperCase()} · {currentName}</div></div>
            <div className="poker-ai-strip">{state.players.slice(1).map((player) => { const profile = AI_POKER_ROSTER[(player.id - 1) % AI_POKER_ROSTER.length]; const tell = telemetry[player.id] ?? player.tell; return <div className={`poker-ai-node ${state.currentPlayer === player.id ? "is-active" : ""}`} key={player.id}><div className={`poker-ai-face tell-${tell}`} aria-label={`${profile.name} telemetry`}>{tellFrames[tell][3]}</div><strong>{profile.name}</strong><small>{profile.style}</small><span>${player.stack.toLocaleString()}</span></div>; })}</div>
            <div className="poker-community"><div className="presidents-label">{state.variant === "stud" ? "Exposed assets" : "Community cards · Macro Grid"}</div><div className="poker-card-row">{state.community.map((card, index) => <div className={`poker-card ${cardIsRed(card) ? "is-red" : ""}`} key={`${formatCard(card)}-${index}`}><strong>{card.rank}</strong><span>{card.suit}</span></div>)}{Array.from({ length: Math.max(0, 5 - state.community.length) }).map((_, index) => <div className="poker-card is-hidden" key={`hidden-${index}`}>?</div>)}</div></div>
            <div className="poker-log">{state.log.slice(-3).map((entry, index) => <span key={`${entry}-${index}`}><Eye size={12} /> {entry}</span>)}</div>
          </section>

          {learnerMode && <section className="poker-advisor"><div className="poker-advisor-title"><Brain size={16} /> Tactical Advisor <span>LEARNER MODE ACTIVE</span></div><p>{advisorText}</p></section>}

          <section className="poker-hand-card"><div className="poker-hand-heading"><div><span className="presidents-label">Sovereign Operator</span><h2>Your kinetic assets</h2></div><div className="poker-stack"><Coins size={15} /> ${state.players[0].stack.toLocaleString()}</div></div><div className="poker-hand">{state.players[0].hand.map((card, index) => <div className={`poker-card poker-hole-card ${cardIsRed(card) ? "is-red" : ""}`} key={`${formatCard(card)}-${index}`}><strong>{card.rank}</strong><span>{card.suit}</span></div>)}</div><div className="poker-actions"><button type="button" className="poker-action retreat" onClick={() => executeHumanAction("fold")} disabled={!humanTurn}>Fold</button>{humanCanCheck ? <button type="button" className="poker-action call" onClick={() => executeHumanAction("check")} disabled={!humanTurn}>Check</button> : <button type="button" className="poker-action call" onClick={() => executeHumanAction("call")} disabled={!humanTurn}>Call</button>}<button type="button" className="poker-action raise" onClick={() => executeHumanAction(state.currentBet === 0 ? "bet" : "raise")} disabled={!humanTurn}>{state.currentBet === 0 ? "Bet" : "Raise"}</button></div>{!humanTurn && state.street !== "showdown" && <p className="poker-wait">{currentName} is reading the perimeter…</p>}</section>

          {state.street === "showdown" && <section className="poker-result"><ShieldAlert size={24} /><div><span className="presidents-label">SHOWDOWN PROTOCOL</span><h2>{state.winners.map((id) => state.players[id]?.name).join(" + ") || "Round complete"}</h2><p>Review the advisor, watch your action log, and redeploy the matrix for another practice hand.</p></div><button type="button" className="poker-reset" onClick={resetHand}><RotateCcw size={15} /> New hand</button></section>}
          <button type="button" className="poker-exit" onClick={() => setDeployed(false)}><BookOpen size={15} /> Change variant or operator count</button>
        </>
      )}
      <footer className="presidents-footer poker-footer">PacinPoker · Kinetic Capital Management · No real-money play</footer>
    </main>
  );
}
