import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Clock3, Crosshair, RotateCcw, Shield, Swords, Volume2, VolumeX, Zap } from "lucide-react";
import { PACIN_RIPOSTE_AVATARS, PACIN_RIPOSTE_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import DynamicJoystick, { type JoystickVector } from "@/components/DynamicJoystick";
import { useHaptics } from "@/contexts/HapticsContext";
import { classifySwipe, moveFor, nextPrompt, RIPOSTE_AVATAR_EMOJIS, RIPOSTE_MOVES, scoreResponse, type RiposteDirection, type RiposteMove } from "@shared/pacinRiposte";

const ROUND_SECONDS = 30;
const roundsToPlay = 3;

function playMartialCue(kind: "strike" | "block" | "hit") {
  if (typeof window === "undefined") return;
  const AudioContextCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;
  const context = new AudioContextCtor();
  const now = context.currentTime;
  const frequencies = kind === "block" ? [220, 440] : kind === "hit" ? [110, 165] : [330, 660];
  frequencies.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = kind === "block" ? "triangle" : "sawtooth";
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(55, frequency * 0.55), now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06 / (index + 1), now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.18);
  });
  window.setTimeout(() => void context.close(), 260);
}

type Phase = "setup" | "live" | "complete";
type Avatar = (typeof PACIN_RIPOSTE_AVATARS)[number];

function formatTime(value: number) {
  return `00:${String(Math.max(0, value)).padStart(2, "0")}`;
}

export default function PacinRiposte() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [playerName, setPlayerName] = useState("Operator");
  const [playerAvatarId, setPlayerAvatarId] = useState("mighty-mymy");
  const [opponentId, setOpponentId] = useState("devastating-daylynn");
  const [round, setRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [successfulBlocks, setSuccessfulBlocks] = useState(0);
  const [successfulStrikes, setSuccessfulStrikes] = useState(0);
  const [prompt, setPrompt] = useState<RiposteMove>(() => nextPrompt(Date.now()));
  const [feedback, setFeedback] = useState("Read the cue. Swipe or tap the matching line.");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastResponse, setLastResponse] = useState<RiposteDirection | null>(null);
  const [swipeTrail, setSwipeTrail] = useState<string>("");
  const [joystickEnabled, setJoystickEnabled] = useState(false);
  const { vibrate } = useHaptics();
  const sessionWon = score >= 12 || successfulBlocks + successfulStrikes >= 8;
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const player = PACIN_RIPOSTE_AVATARS.find((avatar) => avatar.id === playerAvatarId) ?? PACIN_RIPOSTE_AVATARS[0];
  const opponent = PACIN_RIPOSTE_AVATARS.find((avatar) => avatar.id === opponentId) ?? PACIN_RIPOSTE_AVATARS[1];
  const celebratedPhaseRef = useRef<Phase>("setup");

  useEffect(() => {
    if (phase === "complete" && celebratedPhaseRef.current !== "complete") {
      celebratedPhaseRef.current = "complete";
      vibrate("complete");
      if (sessionWon) sounds.playWin();
      else sounds.playLoss();
    } else if (phase === "setup") {
      celebratedPhaseRef.current = "setup";
    }
  }, [phase, sessionWon, vibrate]);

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
    vibrate(result.success ? "progress" : "error");
    if (soundEnabled) playMartialCue(result.success ? (prompt.role === "defense" ? "block" : "strike") : "hit");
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

  const respondFromJoystick = (vector: JoystickVector) => {
    if (phase !== "live" || Math.hypot(vector.x, vector.y) < 0.35) return;
    const direction: RiposteDirection = vector.y < -0.35 ? (vector.x < -0.35 ? "up-left" : vector.x > 0.35 ? "up-right" : "up-center") : vector.y > 0.35 ? (vector.x < -0.35 ? "down-left" : vector.x > 0.35 ? "down-right" : "down-center") : vector.x < 0 ? "down-left" : "down-right";
    respond(direction);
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
        <div className="riposte-wordmark"><img src={PACIN_RIPOSTE_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PACIN<span>RIPOSTE</span></span></div>
        <div className="riposte-status"><button type="button" className="riposte-sound-toggle" aria-label={soundEnabled ? "Mute fencing sounds" : "Enable fencing sounds"} onClick={() => setSoundEnabled((value) => !value)}>{soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}</button><span className="status-dot" /> NET: LOCAL</div>
      </header>

      {phase === "setup" && (
        <section className="riposte-setup">
          <div className="riposte-intro"><div className="eyebrow"><Zap size={14} /> MODULE 9 / KINETIC RESPONSE</div><h1>Enter the <strong>Riposte.</strong></h1><p>Read the opponent’s line, then swipe with intent. Short rounds reward attention, pacing, and a clean return to neutral.</p></div>
          <div className="riposte-setup-grid">
            <div className="riposte-panel"><div className="panel-label">YOUR OPERATOR</div><label>Name<input value={playerName} maxLength={20} autoComplete="nickname" onChange={(event) => setPlayerName(event.target.value)} onBlur={() => { if (!playerName.trim()) setPlayerName("Operator"); }} /></label><div className="avatar-grid">{PACIN_RIPOSTE_AVATARS.map((avatar, index) => <button type="button" key={avatar.id} className={`${playerAvatarId === avatar.id ? "avatar-choice selected" : "avatar-choice"}${avatar.id === "kay-gee" ? " kay-gee-avatar" : ""}`} onClick={() => setPlayerAvatarId(avatar.id)}><img src={avatar.image} alt="PacinGuy Productions- PcinGame Universe" /><span>{RIPOSTE_AVATAR_EMOJIS[index]}</span><b>{avatar.name}</b></button>)}</div></div>
            <div className="riposte-panel"><div className="panel-label">SELECT OPPONENT</div><div className="avatar-grid">{PACIN_RIPOSTE_AVATARS.map((avatar, index) => <button type="button" key={avatar.id} className={`${opponentId === avatar.id ? "avatar-choice selected opponent-choice" : "avatar-choice opponent-choice"}${avatar.id === "kay-gee" ? " kay-gee-avatar" : ""}`} onClick={() => setOpponentId(avatar.id)}><img src={avatar.image} alt="PacinGuy Productions- PcinGame Universe" /><span>{RIPOSTE_AVATAR_EMOJIS[index]}</span><b>{avatar.name}</b></button>)}</div><button type="button" className="riposte-primary" onClick={startSession}><Swords size={18} /> Start 3-Round Session</button></div>
          </div>
        </section>
      )}

      {phase !== "setup" && (
        <section className="riposte-game">
          <div className="riposte-game-head"><div><div className="eyebrow"><Crosshair size={14} /> ROUND {round} / {roundsToPlay}</div><h1>Play <strong>Square.</strong></h1></div><div className="riposte-timer"><Clock3 size={18} /><span>{formatTime(timeLeft)}</span><small>ROUND TIMER</small></div></div>
          <div className="combatants"><div className="fighter-card player-fighter"><img className={player.id === "kay-gee" ? "kay-gee-image" : ""} src={player.image} alt="PacinGuy Productions- PcinGame Universe" /><div><span>OPERATOR</span><strong>{playerName || "Operator"}</strong><small>{player.fallback} YOUR LINE</small></div></div><div className="versus">VS</div><div className="fighter-card"><img className={opponent.id === "kay-gee" ? "kay-gee-image" : ""} src={opponent.image} alt="PacinGuy Productions- PcinGame Universe" /><div><span>OPPONENT</span><strong>{opponent.name}</strong><small>LV 05 // ACTIVE</small></div></div></div>
          <div className="score-strip"><div><span>SCORE</span><b>{score}</b></div><div><span>STREAK</span><b>{streak}</b></div><div><span>BLOCKS</span><b>{successfulBlocks}</b></div><div><span>STRIKES</span><b>{successfulStrikes}</b></div></div>
          {phase === "complete" ? <div className={sessionWon ? "riposte-complete riposte-win" : "riposte-complete riposte-loss"}><div className="complete-icon">{sessionWon ? <span className="outcome-glyph">🏆</span> : <span className="outcome-glyph">💥</span>}</div><div><div className="eyebrow">{sessionWon ? "CONGRATULATIONS / CLEAN RIPOSTE" : "DEVASTATING RESULT / RESET STANCE"}</div><h2>{sessionWon ? "You held the line." : "The line broke."}</h2><p>You completed {roundsToPlay} rounds with {successfulBlocks} successful blocks and {successfulStrikes} successful strikes. This short activity records play performance only; it is not a medical assessment.</p></div><button type="button" className="riposte-primary" onClick={resetSession}><RotateCcw size={18} /> New session</button></div> : <div className="riposte-arena" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} role="application" aria-label="Swipe arena"><div className="arena-signal"><span className="signal-line" /><span className="signal-line" /><span className="signal-line" /></div><div className="arena-prompt"><small>{prompt.role === "defense" ? "DEFEND / BLOCK" : "ATTACK / STRIKE"}</small><strong>{prompt.label}</strong><span>{prompt.cue}</span></div><div className="arena-fencer"><img src={opponent.image} alt="PacinGuy Productions- PcinGame Universe" /><div className="attack-vector">{prompt.role === "defense" ? "INCOMING" : "OPENING"}</div></div><div className="swipe-hint">SWIPE ANYWHERE IN THE ARENA <span>↗</span></div></div>}
          <div className={phase === "complete" ? "riposte-feedback complete-feedback" : "riposte-feedback"}><span className={lastResponse ? "feedback-pip active" : "feedback-pip"} />{feedback}</div>
          {phase === "live" && <div className="move-controls"><div className="control-heading"><span>MANUAL INPUT</span><small>Use buttons if swiping is unavailable</small><button type="button" className={`riposte-joystick-toggle ${joystickEnabled ? "active" : ""}`} onClick={() => setJoystickEnabled((value) => !value)} aria-pressed={joystickEnabled}>JOYSTICK {joystickEnabled ? "ON" : "OFF"}</button></div><div className="move-grid">{RIPOSTE_MOVES.map((move) => <button type="button" key={move.direction} className={move.role === "defense" ? "move-button defense" : "move-button attack"} onClick={() => respond(move.direction)}><span>{move.direction === "up-left" ? "↖" : move.direction === "up-center" ? "↑" : move.direction === "up-right" ? "↗" : move.direction === "down-left" ? "↙" : move.direction === "down-center" ? "↓" : "↘"}</span><b>{move.label}</b><small>{move.role}</small></button>)}</div>{joystickEnabled && <div className="riposte-joystick-wrap"><DynamicJoystick onCommit={respondFromJoystick} label="PacinRiposte dynamic joystick. Drag and release to commit a strike or block direction." /></div>}</div>}
          <button type="button" className="riposte-reset" onClick={resetSession}>Exit session</button>
        </section>
      )}
    </main>
  );
}
