import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Flag, RotateCcw } from "lucide-react";
import { PACINPUTT_LOGO } from "@/const";

type Course = { id: string; name: string; flag: string; caddy: string; grass: string; accent: string; rygan: string; line: string };
const COURSES: Course[] = [
  { id: "negril", name: "Negril RyGan Bay", flag: "🇯🇲", caddy: "Rasta headband + vest + bag", grass: "#0a5c36", accent: "#f5d547", rygan: "RyGan beach Irie!", line: "Mmm... beach putt mon!" },
  { id: "banff", name: "Banff Maple Putt", flag: "🇨🇦", caddy: "Toque + maple vest + ice patch", grass: "#e8f6ff", accent: "#ff2d2d", rygan: "RyGan toque — Let's go eh!", line: "Brrr... ice break!" },
  { id: "pebble", name: "Pebble Shores", flag: "🇺🇸", caddy: "Polo + visor", grass: "#064e3b", accent: "#10b981", rygan: "RyGan pro", line: "Nice stroke!" },
  { id: "standrews", name: "St Andrews Old", flag: "🏴", caddy: "Flat cap", grass: "#4a7c2e", accent: "#d4a843", rygan: "RyGan links", line: "Och, read the wind!" },
  { id: "azalea", name: "Azalea National", flag: "🌸", caddy: "Green jacket", grass: "#1a5c1a", accent: "#ff69b4", rygan: "RyGan masters", line: "Putt for glory!" },
];

export default function PacinPutt() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef(0);
  const [score, setScore] = useState(0);
  const [strokes, setStrokes] = useState(0);
  const [holesPlayed, setHolesPlayed] = useState(1);
  const [totalHoles, setTotalHoles] = useState<3 | 9 | 18>(3);
  const [courseIdx, setCourseIdx] = useState(0);
  const [status, setStatus] = useState("Swipe up to drive");
  const [scorecard, setScorecard] = useState<number[]>([]);
  const [showCard, setShowCard] = useState(false);
  const course = COURSES[courseIdx];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0; let height = 0; let dpr = 1; let animationId = 0; let wind = 0;
    const timers: number[] = [];
    const ball = { x: 0, y: 0, vx: 0, vy: 0, r: 8, moving: false };
    const hole = { x: 0, y: 0, r: 14 };
    let touchStart: { x: number; y: number } | null = null;
    const resize = () => { const rect = canvas.getBoundingClientRect(); dpr = window.devicePixelRatio || 1; width = rect.width; height = rect.height; canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ball.x = width / 2; ball.y = height - 90; hole.x = width / 2; hole.y = 160; };
    const resetHole = (next = false) => { ball.x = width / 2; ball.y = height - 90; ball.vx = 0; ball.vy = 0; ball.moving = false; hole.x = width / 2 + (Math.random() - 0.5) * 120; hole.y = 130 + Math.random() * 70; wind = (Math.random() - 0.5) * 1.2; if (next) setHolesPlayed((value) => { const nextHole = value + 1; if (nextHole > totalHoles) { setShowCard(true); return value; } return nextHole; }); setStatus(`${course.rygan} — ${course.line}`); };
    const pointerDown = (event: PointerEvent) => { if (!ball.moving) { const rect = canvas.getBoundingClientRect(); touchStart = { x: event.clientX - rect.left, y: event.clientY - rect.top }; } };
    const pointerUp = (event: PointerEvent) => { if (!touchStart || ball.moving) return; const rect = canvas.getBoundingClientRect(); const dx = event.clientX - rect.left - touchStart.x; const dy = event.clientY - rect.top - touchStart.y; if (dy < -12) { const power = Math.min(Math.hypot(dx, dy) * 0.19, 28); const angle = Math.atan2(dy, dx); ball.vx = Math.cos(angle) * power * 0.85 + wind * 0.6; ball.vy = Math.sin(angle) * power; ball.moving = true; strokesRef.current += 1; setStrokes(strokesRef.current); setStatus("Ball in flight..."); } touchStart = null; };
    const draw = () => { ctx.fillStyle = course.grass; ctx.fillRect(0, 0, width, height); ctx.strokeStyle = `${course.accent}66`; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(28, height); ctx.moveTo(width - 28, 0); ctx.lineTo(width - 28, height); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.62)"; ctx.font = "11px monospace"; ctx.fillText(`WIND ${wind > 0 ? "→" : "←"} ${Math.abs(wind).toFixed(1)}`, width / 2 - 40, 28);
      if (ball.moving) { ball.x += ball.vx; ball.y += ball.vy; ball.vx *= 0.984; ball.vy *= 0.984; ball.vx += wind * 0.01; if (ball.x <= 40 || ball.x >= width - 40) ball.vx *= -0.65; if (Math.hypot(ball.vx, ball.vy) < 0.18) { ball.vx = 0; ball.vy = 0; ball.moving = false; const distance = Math.hypot(ball.x - hole.x, ball.y - hole.y); if (distance < hole.r) { const earned = Math.max(100 - strokesRef.current * 5, 20); setScore((value) => value + earned); setScorecard((value) => [...value, strokesRef.current]); strokesRef.current = 0; setStrokes(0); setStatus(`IN THE CUP! +${earned} ${course.rygan}`); timers.push(window.setTimeout(() => resetHole(true), 1000)); } else setStatus("Ball at rest — swipe to putt"); } if (ball.y < 30 || ball.y > height + 20) { setStatus("Out of bounds"); timers.push(window.setTimeout(() => resetHole(), 600)); } }
      ctx.fillStyle = course.id === "banff" ? "#c8e8ff" : "#2ee59d"; ctx.beginPath(); ctx.arc(hole.x, hole.y, 52, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#021a12"; ctx.beginPath(); ctx.arc(hole.x, hole.y, hole.r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(hole.x - 2, hole.y - 52, 4, 52); ctx.fillStyle = course.accent; ctx.beginPath(); ctx.moveTo(hole.x + 2, hole.y - 52); ctx.lineTo(hole.x + 26, hole.y - 42); ctx.lineTo(hole.x + 2, hole.y - 32); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(ball.x + 3, ball.y + 4, ball.r * .9, ball.r * .5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f8fafc"; ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = "#fff"; ctx.font = "36px serif"; ctx.fillText("🦁", width - 92, height - 48); ctx.font = "bold 9px sans-serif"; ctx.fillStyle = course.accent; ctx.fillText("RYGAN CADDY", width - 112, height - 20); animationId = requestAnimationFrame(draw); };
    resize(); resetHole(); draw(); window.addEventListener("resize", resize); canvas.addEventListener("pointerdown", pointerDown); canvas.addEventListener("pointerup", pointerUp); canvas.addEventListener("pointercancel", () => { touchStart = null; });
    return () => { cancelAnimationFrame(animationId); window.removeEventListener("resize", resize); canvas.removeEventListener("pointerdown", pointerDown); canvas.removeEventListener("pointerup", pointerUp); timers.forEach((timer) => window.clearTimeout(timer)); };
  }, [courseIdx, course, totalHoles]);

  const newRound = () => { setScorecard([]); setScore(0); strokesRef.current = 0; setStrokes(0); setHolesPlayed(1); setShowCard(false); setStatus("Swipe up to drive"); };
  return <main className="pacin-putt-shell"><header className="pacin-putt-header"><Link href="/" className="pacin-putt-back"><ArrowLeft size={16} /> Hub</Link><div className="pacin-putt-brand"><img src={PACINPUTT_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><b>PacinPutt</b><small>{course.flag} {course.name} · RyGan Caddy</small></div></div><Flag size={20} color={course.accent} /></header><section className="pacin-putt-controls"><div className="pacin-putt-holes">{[3, 9, 18].map((holes) => <button key={holes} type="button" className={totalHoles === holes ? "active" : ""} onClick={() => { setTotalHoles(holes as 3 | 9 | 18); newRound(); }}>{holes} HOLES</button>)}</div><div className="pacin-putt-courses">{COURSES.map((item, index) => <button key={item.id} type="button" className={index === courseIdx ? "active" : ""} onClick={() => { setCourseIdx(index); newRound(); }}>{item.flag} {item.name}</button>)}</div></section><section className="pacin-putt-stage"><canvas ref={canvasRef} aria-label="PacinPutt swipe golf course" /><div className="pacin-putt-status">{status}</div><div className="pacin-putt-hud">HOLE {holesPlayed}/{totalHoles} · STROKES {strokes} · SCORE {score} 🐾</div><button type="button" className="pacin-putt-scorecard-button" onClick={() => setShowCard(true)}>🐾 SCORECARD</button></section>{showCard && <div className="pacin-putt-modal"><div className="pacin-putt-scorecard"><h2>🐾 PacinPutt Scorecard</h2><p>{course.flag} {course.name} · {course.caddy}</p><div className="pacin-putt-score-grid">{scorecard.map((value, index) => <div key={`${index}-${value}`}><small>H{index + 1}</small><b>{value} 🐾</b></div>)}{scorecard.length === 0 && <span>No holes yet — swipe to start.</span>}</div><div className="pacin-putt-total"><span>Total: {scorecard.reduce((sum, value) => sum + value, 0)} strokes</span><span>Score: {score}</span></div><div className="pacin-putt-modal-actions"><button type="button" onClick={newRound}><RotateCcw size={15} /> Play Again</button><button type="button" onClick={() => setShowCard(false)}>Continue</button></div><small>RyGan Caddy: {course.rygan} — {course.line}</small></div></div>}</main>;
}
