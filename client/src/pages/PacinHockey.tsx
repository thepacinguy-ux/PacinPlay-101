import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useEffect, useRef, useState, type TouchEvent, type MouseEvent, type CSSProperties } from "react";
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { useSound } from "@/contexts/SoundContext";

type Puck = { x: number; y: number; dx: number; dy: number; speed: number };
type PowerKind = "lightning" | "big" | "magnet" | "slow" | "ghost" | "bomb";
type PowerUp = { kind: PowerKind; x: number; y: number; expiresAt: number };
type ChaosKind = "double" | "wind" | "tiny" | "golden";
type HockeyState = {
  player: { x: number; y: number };
  opponent: { x: number; y: number };
  puck: Puck;
  running: boolean;
  score: { player: number; opponent: number };
  message: string;
  winner: "player" | "opponent" | null;
  elapsed: number;
  nextPowerAt: number;
  nextSpeedBurstAt: number;
  nextChaosAt: number;
  powerUp: PowerUp | null;
  activePower: PowerKind | null;
  powerUntil: number;
  speedBurstUntil: number;
  chaosUntil: number;
  chaosKind: ChaosKind | null;
  rallyHits: number;
  playerGoalStreak: number;
  saves: number;
  trail: Array<{ x: number; y: number }>;
  celebration: "player" | "opponent" | null;
  celebrationUntil: number;
  floatingEmoji: string;
};

const POWER_LABEL: Record<PowerKind, string> = { lightning: "⚡ LIGHTNING PUCK", big: "🛡️ BIG PADDLE", magnet: "🧲 MAGNET PADDLE", slow: "🐢 SLOW-MO", ghost: "👻 GHOST PUCK", bomb: "💣 BOMB ARMED!" };
const POWER_ICON: Record<PowerKind, string> = { lightning: "⚡", big: "🛡️", magnet: "🧲", slow: "🐢", ghost: "👻", bomb: "💣" };
const CHAOS_LABEL: Record<ChaosKind, string> = { double: "DOUBLE PUCK!", wind: "WINDY RINK!", tiny: "TINY PADDLES!", golden: "GOLDEN PUCK - 2 PTS!" };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const randomPower = (): PowerKind => ["lightning", "big", "magnet", "slow", "ghost", "bomb"][Math.floor(Math.random() * 6)] as PowerKind;
const randomChaos = (): ChaosKind => ["double", "wind", "tiny", "golden"][Math.floor(Math.random() * 4)] as ChaosKind;

const freshState = (): HockeyState => ({
  player: { x: 50, y: 84 }, opponent: { x: 50, y: 16 }, puck: { x: 50, y: 50, dx: 0, dy: 0, speed: 0 }, running: false,
  score: { player: 0, opponent: 0 }, message: "Ready for serve", winner: null, elapsed: 0, nextPowerAt: 12000 + Math.random() * 8000,
  nextSpeedBurstAt: 15000, nextChaosAt: 45000, powerUp: null, activePower: null, powerUntil: 0, speedBurstUntil: 0, chaosUntil: 0,
  chaosKind: null, rallyHits: 0, playerGoalStreak: 0, saves: 0, trail: [], celebration: null, celebrationUntil: 0, floatingEmoji: "",
});

export default function PacinHockey() {
  const [, navigate] = useLocation();
  const { soundEnabled, toggleSound } = useSound();
  const [game, setGame] = useState<HockeyState>(freshState);
  const gameRef = useRef(game);
  const rinkRef = useRef<HTMLDivElement>(null);
  const goalTimerRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const previousPlayerX = useRef(50);

  useEffect(() => { gameRef.current = game; }, [game]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = gameRef.current;
      if (!current.running || current.winner) return;
      const rink = getBoundingClientRectSafe(rinkRef.current);
      if (!rink) return;
      const next: HockeyState = { ...current, puck: { ...current.puck }, player: { ...current.player }, opponent: { ...current.opponent }, score: { ...current.score }, trail: [...current.trail] };
      next.elapsed += 16;
      const powerActive = next.activePower && next.elapsed < next.powerUntil;
      if (next.activePower && !powerActive) next.activePower = null;
      if (!next.powerUp && next.elapsed >= next.nextPowerAt) next.powerUp = { kind: randomPower(), x: 50 + (Math.random() * 22 - 11), y: 40 + Math.random() * 20, expiresAt: next.elapsed + 8000 };
      if (next.powerUp && next.elapsed > next.powerUp.expiresAt) next.powerUp = null;
      if (next.elapsed >= next.nextSpeedBurstAt) { next.speedBurstUntil = next.elapsed + 3000; next.nextSpeedBurstAt += 15000; next.message = "SPEED UP!"; }
      if (next.elapsed >= next.nextChaosAt) { next.chaosUntil = next.elapsed + 6000; next.chaosKind = randomChaos(); next.nextChaosAt += 45000; next.message = `CHAOS: ${CHAOS_LABEL[next.chaosKind]}`; }
      if (next.chaosUntil && next.elapsed >= next.chaosUntil) { next.chaosUntil = 0; next.chaosKind = null; }
      const chaos = next.chaosUntil > next.elapsed;
      const slow = next.activePower === "slow";
      const speedFactor = next.speedBurstUntil > next.elapsed ? 1.3 : next.activePower === "lightning" ? 2 : 1;
      const puckFactor = slow ? .5 : speedFactor;
      next.puck.x += (next.puck.dx * puckFactor / rink.width) * 100;
      next.puck.y += (next.puck.dy * puckFactor / rink.height) * 100;
      if (chaos && next.chaosKind === "wind") next.puck.x += Math.sin(next.elapsed / 240) * .18;
      if (next.puck.x <= 3 || next.puck.x >= 97) { next.puck.x = clamp(next.puck.x, 3, 97); next.puck.dx *= -1; next.puck.speed = Math.min(12, next.puck.speed + .1); }
      const opponentSpeed = slow ? .35 : .8;
      next.opponent.x += clamp(next.puck.x - next.opponent.x, -opponentSpeed, opponentSpeed);
      if (next.powerUp) {
        const collect = (paddle: { x: number; y: number }, opponent = false) => Math.hypot((next.powerUp!.x - paddle.x) * rink.width / 100, (next.powerUp!.y - paddle.y) * rink.height / 100) < 54;
        if (collect(next.player)) { next.activePower = next.powerUp.kind; next.powerUntil = next.elapsed + (next.powerUp.kind === "lightning" ? 5000 : next.powerUp.kind === "slow" || next.powerUp.kind === "magnet" || next.powerUp.kind === "ghost" ? 5000 : 8000); next.message = POWER_LABEL[next.powerUp.kind]; next.powerUp = null; }
        else if (collect(next.opponent, true)) { next.powerUp = null; next.message = "OPPONENT POWER-UP!"; }
      }
      const playerRadius = chaos && next.chaosKind === "tiny" ? 24 : next.activePower === "big" ? 60 : 36;
      const opponentRadius = chaos && next.chaosKind === "tiny" ? 24 : 36;
      const collide = (paddle: { x: number; y: number }, radius: number, isPlayer: boolean) => {
        const dx = (next.puck.x - paddle.x) * rink.width / 100;
        const dy = (next.puck.y - paddle.y) * rink.height / 100;
        const distance = Math.hypot(dx, dy);
        const combinedRadius = radius + 18;
        if (distance >= combinedRadius) return;
        const nx = distance > 0 ? dx / distance : (Math.random() > .5 ? 1 : -1);
        const ny = distance > 0 ? dy / distance : (isPlayer ? -1 : 1);
        const edge = clamp((next.puck.x - paddle.x) / 7, -1, 1);
        const motion = isPlayer ? clamp((next.player.x - previousPlayerX.current) * 1.5, -10, 10) : 0;
        const angle = edge * .78 + (Math.random() * 20 - 10) * Math.PI / 180;
        const direction = isPlayer ? -1 : 1;
        const hitSpeed = Math.min(12, Math.max(4, next.puck.speed + .3 + Math.abs(motion) * .08));
        const pushedDistance = combinedRadius + 2;
        next.puck.x = paddle.x + nx * pushedDistance * 100 / rink.width;
        next.puck.y = paddle.y + ny * pushedDistance * 100 / rink.height;
        next.puck.dx = Math.sin(angle) * hitSpeed + motion * .15;
        next.puck.dy = direction * Math.cos(angle) * hitSpeed;
        next.puck.speed = hitSpeed;
        next.rallyHits += 1;
        if (next.rallyHits >= 15) next.message = "INSANE RALLY!"; else if (next.rallyHits >= 10) next.message = "ON FIRE!"; else if (next.rallyHits >= 5) next.message = "RALLY!";
        if (isPlayer && next.puck.y > 78) { next.saves += 1; next.message = next.saves % 3 === 0 ? "WALL! 🧱" : "GREAT SAVE!"; }
        if (next.activePower === "ghost" && !isPlayer) next.activePower = null;
      };
      collide(next.player, playerRadius, true); collide(next.opponent, opponentRadius, false); previousPlayerX.current = next.player.x;
      next.trail.unshift({ x: next.puck.x, y: next.puck.y }); next.trail = next.trail.slice(0, next.puck.speed > 9 ? 12 : 7);
      const goal = next.puck.y < 5 ? "player" : next.puck.y > 95 ? "opponent" : null;
      if (goal) {
        const golden = chaos && next.chaosKind === "golden";
        if (goal === "player") { next.score.player += golden ? 2 : 1; next.playerGoalStreak += 1; next.floatingEmoji = next.playerGoalStreak >= 3 ? "🎩 🎉 ⭐" : "🎉 ⭐ 🥅"; next.message = next.playerGoalStreak >= 3 ? "HAT TRICK! 🎩" : "GOAL!"; next.celebration = "player"; }
        else { next.score.opponent += 1; next.playerGoalStreak = 0; next.floatingEmoji = "💙 😅"; next.message = "OPPONENT GOAL"; next.celebration = "opponent"; }
        next.running = false; next.celebrationUntil = next.elapsed + (goal === "player" ? 2000 : 1500); next.puck = { x: 50, y: 50, dx: 0, dy: 0, speed: 0 }; next.rallyHits = 0; next.activePower = null;
        if (next.score.player >= 7 || next.score.opponent >= 7) { next.winner = next.score.player >= 7 ? "player" : "opponent"; next.message = next.winner === "player" ? "YOU WIN! 🏆" : "SO CLOSE... 😢"; next.celebrationUntil = next.elapsed + 3000; }
      }
      gameRef.current = next; setGame(next);
      if (!next.running && !next.winner && next.celebration && goalTimerRef.current === null) {
        goalTimerRef.current = window.setTimeout(() => { goalTimerRef.current = null; const ready = { ...gameRef.current, puck: { x: 50, y: 50, dx: 0, dy: 0, speed: 0 }, message: "Ready for serve", celebration: null, floatingEmoji: "", trail: [] }; gameRef.current = ready; setGame(ready); }, next.celebration === "player" ? 2000 : 1500);
      }
    }, 16);
    return () => { window.clearInterval(timer); if (goalTimerRef.current !== null) window.clearTimeout(goalTimerRef.current); };
  }, []);

  const serve = () => { if (gameRef.current.winner) return; const angle = Math.random() * .35 - .175; const next = { ...gameRef.current, puck: { x: 50, y: 50, dx: Math.sin(angle) * 4, dy: (Math.random() > .5 ? -1 : 1) * Math.cos(angle) * 4, speed: 4 }, running: true, message: "Playing", elapsed: 0, trail: [] }; gameRef.current = next; setGame(next); };
  const reset = () => { if (goalTimerRef.current !== null) window.clearTimeout(goalTimerRef.current); goalTimerRef.current = null; const next = freshState(); gameRef.current = next; setGame(next); };
  const movePlayer = (clientX: number, clientY: number, rink: HTMLDivElement) => { const rect = getBoundingClientRectSafe(rink); const next = { ...gameRef.current, player: { x: clamp(((clientX - rect.left) / rect.width) * 100, 8, 92), y: clamp(((clientY - rect.top) / rect.height) * 100, 58, 88) } }; gameRef.current = next; setGame(next); };
  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => { event.preventDefault(); draggingRef.current = true; const touch = event.touches[0]; if (touch) movePlayer(touch.clientX, touch.clientY, event.currentTarget); };
  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => { event.preventDefault(); const touch = event.touches[0]; if (touch) movePlayer(touch.clientX, touch.clientY, event.currentTarget); };
  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => { draggingRef.current = true; movePlayer(event.clientX, event.clientY, event.currentTarget); };
  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => { if (draggingRef.current) movePlayer(event.clientX, event.clientY, event.currentTarget); };
  const stopDragging = () => { draggingRef.current = false; };
  const paddleSize = game.chaosUntil > game.elapsed && game.chaosKind === "tiny" ? 48 : game.activePower === "big" ? 120 : 72;
  const celebrate = game.celebration || game.winner;
  const confetti = Array.from({ length: 24 }, (_, index) => <i key={index} style={{ "--i": index } as CSSProperties} />);

  return <main className={`simple-hockey-page${game.speedBurstUntil > game.elapsed ? " is-speeding" : ""}${game.chaosUntil > game.elapsed ? " is-chaos" : ""}`} aria-label="PacinHockey V2 simple air hockey game">
    <header className="simple-hockey-header"><button type="button" onClick={() => navigate("/")}><ArrowLeft size={16} /> Hub</button><strong>PACINHOCKEY V2</strong><div><button type="button" onClick={toggleSound} aria-pressed={soundEnabled}>{soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} {soundEnabled ? "Sound On" : "Sound Off"}</button><button type="button" onClick={reset}><RotateCcw size={15} /> Reset</button></div></header>
    <section className="simple-hockey-score" aria-live="polite"><span>OPPONENT <b>{game.score.opponent}</b></span><strong>FIRST TO 7</strong><span>PLAYER <b>{game.score.player}</b></span></section>
    <p className={`simple-hockey-status${game.message.includes("GOAL") || game.message.includes("WIN") ? " goal" : ""}`}>{game.message}</p>
    {game.powerUp && <div className="simple-hockey-powerup-banner">{POWER_ICON[game.powerUp.kind]} POWER-UP READY</div>}
    {game.speedBurstUntil > game.elapsed && <div className="simple-hockey-burst">SPEED UP!</div>}
    {game.chaosUntil > game.elapsed && <div className="simple-hockey-chaos">CHAOS MODE · {CHAOS_LABEL[game.chaosKind || "double"]}</div>}
    <div ref={rinkRef} className={`simple-hockey-rink${game.puck.speed > 9 ? " is-rainbow-trail" : ""}${game.activePower === "ghost" ? " is-ghost" : ""}`} role="application" aria-label="Touch hockey rink" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={stopDragging} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={stopDragging} onMouseLeave={stopDragging}>
      <div className="simple-hockey-goal simple-hockey-goal-top" aria-hidden="true" /><div className="simple-hockey-goal simple-hockey-goal-bottom" aria-hidden="true" />
      {game.trail.map((point, index) => <span key={`${point.x}-${point.y}-${index}`} className="simple-hockey-trail-dot" style={{ left: `${point.x}%`, top: `${point.y}%`, opacity: (game.trail.length - index) / game.trail.length * .45 }} />)}
      {game.powerUp && <div className={`simple-hockey-powerup power-${game.powerUp.kind}`} style={{ left: `${game.powerUp.x}%`, top: `${game.powerUp.y}%` }}>{POWER_ICON[game.powerUp.kind]}</div>}
      <div className="simple-hockey-paddle simple-hockey-opponent-paddle" style={{ left: `${game.opponent.x}%`, top: `${game.opponent.y}%`, width: paddleSize, height: paddleSize }} aria-label="Blue opponent paddle" />
      <div className={`simple-hockey-puck${game.activePower === "lightning" ? " is-lightning" : ""}${game.chaosKind === "golden" && game.chaosUntil > game.elapsed ? " is-golden" : ""}`} style={{ left: `${game.puck.x}%`, top: `${game.puck.y}%` }} aria-label="Yellow puck" />
      <div className="simple-hockey-paddle simple-hockey-player-paddle" style={{ left: `${game.player.x}%`, top: `${game.player.y}%`, width: paddleSize, height: paddleSize }} aria-label="Red player paddle" />
      {!game.running && !game.winner ? <button type="button" className="simple-hockey-serve" onClick={(event) => { event.stopPropagation(); serve(); }}>TAP TO SERVE</button> : null}
    </div>
    <div className="simple-hockey-hint">Drag your finger on the rink to move the red paddle.</div>
    <section className="simple-hockey-howto"><strong>HOW TO PLAY</strong><span>Tap TAP TO SERVE, then drag the red circle to defend your goal. Rally, collect power-ups, and score first to 7.</span></section>
    {game.floatingEmoji && !game.winner && <div className="simple-hockey-floating-emoji">{game.floatingEmoji}</div>}
    {celebrate && <section className={`simple-hockey-celebration ${game.winner === "opponent" ? "is-loss" : ""}`} role="dialog" aria-label="Game celebration"><div className="simple-hockey-confetti">{confetti}</div><div className="simple-hockey-celebration-card"><div className="simple-hockey-celebration-emoji">{game.winner === "player" ? "🏆" : game.winner === "opponent" ? "🌧️" : game.celebration === "player" ? "🎉🎊🥅" : "💙😅"}</div><h1>{game.winner === "player" ? "YOU WIN! 🏆" : game.winner === "opponent" ? "SO CLOSE... 😢" : game.celebration === "player" ? "GOAL!" : "OPPONENT GOAL"}</h1><p>{game.winner ? `YOU ${game.winner === "player" ? "SCORED" : "LOST"} ${game.score.player}-${game.score.opponent}` : game.celebration === "player" ? "YOU SCORED!" : "Keep your eye on the puck."}</p>{game.winner && <div className="simple-hockey-winner-actions"><button type="button" onClick={reset}>{game.winner === "player" ? "PLAY AGAIN" : "REMATCH"}</button><button type="button" onClick={() => navigate("/")}>HUB</button></div>}</div></section>}
  </main>;
}
