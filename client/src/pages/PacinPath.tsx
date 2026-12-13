import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CircleDot, Keyboard, RotateCcw, ShieldAlert, Smartphone, Zap } from "lucide-react";
import { Link } from "wouter";
import { PACINPATH_LOGO } from "@/const";
import DynamicJoystick, { type JoystickVector } from "@/components/DynamicJoystick";
import { countPacinPathNodes, createPacinPathState, isPacinPathComplete, setPacinPathDirection, stepPacinPath, type PacinPathDirection, type PacinPathState } from "@shared/pacinPath";

const TICK_MS = 180;
const DIRECTIONS: Record<string, PacinPathDirection> = {
  up: { vx: 0, vy: -1 }, down: { vx: 0, vy: 1 }, left: { vx: -1, vy: 0 }, right: { vx: 1, vy: 0 },
};

function drawPacinPath(context: CanvasRenderingContext2D, state: PacinPathState, width: number, height: number) {
  const tile = Math.min(width / 19, height / 19);
  const offsetX = (width - tile * 19) / 2;
  const offsetY = (height - tile * 19) / 2;
  context.clearRect(0, 0, width, height);
  const bg = context.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#0b1c3d"); bg.addColorStop(1, "#17335e"); context.fillStyle = bg; context.fillRect(0, 0, width, height);
  context.strokeStyle = "rgba(88, 210, 255, .16)"; context.lineWidth = 1;
  for (let x = 0; x < width; x += tile * 2) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, height); context.stroke(); }
  for (let y = 0; y < height; y += tile * 2) { context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke(); }
  state.map.forEach((row, y) => row.forEach((cell, x) => {
    const px = offsetX + x * tile; const py = offsetY + y * tile;
    if (cell === 0) { context.fillStyle = "#10264a"; context.fillRect(px, py, tile, tile); }
    if (cell === 1) { context.fillStyle = "#2d4268"; context.strokeStyle = "#7596c5"; context.lineWidth = 1.2; context.fillRect(px, py, tile, tile); context.strokeRect(px + .5, py + .5, tile - 1, tile - 1); }
    if (cell === 2) { context.fillStyle = "#f8fafc"; context.shadowColor = "#fff"; context.shadowBlur = 6; context.fillRect(px + tile * .38, py + tile * .38, tile * .24, tile * .24); context.shadowBlur = 0; }
    if (cell === 3) { context.fillStyle = "#46f58c"; context.shadowColor = "#46f58c"; context.shadowBlur = 15; context.beginPath(); context.arc(px + tile / 2, py + tile / 2, tile * .31, 0, Math.PI * 2); context.fill(); context.shadowBlur = 0; }
  }));
  const operator = state.operator; const ox = offsetX + operator.x * tile + tile / 2; const oy = offsetY + operator.y * tile + tile / 2;
  context.fillStyle = "#63ffbb"; context.shadowColor = "#63ffbb"; context.shadowBlur = 22; context.beginPath(); context.arc(ox, oy, tile * .4, 0, Math.PI * 2); context.fill(); context.shadowBlur = 0;
  context.fillStyle = "#052e32"; context.beginPath(); context.arc(ox - tile * .13, oy - tile * .08, tile * .06, 0, Math.PI * 2); context.arc(ox + tile * .13, oy - tile * .08, tile * .06, 0, Math.PI * 2); context.fill();
  state.saboteurs.forEach((saboteur) => { const sx = offsetX + saboteur.x * tile; const sy = offsetY + saboteur.y * tile; context.fillStyle = state.overloadActive ? "#58b9ff" : saboteur.color; context.shadowColor = context.fillStyle; context.shadowBlur = 10; context.fillRect(sx + tile * .1, sy + tile * .1, tile * .8, tile * .8); context.shadowBlur = 0; context.fillStyle = "#fff"; context.fillRect(sx + tile * .22, sy + tile * .23, tile * .14, tile * .14); context.fillRect(sx + tile * .64, sy + tile * .23, tile * .14, tile * .14); });
}

export default function PacinPath() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<PacinPathState>(createPacinPathState());
  const directionRef = useRef<PacinPathDirection>(DIRECTIONS.right);
  const [state, setState] = useState<PacinPathState>(() => stateRef.current);
  const [joystickEnabled, setJoystickEnabled] = useState(false);
  const touchStart = useRef({ x: 0, y: 0 });

  const resetGame = () => { stateRef.current = createPacinPathState(); directionRef.current = DIRECTIONS.right; setState(stateRef.current); };
  const steer = (direction: PacinPathDirection) => { directionRef.current = direction; stateRef.current = setPacinPathDirection(stateRef.current, direction); setState(stateRef.current); };
  const steerFromJoystick = (vector: JoystickVector) => {
    if (Math.hypot(vector.x, vector.y) < 0.2) return;
    if (Math.abs(vector.x) >= Math.abs(vector.y)) steer(vector.x > 0 ? DIRECTIONS.right : DIRECTIONS.left);
    else steer(vector.y > 0 ? DIRECTIONS.down : DIRECTIONS.up);
  };

  useEffect(() => {
    const keyHandler = (event: KeyboardEvent) => { const keyMap: Record<string, string> = { ArrowUp: "up", w: "up", ArrowDown: "down", s: "down", ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right" }; const direction = keyMap[event.key]; if (direction) { event.preventDefault(); steer(DIRECTIONS[direction]); } };
    window.addEventListener("keydown", keyHandler); const timer = window.setInterval(() => { const next = stepPacinPath(stateRef.current); stateRef.current = next; setState(next); }, TICK_MS);
    return () => { window.removeEventListener("keydown", keyHandler); window.clearInterval(timer); };
  }, []);

  useEffect(() => { const canvas = canvasRef.current; if (!canvas) return; const context = canvas.getContext("2d"); if (!context) return; const draw = () => { const rect = getBoundingClientRectSafe(canvas); const dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.max(304, Math.floor(rect.width * dpr)); canvas.height = Math.max(304, Math.floor(rect.height * dpr)); context.setTransform(dpr, 0, 0, dpr, 0, 0); drawPacinPath(context, state, rect.width, rect.height); }; draw(); const observer = new ResizeObserver(draw); observer.observe(canvas); return () => observer.disconnect(); }, [state]);

  const handleTouchStart = (event: React.TouchEvent<HTMLCanvasElement>) => { const touch = event.changedTouches[0]; touchStart.current = { x: touch.clientX, y: touch.clientY }; };
  const handleTouchEnd = (event: React.TouchEvent<HTMLCanvasElement>) => { const touch = event.changedTouches[0]; const dx = touch.clientX - touchStart.current.x; const dy = touch.clientY - touchStart.current.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? DIRECTIONS.right : DIRECTIONS.left) : (dy > 0 ? DIRECTIONS.down : DIRECTIONS.up)); };
  const remaining = countPacinPathNodes(state);
  const terminal = state.gameOver ? "MATRIX FAILURE. KINETIC DEFEAT." : isPacinPathComplete(state) ? "ALL NODES SECURED. PACINPATH COMPLETE." : state.overloadActive ? `SYSTEM OVERRIDE ACTIVE · ${state.overloadTimer} TICKS REMAIN` : "SWIPE TO SHIFT MOMENTUM.";

  return <main className="path-shell"><header className="path-topbar"><Link href="/" className="path-back"><ArrowLeft size={16} /> Hub</Link><div className="path-brand"><img src={PACINPATH_LOGO} alt="PacinPlay" /><div><span>PACIN<span>PATH</span></span><small>NODE 16 / MOMENTUM RUN</small></div></div><button type="button" className="path-reset-mini" onClick={resetGame} aria-label="Reset PacinPath"><RotateCcw size={16} /></button></header><section className="path-intro"><div className="path-eyebrow"><Zap size={14} /> KINETIC MAZE / GTA NODE</div><h1>Code the <strong>perimeter.</strong></h1><p>Collect every Kinetic Node, claim green System Overrides, and keep the Saboteur Matrix outside your operational line.</p></section><section className="path-hud"><div><span>KINETIC CAPITAL</span><strong>${state.capital}</strong></div><div><span>INTEGRITY</span><strong className={state.integrity === 1 ? "danger" : ""}>{state.integrity} / 3</strong></div><div><span>NODES LIVE</span><strong>{remaining}</strong></div></section><section className="path-stage"><div className="path-stage-label"><span>19×19 GRID / 200MS PULSE</span><small>{state.overloadActive ? "OVERRIDE" : "LIVE"}</small></div><canvas ref={canvasRef} className="path-canvas" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} aria-label="PacinPath kinetic maze. Swipe to move." /></section><div className={state.gameOver ? "path-terminal danger" : state.overloadActive ? "path-terminal active" : "path-terminal"}><CircleDot size={15} /> <span>{terminal}</span></div><section className="path-controls"><div className="path-control-header"><span><Smartphone size={15} /> SWIPE CONTROL</span><span><Keyboard size={15} /> ARROW KEYS / WASD</span><button type="button" className={`path-joystick-toggle ${joystickEnabled ? "active" : ""}`} onClick={() => setJoystickEnabled((value) => !value)} aria-pressed={joystickEnabled}>JOYSTICK {joystickEnabled ? "ON" : "OFF"}</button></div>{joystickEnabled && <DynamicJoystick onVectorChange={steerFromJoystick} label="PacinPath dynamic joystick. Touch anywhere in this zone to steer." />}      <div className="path-dpad" role="group" aria-label="Operator directional controls"><button type="button" className="path-dpad-up" onClick={() => steer(DIRECTIONS.up)} aria-label="Move up">↑</button><button type="button" className="path-dpad-left" onClick={() => steer(DIRECTIONS.left)} aria-label="Move left">←</button><span className="path-dpad-core" aria-hidden="true">SHIFT</span><button type="button" className="path-dpad-right" onClick={() => steer(DIRECTIONS.right)} aria-label="Move right">→</button><button type="button" className="path-dpad-down" onClick={() => steer(DIRECTIONS.down)} aria-label="Move down">↓</button></div></section><section className="path-legend"><div><span className="path-dot white" /> KINETIC NODE <b>+$10</b></div><div><span className="path-dot green" /> SYSTEM OVERRIDE <b>+$50</b></div><div><span className="path-dot orange" /> SABOTEURS <b>-$1 INTEGRITY</b></div></section><div className="path-actions"><button type="button" onClick={resetGame}><ShieldAlert size={16} /> Reset run</button><p>{state.log}</p></div><footer>pacinpath // brought to you by the creative minds at PacinPlay</footer></main>;
}
