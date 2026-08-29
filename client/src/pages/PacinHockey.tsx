import { useEffect, useRef, useState } from "react";
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useSound } from "@/contexts/SoundContext";
import { sounds } from "@/lib/sounds";
import { constrainPlayer, createHockeyState, resetHockeyPuck, stepHockey, type HockeyState } from "@/game/pacinHockey";

function drawHockey(ctx: CanvasRenderingContext2D, state: HockeyState) {
  const { width, height } = state;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#dbeafe"; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(30, 64, 175, .45)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(width / 2, height / 2, 50, 0, Math.PI * 2); ctx.stroke();
  const goalX = width / 2 - state.goalWidth / 2;
  ctx.fillStyle = "#f87171"; ctx.fillRect(goalX, 0, state.goalWidth, 10);
  ctx.fillStyle = "#38bdf8"; ctx.fillRect(goalX, height - 10, state.goalWidth, 10);
  const circle = (x: number, y: number, radius: number, color: string) => { ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 3; ctx.stroke(); };
  circle(state.ai.x, state.ai.y, state.ai.radius, "#f87171");
  circle(state.player.x, state.player.y, state.player.radius, "#38bdf8");
  circle(state.puck.x, state.puck.y, state.puck.radius, "#fbbf24");
}

export default function PacinHockey() {
  const [, navigate] = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<HockeyState>(createHockeyState());
  const frameRef = useRef<number | null>(null);
  const inputBoundRef = useRef(false);
  const { soundEnabled, toggleSound } = useSound();
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState({ ai: 0, player: 0 });
  const [winner, setWinner] = useState<"player" | "ai" | null>(null);
  const [lastEvent, setLastEvent] = useState("Ready for serve");

  const syncScore = () => setScore({ ...stateRef.current.score });
  const startMatch = () => {
    const state = stateRef.current; state.running = true; state.winner = null; state.score = { ai: 0, player: 0 }; resetHockeyPuck(state, 1);
    setScore({ ai: 0, player: 0 }); setWinner(null); setStarted(true); setLastEvent("Match live · defend your goal");
    if (soundEnabled) sounds.playMove();
  };
  const resetMatch = () => { stateRef.current = createHockeyState(); setStarted(false); setWinner(null); setScore({ ai: 0, player: 0 }); setLastEvent("Ready for serve"); };

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const state = stateRef.current;
    const mapPointer = (clientX: number, clientY: number) => { const rect = canvas.getBoundingClientRect(); constrainPlayer(state, (clientX - rect.left) * (state.width / rect.width), (clientY - rect.top) * (state.height / rect.height)); };
    const move = (event: PointerEvent) => { if (state.running) mapPointer(event.clientX, event.clientY); };
    canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerdown", move);
    inputBoundRef.current = true;
    const loop = () => {
      const result = stepHockey(state);
      if (result.goal) { syncScore(); setLastEvent(result.goal === "player" ? "Goal secured · AI puck reset" : "AI goal · reset and counter-strike"); if (soundEnabled) sounds.playCapture(); }
      if (result.hit && soundEnabled) sounds.playPieceSelect();
      if (state.winner) { setWinner(state.winner); setLastEvent(state.winner === "player" ? "GRID SECURED · YOU WIN" : "AI WINS · RESET AND RETRY"); }
      drawHockey(ctx, state);
      frameRef.current = requestAnimationFrame(loop);
    };
    drawHockey(ctx, state); frameRef.current = requestAnimationFrame(loop);
    return () => { if (frameRef.current !== null) cancelAnimationFrame(frameRef.current); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerdown", move); inputBoundRef.current = false; };
  }, [soundEnabled]);

  return (
    <main className="hockey-page" aria-label="PacinHockey air hockey game">
      <header className="hockey-nav"><Button variant="outline" size="sm" onClick={() => navigate("/")}><ArrowLeft size={16} /> Hub</Button><strong>PACINHOCKEY</strong><div className="hockey-nav-actions"><Button variant="outline" size="sm" onClick={toggleSound} aria-pressed={soundEnabled}>{soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} {soundEnabled ? "Sound On" : "Sound Off"}</Button><Button variant="outline" size="sm" onClick={resetMatch}><RotateCcw size={15} /> Reset</Button></div></header>
      <section className="hockey-scoreboard" aria-live="polite"><div className="hockey-score hockey-score-ai">AI <b>{score.ai}</b></div><div className="hockey-score-divider">FIRST TO 7</div><div className="hockey-score hockey-score-player">YOU <b>{score.player}</b></div></section>
      <p className="hockey-status">{lastEvent}</p>
      <section className="hockey-game-container"><canvas ref={canvasRef} width={400} height={800} aria-label="Air hockey table. Drag or touch the blue paddle in the lower half." /></section>
      {!started ? <div className="hockey-modal-overlay"><div className="hockey-modal-box"><div className="hockey-kicker">CANVAS PHYSICS · 60 FPS</div><h1>PacinHockey</h1><p>Drag the blue paddle in the lower half. First to 7 goals wins.</p><Button className="hockey-start-button" onClick={startMatch}>START MATCH</Button></div></div> : null}
      {winner ? <div className="hockey-modal-overlay"><div className="hockey-modal-box"><div className="hockey-kicker">MATCH COMPLETE</div><h1>{winner === "player" ? "YOU WIN" : "AI WINS"}</h1><p>{winner === "player" ? "Excellent kinetic control. The grid is secured." : "Reset, re-center, and run the next counter-strike."}</p><Button className="hockey-start-button" onClick={startMatch}>PLAY AGAIN</Button></div></div> : null}
    </main>
  );
}
