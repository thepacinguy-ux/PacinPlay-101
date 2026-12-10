import { useEffect, useRef, useState, type TouchEvent, type MouseEvent } from "react";
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { useSound } from "@/contexts/SoundContext";

type HockeyState = {
  player: { x: number; y: number };
  opponent: { x: number; y: number };
  puck: { x: number; y: number; dx: number; dy: number };
  running: boolean;
  score: { player: number; opponent: number };
  message: string;
  winner: "player" | "opponent" | null;
};

const freshState = (): HockeyState => ({
  player: { x: 50, y: 84 },
  opponent: { x: 50, y: 16 },
  puck: { x: 50, y: 50, dx: 0, dy: 0 },
  running: false,
  score: { player: 0, opponent: 0 },
  message: "Ready for serve",
  winner: null,
});

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function PacinHockey() {
  const [, navigate] = useLocation();
  const { soundEnabled, toggleSound } = useSound();
  const [game, setGame] = useState<HockeyState>(freshState);
  const gameRef = useRef(game);
  const goalTimerRef = useRef<number | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => { gameRef.current = game; }, [game]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = gameRef.current;
      if (!current.running || current.winner) return;
      const next: HockeyState = {
        ...current,
        puck: { ...current.puck },
        player: { ...current.player },
        opponent: { ...current.opponent },
        score: { ...current.score },
      };
      next.puck.x += next.puck.dx;
      next.puck.y += next.puck.dy;
      if (next.puck.x <= 4 || next.puck.x >= 96) {
        next.puck.x = clamp(next.puck.x, 4, 96);
        next.puck.dx *= -1;
      }
      next.opponent.x += clamp(next.puck.x - next.opponent.x, -0.8, 0.8);
      if (next.puck.y < 8) {
        next.score.player += 1;
        next.running = false;
        next.message = "GOAL!";
      } else if (next.puck.y > 92) {
        next.score.opponent += 1;
        next.running = false;
        next.message = "GOAL!";
      }
      if (next.score.player >= 7 || next.score.opponent >= 7) {
        next.winner = next.score.player >= 7 ? "player" : "opponent";
        next.message = next.winner === "player" ? "YOU WIN!" : "YOU LOSE!";
      }
      gameRef.current = next;
      setGame(next);
      if (!next.running && !next.winner && next.message === "GOAL!" && goalTimerRef.current === null) {
        goalTimerRef.current = window.setTimeout(() => {
          goalTimerRef.current = null;
          const ready = { ...gameRef.current, puck: { x: 50, y: 50, dx: 0, dy: 0 }, message: "Ready for serve" };
          gameRef.current = ready;
          setGame(ready);
        }, 1000);
      }
    }, 16);
    return () => {
      window.clearInterval(timer);
      if (goalTimerRef.current !== null) window.clearTimeout(goalTimerRef.current);
    };
  }, []);

  const serve = () => {
    if (gameRef.current.winner) return;
    const next = { ...gameRef.current, puck: { x: 50, y: 50, dx: Math.random() > 0.5 ? 0.55 : -0.55, dy: Math.random() > 0.5 ? 0.65 : -0.65 }, running: true, message: "Playing" };
    gameRef.current = next;
    setGame(next);
  };

  const reset = () => {
    if (goalTimerRef.current !== null) window.clearTimeout(goalTimerRef.current);
    goalTimerRef.current = null;
    const next = freshState();
    gameRef.current = next;
    setGame(next);
  };

  const movePlayer = (clientX: number, clientY: number, rink: HTMLDivElement) => {
    const rect = rink.getBoundingClientRect();
    const next = { ...gameRef.current, player: { x: clamp(((clientX - rect.left) / rect.width) * 100, 8, 92), y: clamp(((clientY - rect.top) / rect.height) * 100, 58, 88) } };
    gameRef.current = next;
    setGame(next);
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    event.preventDefault();
    draggingRef.current = true;
    const touch = event.touches[0];
    if (touch) movePlayer(touch.clientX, touch.clientY, event.currentTarget);
  };
  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    event.preventDefault();
    const touch = event.touches[0];
    if (touch) movePlayer(touch.clientX, touch.clientY, event.currentTarget);
  };
  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => { draggingRef.current = true; movePlayer(event.clientX, event.clientY, event.currentTarget); };
  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => { if (draggingRef.current) movePlayer(event.clientX, event.clientY, event.currentTarget); };
  const stopDragging = () => { draggingRef.current = false; };

  return (
    <main className="simple-hockey-page" aria-label="PacinHockey V2 simple air hockey game">
      <header className="simple-hockey-header">
        <button type="button" onClick={() => navigate("/")}><ArrowLeft size={16} /> Hub</button>
        <strong>PACINHOCKEY V2</strong>
        <div><button type="button" onClick={toggleSound} aria-pressed={soundEnabled}>{soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} {soundEnabled ? "Sound On" : "Sound Off"}</button><button type="button" onClick={reset}><RotateCcw size={15} /> Reset</button></div>
      </header>
      <section className="simple-hockey-score" aria-live="polite"><span>OPPONENT <b>{game.score.opponent}</b></span><strong>FIRST TO 7</strong><span>PLAYER <b>{game.score.player}</b></span></section>
      <p className={`simple-hockey-status${game.message === "GOAL!" ? " goal" : ""}`}>{game.message}</p>
      <div className="simple-hockey-rink" role="application" aria-label="Touch hockey rink" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={stopDragging} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={stopDragging} onMouseLeave={stopDragging}>
        <div className="simple-hockey-goal simple-hockey-goal-top" aria-hidden="true" />
        <div className="simple-hockey-goal simple-hockey-goal-bottom" aria-hidden="true" />
        <div className="simple-hockey-paddle simple-hockey-opponent-paddle" style={{ left: `${game.opponent.x}%`, top: `${game.opponent.y}%` }} aria-label="Blue opponent paddle" />
        <div className="simple-hockey-puck" style={{ left: `${game.puck.x}%`, top: `${game.puck.y}%` }} aria-label="Yellow puck" />
        <div className="simple-hockey-paddle simple-hockey-player-paddle" style={{ left: `${game.player.x}%`, top: `${game.player.y}%` }} aria-label="Red player paddle" />
        {!game.running && !game.winner ? <button type="button" className="simple-hockey-serve" onClick={(event) => { event.stopPropagation(); serve(); }}>TAP TO SERVE</button> : null}
      </div>
      <div className="simple-hockey-hint">Drag your finger on the rink to move the red paddle.</div>
      {game.winner ? <section className="simple-hockey-winner" role="dialog" aria-label="Game over"><h1>{game.winner === "player" ? "YOU WIN!" : "YOU LOSE!"}</h1><p>Player {game.score.player} — Opponent {game.score.opponent}</p><button type="button" onClick={reset}>PLAY AGAIN</button></section> : null}
    </main>
  );
}
