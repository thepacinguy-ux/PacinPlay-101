import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Crown, RotateCcw, Sparkles, Zap } from "lucide-react";
import { Link } from "wouter";
import { PACINPRESIDENTS_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import {
  PRESIDENT_AI_PROFILES,
  type PresidentRank,
  type PresidentState,
  choosePresidentAIMove,
  createPresidentState,
  enumeratePresidentMoves,
  passPresidentTurn,
  playPresidentMove,
  prepareNextPresidentRound,
} from "@shared/pacinPresidents";

const RANKS: PresidentRank[] = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"];
const rankValue = (rank: PresidentRank) => RANKS.indexOf(rank);

export default function PacinPresidents() {
  const [opponentCount, setOpponentCount] = useState(3);
  const [state, setState] = useState<PresidentState>(() => createPresidentState(3, 23));
  const [selected, setSelected] = useState<number[]>([]);
  const [roundSeed, setRoundSeed] = useState(23);
  const celebratedWinnerRef = useRef<number | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const humanTurn = state.turnIndex === 0 && state.winner === null;
  const human = state.players[0];
  const activePlayer = state.players[state.turnIndex];
  const legalMoves = useMemo(() => enumeratePresidentMoves(human.hand, state.pile), [human.hand, state.pile]);
  const selectedCards = selected.map((index) => human.hand[index]).filter(Boolean) as PresidentRank[];
  const canStrike = selectedCards.length > 0 && legalMoves.some((move) => move.indices.length === selected.length && move.cards[0] === selectedCards[0] && move.indices.every((index) => selected.includes(index)));

  useEffect(() => {
    if (state.winner !== null && celebratedWinnerRef.current !== state.winner) {
      celebratedWinnerRef.current = state.winner;
      if (state.winner === 0) sounds.playWin();
      else sounds.playLoss();
    } else if (state.winner === null) {
      celebratedWinnerRef.current = null;
    }
  }, [state.winner]);

  useEffect(() => () => { if (timerRef.current) window.clearTimeout(timerRef.current); }, []);

  useEffect(() => {
    if (state.winner !== null || state.turnIndex === 0) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setState((current) => {
        if (current.winner !== null || current.players[current.turnIndex].isHuman) return current;
        const move = choosePresidentAIMove(current);
        return move ? playPresidentMove(current, move) : passPresidentTurn(current);
      });
    }, 850);
    return () => { if (timerRef.current) window.clearTimeout(timerRef.current); };
  }, [state]);

  const deploy = (count = opponentCount) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const nextSeed = roundSeed + 7;
    setRoundSeed(nextSeed);
    setSelected([]);
    setState(createPresidentState(count, nextSeed));
  };

  const toggleCard = (index: number) => {
    if (!humanTurn) return;
    setSelected((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index].sort((a, b) => a - b));
  };

  const executeStrike = () => {
    if (!humanTurn || !canStrike) return;
    const next = playPresidentMove(state, { indices: selected, cards: selectedCards });
    if (next !== state) { setState(next); setSelected([]); }
  };

  const pass = () => {
    if (!humanTurn) return;
    setState(passPresidentTurn(state));
    setSelected([]);
  };

  const roleText = state.winner !== null ? `${state.players[state.winner].name} is the Sovereign.` : `${activePlayer.name} holds initiative.`;

  return (
    <main className="presidents-shell">
      <header className="presidents-topbar">
        <Link href="/" className="presidents-back"><ArrowLeft size={16} /> PacinGame</Link>
        <div className="presidents-brand"><img src={PACINPRESIDENTS_LOGO} alt="PacinPresidents" /><span>PACIN<span>PRESIDENTS</span></span></div>
        <span className="presidents-status"><span className="status-dot" /> LOCAL MATRIX</span>
      </header>

      <section className="presidents-hero">
        <div className="presidents-kicker"><Crown size={14} /> SOVEREIGN HIERARCHY</div>
        <h1>Deal. <strong>Deploy.</strong> Dominate.</h1>
        <p>Discard kinetic assets faster than every Saboteur. The first operator empty-handed becomes Sovereign; the last remains in the Sludge.</p>
      </section>

      <section className="presidents-control-panel">
        <div><span className="presidents-label">OPERATORS</span><select value={opponentCount} onChange={(event) => { const next = Number(event.target.value); setOpponentCount(next); deploy(next); }}><option value={1}>2 operators · 1v1</option><option value={2}>3 operators</option><option value={3}>4 operators</option><option value={4}>5 operators</option><option value={5}>6 operators</option><option value={6}>7 operators</option></select></div>
        <button type="button" className="presidents-deploy" onClick={() => deploy()}><Zap size={16} /> Deploy matrix</button>
      </section>

      <section className="presidents-board">
        <div className="presidents-board-head"><div><span className="presidents-label">SABOTEUR NODES</span><h2>{roleText}</h2></div><span className="presidents-turn-chip">TURN {state.turnIndex + 1} / {state.players.length}</span></div>
        <div className="presidents-ai-grid">{state.players.slice(1).map((player, index) => <div className={`presidents-ai-badge ${state.turnIndex === index + 1 ? "is-active" : ""}`} key={`${player.name}-${index}`}><span className="presidents-ai-orb">{PRESIDENT_AI_PROFILES[index]?.name.slice(0, 1) ?? "S"}</span><span><b>{player.name}</b><small>{player.hand.length} assets · {player.style}</small></span></div>)}</div>
        <div className="presidents-pile"><span className="presidents-label">ACTIVE PILE · {state.pile ? `${state.pile.count} ASSET${state.pile.count > 1 ? "S" : ""}` : "OPEN"}</span><strong>{state.pile?.rank ?? "—"}</strong>{state.pile?.rank === "2" && <small>SYSTEM OVERRIDE</small>}</div>
        <div className="presidents-feed">{state.log.map((entry, index) => <span key={`${entry}-${index}`}><Sparkles size={12} /> {entry}</span>)}</div>
      </section>

      <section className="presidents-hand-panel">
        <div className="presidents-hand-head"><div><span className="presidents-label">YOUR KINETIC ASSETS</span><h2>{human.hand.length} cards remain</h2></div><span className="presidents-selection">{selected.length ? `${selected.length} selected` : "Select a strike"}</span></div>
        <div className="presidents-hand" aria-label="Your cards">{human.hand.map((card, index) => <button type="button" key={`${card}-${index}`} className={`president-card rank-${rankValue(card)} ${selected.includes(index) ? "is-selected" : ""}`} onClick={() => toggleCard(index)} disabled={!humanTurn} aria-label={`Select ${card}`}><span>{card}</span><small>{card === "2" ? "OVERRIDE" : "ASSET"}</small></button>)}</div>
        <div className="presidents-actions"><button type="button" className="presidents-strike" onClick={executeStrike} disabled={!canStrike || !humanTurn}>Execute strike</button><button type="button" className="presidents-pass" onClick={pass} disabled={!humanTurn}>Pass / hold</button><button type="button" className="presidents-reset" onClick={() => deploy()}><RotateCcw size={15} /> Reset</button></div>
        {!humanTurn && state.winner === null && <p className="presidents-wait">{activePlayer.name} is calculating the next deployment…</p>}
        {state.winner !== null && <div className="presidents-result"><Crown size={18} /><strong>{state.players[state.winner].name} claims the Sovereign seat.</strong><button type="button" onClick={() => setState(prepareNextPresidentRound(state, roundSeed + 11))}>Next hierarchy round</button></div>}
      </section>

      <footer className="presidents-footer">PacinPresidents / Sovereign Hierarchy · local play is offline-ready</footer>
    </main>
  );
}
