import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { PACINSPADES_LOGO } from "@/const";
import { playEcosystemSound } from "@shared/leaderboardAndFeedback";
import {
  Card,
  chooseAiCard,
  createDeck,
  createPlayers,
  dealHands,
  evaluateTrick,
  estimateBid,
  getRankString,
  isValidPlay,
  type PlayedCard,
  type Player,
  scoreRound,
} from "@shared/pacinSpades";

type Phase = "deal" | "bid" | "play" | "round_end";

const cardColor = (card: Card) => card.color === "red" ? "#ef4444" : "#111827";

export default function PacinSpades() {
  const [, navigate] = useLocation();
  const [players, setPlayers] = useState<Player[]>(() => createPlayers());
  const [phase, setPhase] = useState<Phase>("deal");
  const [turnIdx, setTurnIdx] = useState(0);
  const [leadPlayerIdx, setLeadPlayerIdx] = useState(0);
  const [table, setTable] = useState<PlayedCard[]>([]);
  const [roundNumber, setRoundNumber] = useState(1);
  const [message, setMessage] = useState("Initialize protocol.");
  const [soundOn, setSoundOn] = useState(() => localStorage.getItem("pacingame:sound") !== "false");

  const cue = (kind: "click" | "success" = "click") => {
    if (soundOn) playEcosystemSound(kind);
  };

  const startRound = () => {
    setPlayers((current) => dealHands(createDeck(), current));
    setTable([]);
    setPhase("bid");
    setTurnIdx(leadPlayerIdx);
    setMessage("Assess your hand and predict your tricks.");
  };

  useEffect(() => {
    if (phase === "deal") startRound();
  }, [phase]);

  const handlePlayerBid = (bid: number) => {
    const nextPlayers = players.map((player, index) => ({ ...player, bid: index === 0 ? bid : estimateBid(player.hand) }));
    setPlayers(nextPlayers);
    setPhase("play");
    setTurnIdx(leadPlayerIdx);
    setMessage(`${nextPlayers[leadPlayerIdx].name} leads the first trick.`);
    cue("success");
  };

  const finishTrick = (currentTable: PlayedCard[]) => {
    const winnerId = evaluateTrick(currentTable);
    if (!winnerId) return;
    const winnerIdx = players.findIndex((player) => player.id === winnerId);
    const updatedPlayers = players.map((player, index) => index === winnerIdx ? { ...player, tricks: player.tricks + 1 } : player);
    const roundComplete = updatedPlayers[0].hand.length === 0;
    setTable([]);
    setTurnIdx(winnerIdx);
    setLeadPlayerIdx(winnerIdx);
    setMessage(`${updatedPlayers[winnerIdx].name} secures the trick.`);
    cue("success");
    if (roundComplete) {
      setPlayers(scoreRound(updatedPlayers));
      setPhase("round_end");
      setMessage(`Round ${roundNumber} complete.`);
    } else {
      setPlayers(updatedPlayers);
    }
  };

  const playCard = (playerId: string, card: Card) => {
    if (phase !== "play") return;
    const playerIndex = players.findIndex((player) => player.id === playerId);
    if (playerIndex < 0 || playerIndex !== turnIdx) return;
    const player = players[playerIndex];
    if (!isValidPlay(card, player.hand, table)) {
      if (!player.isAI) setMessage("System error: must follow the lead suit.");
      cue("click");
      return;
    }
    const updatedPlayers = players.map((candidate, index) => index === playerIndex ? { ...candidate, hand: candidate.hand.filter((candidateCard) => candidateCard.id !== card.id) } : candidate);
    const nextTable = [...table, { playerId, card }];
    setPlayers(updatedPlayers);
    setTable(nextTable);
    cue("click");
    if (nextTable.length === 4) {
      window.setTimeout(() => finishTrick(nextTable), 650);
    } else {
      setTurnIdx((playerIndex + 1) % 4);
    }
  };

  useEffect(() => {
    if (phase !== "play" || table.length === 4) return;
    const currentPlayer = players[turnIdx];
    if (!currentPlayer?.isAI) return;
    const timeout = window.setTimeout(() => {
      const card = chooseAiCard(currentPlayer.hand, table);
      if (card) playCard(currentPlayer.id, card);
    }, 800);
    return () => window.clearTimeout(timeout);
  }, [turnIdx, phase, table, players]);

  const nextRound = () => {
    setRoundNumber((current) => current + 1);
    setLeadPlayerIdx((roundNumber) % 4);
    setPhase("deal");
    cue("success");
  };

  const CardVisual = ({ card, hidden = false, onClick, active = false }: { card?: Card; hidden?: boolean; onClick?: () => void; active?: boolean }) => (
    <button type="button" disabled={!onClick} onClick={onClick} className={`h-16 w-11 shrink-0 rounded-lg border-2 shadow-lg transition sm:h-24 sm:w-16 ${hidden ? "border-amber-700 bg-amber-500 text-amber-950" : "border-slate-200 bg-white"} ${active ? "-translate-y-2 border-amber-400 ring-2 ring-amber-300" : ""}`}>
      {hidden || !card ? <span className="text-xl opacity-70">♠</span> : <span className="flex h-full flex-col items-center justify-center text-base font-black sm:text-xl" style={{ color: cardColor(card) }}><span>{getRankString(card.rank)}</span><span className="text-xl sm:text-3xl">{card.suit}</span></span>}
    </button>
  );

  return (
    <main className="min-h-screen bg-slate-950 px-3 py-4 text-white sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2 border-amber-500 bg-slate-900 shadow-2xl">
        <header className="flex flex-wrap items-center gap-3 border-b border-amber-500/30 bg-slate-950/80 p-4">
          <Link href="/" className="rounded-full border border-amber-500/50 px-3 py-2 text-xs font-bold text-amber-200"><ArrowLeft size={14} className="mr-1 inline" /> Hub</Link>
          <img src={PACINSPADES_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-12 w-12 rounded-xl object-cover" />
          <div><h1 className="text-xl font-black text-amber-400">PacinSpades</h1><p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Wellness · Strategic Rhythm</p></div>
          <div className="ml-auto flex items-center gap-2"><button type="button" className="rounded-lg border border-slate-700 px-3 py-2 text-xs" onClick={() => { const next = !soundOn; setSoundOn(next); localStorage.setItem("pacingame:sound", String(next)); if (next) cue("success"); }} aria-label={soundOn ? "Mute sound" : "Enable sound"}>{soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}</button><button type="button" className="rounded-lg border border-amber-500/50 px-3 py-2 text-xs font-bold text-amber-200" onClick={() => { setPlayers(createPlayers()); setRoundNumber(1); setLeadPlayerIdx(0); setPhase("deal"); cue("click"); }}><RotateCcw size={14} className="mr-1 inline" /> Reset</button></div>
        </header>

        <section className="flex flex-1 flex-col gap-4 p-3 sm:p-6">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs"><span className="font-bold text-amber-300">ROUND {roundNumber}</span><span className="text-right text-slate-300">{message}</span></div>
          <div className="relative flex min-h-[550px] flex-1 items-center justify-center overflow-hidden rounded-[2rem] border border-emerald-500/20 bg-emerald-950/25 p-4 shadow-inner sm:min-h-[650px]">
            <div className="absolute inset-[12%] rounded-[5rem] border border-emerald-400/20 bg-emerald-900/10" />
            <div className="absolute top-3 flex max-w-full flex-col items-center"><div className="mb-1 rounded bg-black/50 px-2 py-1 text-[10px] text-slate-300">BOT NORTH · Bid {players[2].bid} · Won {players[2].tricks}</div><div className="flex max-w-[250px] justify-center overflow-hidden">{players[2].hand.map((card) => <CardVisual key={card.id} hidden />)}</div></div>
            <div className="absolute left-1 top-1/2 flex -translate-y-1/2 -rotate-90 flex-col items-center"><div className="mb-1 rounded bg-black/50 px-2 py-1 text-[10px] text-slate-300">BOT WEST · Bid {players[1].bid} · Won {players[1].tricks}</div><div className="flex max-w-[150px] justify-center overflow-hidden">{players[1].hand.map((card) => <CardVisual key={card.id} hidden />)}</div></div>
            <div className="absolute right-1 top-1/2 flex -translate-y-1/2 rotate-90 flex-col items-center"><div className="mb-1 rounded bg-black/50 px-2 py-1 text-[10px] text-slate-300">BOT EAST · Bid {players[3].bid} · Won {players[3].tricks}</div><div className="flex max-w-[150px] justify-center overflow-hidden">{players[3].hand.map((card) => <CardVisual key={card.id} hidden />)}</div></div>
            <div className="relative z-10 flex min-h-44 min-w-52 items-center justify-center rounded-3xl border border-amber-400/20 bg-black/20 p-4"><div className="grid grid-cols-2 gap-3">{table.map((play) => <div key={play.playerId} className="flex flex-col items-center gap-1"><CardVisual card={play.card} /><span className="text-[9px] text-slate-400">{players.find((player) => player.id === play.playerId)?.name}</span></div>)}</div></div>
            <div className="absolute bottom-2 left-1/2 flex w-full -translate-x-1/2 flex-col items-center"><div className="mb-2 flex w-full max-w-2xl justify-center overflow-x-auto px-4">{players[0].hand.map((card) => <CardVisual key={card.id} card={card} onClick={phase === "play" && turnIdx === 0 ? () => playCard("p1", card) : undefined} active={phase === "play" && turnIdx === 0 && isValidPlay(card, players[0].hand, table)} />)}</div><div className="rounded-t-xl border border-amber-500/30 bg-black/80 px-4 py-2 text-center text-xs font-bold text-amber-300">OPERATOR · Bid {players[0].bid} · Tricks {players[0].tricks} · Score {players[0].score} · Bags {players[0].bags}</div></div>
          </div>

          {phase === "bid" && <div className="rounded-2xl border border-amber-500/40 bg-slate-950 p-4 text-center"><h2 className="font-black text-amber-300">ESTIMATE TRICKS</h2><p className="mb-3 text-xs text-slate-400">Spades are trump. Choose how many tricks you expect to secure.</p><div className="grid grid-cols-7 gap-2 sm:grid-cols-14">{Array.from({ length: 14 }, (_, bid) => <button type="button" key={bid} onClick={() => handlePlayerBid(bid)} className="rounded-lg bg-white/10 px-2 py-2 text-sm font-black hover:bg-amber-400 hover:text-slate-950">{bid}</button>)}</div></div>}
          {phase === "round_end" && <div className="rounded-2xl border border-amber-500/40 bg-slate-950 p-4"><div className="mb-3 flex items-center justify-between"><h2 className="font-black text-amber-300">ROUND SUMMARY</h2><button type="button" className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-black text-slate-950" onClick={nextRound}>Next Round</button></div><div className="grid gap-2 sm:grid-cols-4">{players.map((player) => <div key={player.id} className="rounded-lg bg-white/5 p-2 text-xs"><b>{player.name}</b><div className="text-slate-400">Bid {player.bid} · Won {player.tricks}</div><strong className="text-amber-300">{player.score} pts · {player.bags} bags</strong></div>)}</div></div>}
        </section>
      </div>
    </main>
  );
}
