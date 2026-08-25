import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Clock3, Crosshair, RotateCcw, Shield, Swords, Zap } from "lucide-react";
import { PACIN_RIPOSTE_AVATARS, PACIN_RIPOSTE_LOGO } from "@/const";
import { classifySwipe, moveFor, nextPrompt, RIPOSTE_AVATAR_EMOJIS, RIPOSTE_MOVES, scoreResponse, type RiposteDirection, type RiposteMove } from "@shared/pacinRiposte";

const ROUND_SECONDS = 30;
const roundsToPlay = 3;

type Phase = "setup" | "live" | "complete";
type Avatar = (typeof PACIN_RIPOSTE_AVATARS)[number];

function formatTime(value: number) {
  return `00:${String(Math.max(0, value)).padStart(2, "0")}`;
}

export default function PacinRiposte() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [playerName, setPlayerName] = useState("Operator");
  const [playerAvatarId, setPlayerAvatarId] = useState("electro-jen");
  const [opponentId, setOpponentId] = useState("daylynn");
  const [round, setRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [successfulBlocks, setSuccessfulBlocks] = useState(0);
  const [successfulStrikes, setSuccessfulStrikes] = useState(0);
  const [prompt, setPrompt] = useState<RiposteMove>(() => nextPrompt(Date.now()));
  const [feedback, setFeedback] = useState("Read the cue. Swipe or tap the matching line.");
  const [lastResponse, setLastResponse] = useState<RiposteDirection | null>(null);
  const [swipeTrail, setSwipeTrail] = useState<string>("");
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const player = PACIN_RIPOSTE_AVATARS.find((avatar) => avatar.id === playerAvatarId) ?? PACIN_RIPOSTE_AVATARS[0];
  const opponent = PACIN_RIPOSTE_AVATARS.find((avatar) => avatar.id === opponentId) ?? PACIN_RIPOSTE_AVATARS[1];

  useEffect(() => {
    if (phase !== "live") return;
    const timer = window.setInterval(() => setTimeLeft((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [phase, round]);

  useEffect(() => {
    if (phase === "live" && timeLeft <= 0) {
      if (round < roundsToPlay) {
        setRound((value) => value + 1);
        setTimeLeft(ROUND_SECONDS);
        setFeedback(`Round ${round} complete. Reset stance for the next exchange.`);
        setPrompt(nextPrompt(Date.now() + round));
      } else {
        setPhase("complete");
        setFeedback("Session complete. Your riposte profile is ready.");
      }
    }
  }, [phase, timeLeft, round]);

  const startSession = () => {
    setScore(0);
    setStreak(0);
    setSuccessfulBlocks(0);
    setSuccessfulStrikes(0);
    setRound(1);
    setTimeLeft(ROUND_SECONDS);
    setPrompt(nextPrompt(Date.now()));
    setFeedback("Opponent entering range. Respond to the next cue.");
    setPhase("live");
  };

  const resetSession = () => {
    setPhase("setup");
    setFeedback("Read the cue. Swipe or tap the matching line.");
    setLastResponse(null);
    setSwipeTrail("");
  };

  const respond = (direction: RiposteDirection) => {
    if (phase !== "live") return;
    const result = scoreResponse(prompt, direction);
    setLastResponse(direction);
    setSwipeTrail(direction);
    setFeedback(result.message);
    if (result.success) {
      setScore((value) => value + result.points);
      setStreak((value) => value + 1);
      if (prompt.role === "defense") setSuccessfulBlocks((value) => value + 1);
      else setSuccessfulStrikes((value) => value + 1);
    } else {
      setStreak(0);
    }
    setPrompt(nextPrompt(Date.now() + score + round, prompt.direction));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current) return;
    const start = pointerStart.current;
    pointerStart.current = null;
    const direction = classifySwipe(start.x, start.y, event.clientX, event.clientY);
    if (direction) respond(direction);
    else setFeedback("Swipe farther to commit the movement.");
  };

  return (
    <main className="riposte-shell">
      <header className="riposte-topbar">
        <Link href="/" className="riposte-back"><ArrowLeft size={16} /> Hub</Link>
        <div className="riposte-wordmark"><img src={PACIN_RIPOSTE_LOGO} alt="PacinRiposte" /><span>PACIN<span>RIPOSTE</span></span></div>
        <div className="riposte-status"><span className="status-dot" /> NET: LOCAL</div>
      </header>

      {phase === "setup" && (
        <section className="riposte-setup">
          <div className="riposte-intro"><div className="eyebrow"><Zap size={14} /> MODULE 9 / KINETIC RESPONSE</div><h1>Enter the <strong>Riposte.</strong></h1><p>Read the opponent’s line, then swipe with intent. Short rounds reward attention, pacing, and a clean return to neutral.</p></div>
          <div className="riposte-setup-grid">
            <div className="riposte-panel"><div className="panel-label">YOUR OPERATOR</div><label>Name<input value={playerName} maxLength={20} onChange={(event) => setPlayerName(event.target.value)} /></label><div className="avatar-grid">{PACIN_RIPOSTE_AVATARS.map((avatar, index) => <button type="button" key={avatar.id} className={playerAvatarId === avatar.id ? "avatar-choice selected" : "avatar-choice"} onClick={() => setPlayerAvatarId(avatar.id)}><img src={avatar.image} alt={avatar.name} /><span>{RIPOSTE_AVATAR_EMOJIS[index]}</span><b>{avatar.name}</b></button>)}</div></div>
            <div className="riposte-panel"><div className="panel-label">SELECT OPPONENT</div><div className="avatar-grid">{PACIN_RIPOSTE_AVATARS.map((avatar, index) => <button type="button" key={avatar.id} className={opponentId === avatar.id ? "avatar-choice selected opponent-choice" : "avatar-choice opponent-choice"} onClick={() => setOpponentId(avatar.id)}><img src={avatar.image} alt={`${avatar.name} opponent`} /><span>{RIPOSTE_AVATAR_EMOJIS[index]}</span><b>{avatar.name}</b></button>)}</div><button type="button" className="riposte-primary" onClick={startSession}><Swords size={18} /> Start 3-Round Session</button></div>
          </div>
        </section>
      )}

      {phase !== "setup" && (
        <section className="riposte-game">
          <div className="riposte-game-head"><div><div className="eyebrow"><Crosshair size={14} /> ROUND {round} / {roundsToPlay}</div><h1>Play <strong>Square.</strong></h1></div><div className="riposte-timer"><Clock3 size={18} /><span>{formatTime(timeLeft)}</span><small>ROUND TIMER</small></div></div>
          <div className="combatants"><div className="fighter-card player-fighter"><img src={player.image} alt={player.name} /><div><span>OPERATOR</span><strong>{playerName || "Operator"}</strong><small>{player.fallback} YOUR LINE</small></div></div><div className="versus">VS</div><div className="fighter-card"><img src={opponent.image} alt={opponent.name} /><div><span>OPPONENT</span><strong>{opponent.name}</strong><small>LV 05 // ACTIVE</small></div></div></div>
          <div className="score-strip"><div><span>SCORE</span><b>{score}</b></div><div><span>STREAK</span><b>{streak}</b></div><div><span>BLOCKS</span><b>{successfulBlocks}</b></div><div><span>STRIKES</span><b>{successfulStrikes}</b></div></div>
          {phase === "complete" ? <div className="riposte-complete"><div className="complete-icon"><Shield size={32} /></div><div><div className="eyebrow">SESSION COMPLETE</div><h2>{score >= 12 ? "Perimeter secured." : "Stance recorded."}</h2><p>You completed {roundsToPlay} rounds with {successfulBlocks} successful blocks and {successfulStrikes} successful strikes. Short, focused rounds can support attention practice; this is not a medical assessment.</p></div><button type="button" className="riposte-primary" onClick={resetSession}><RotateCcw size={18} /> New session</button></div> : <div className="riposte-arena" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} role="application" aria-label="Swipe arena"><div className="arena-signal"><span className="signal-line" /><span className="signal-line" /><span className="signal-line" /></div><div className="arena-prompt"><small>{prompt.role === "defense" ? "DEFEND / BLOCK" : "ATTACK / STRIKE"}</small><strong>{prompt.label}</strong><span>{prompt.cue}</span></div><div className="arena-fencer"><img src={opponent.image} alt="Opponent in range" /><div className="attack-vector">{prompt.role === "defense" ? "INCOMING" : "OPENING"}</div></div><div className="swipe-hint">SWIPE ANYWHERE IN THE ARENA <span>↗</span></div></div>}
          <div className={phase === "complete" ? "riposte-feedback complete-feedback" : "riposte-feedback"}><span className={lastResponse ? "feedback-pip active" : "feedback-pip"} />{feedback}</div>
          {phase === "live" && <div className="move-controls"><div className="control-heading"><span>MANUAL INPUT</span><small>Use buttons if swiping is unavailable</small></div><div className="move-grid">{RIPOSTE_MOVES.map((move) => <button type="button" key={move.direction} className={move.role === "defense" ? "move-button defense" : "move-button attack"} onClick={() => respond(move.direction)}><span>{move.direction === "up-left" ? "↖" : move.direction === "up-center" ? "↑" : move.direction === "up-right" ? "↗" : move.direction === "down-left" ? "↙" : move.direction === "down-center" ? "↓" : "↘"}</span><b>{move.label}</b><small>{move.role}</small></button>)}</div></div>}
          <button type="button" className="riposte-reset" onClick={resetSession}>Exit session</button>
        </section>
      )}
    </main>
  );
}
