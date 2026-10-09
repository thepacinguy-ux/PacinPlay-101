import { useCallback, useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft, Crown, Gamepad2, Lock, Save, ShieldCheck } from "lucide-react";
import { useLocation } from "wouter";
import { PACINPORTAL_LOGO, PACINPRINCE_LOGO } from "@/const";

type ViewState = "locked" | "dashboard" | "invaders" | "prince" | "paccar";
type TouchState = { left: boolean; right: boolean; shoot: boolean; jump: boolean; accel: boolean; brake: boolean; turbo: boolean };
type PortalAudio = { beep: (frequency: number, duration?: number, type?: OscillatorType, volume?: number) => void; toggle: (enabled: boolean) => void; setVolume: (value: number) => void; setTempo: (value: number) => void };

type PortalMusicMode = "off" | "chip" | "ambient" | "drift" | "entertainer" | "maple" | "chopin" | "ode" | "lullaby";

const PORTAL_NOTES: Record<string, number> = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, Eb4: 311.13, Bb4: 466.16 };
const PORTAL_SCORES: Record<Exclude<PortalMusicMode, "off" | "chip" | "ambient" | "drift">, { notes: string[]; tempo: number }> = {
  entertainer: { notes: ["C4", "D4", "E4", "C5", "G4", "E4", "C4", "D4", "E4", "C5", "G4", "E4", "F4", "E4", "D4", "C4"], tempo: 180 },
  maple: { notes: ["A4", "C5", "E5", "A5", "G5", "E5", "C5", "A4", "C5", "E5", "A5", "G5", "E5", "C5", "D5", "F5", "A5", "G5", "F5"], tempo: 200 },
  chopin: { notes: ["B4", "C5", "B4", "A4", "G4", "E4", "G4", "A4", "B4", "C5", "D5", "C5", "B4", "A4", "B4", "G4", "E4"], tempo: 90 },
  ode: { notes: ["E4", "E4", "F4", "G4", "G4", "F4", "E4", "D4", "C4", "C4", "D4", "E4", "E4", "D4", "D4", "E4"], tempo: 160 },
  lullaby: { notes: ["G4", "E5", "D5", "C5", "D5", "E5", "G4", "E5", "D5", "C5", "D5", "E5", "G5", "E5", "D5", "C5", "B4", "C5", "D5", "E5"], tempo: 110 },
};

type PortalGameId = "invaders" | "prince" | "paccar";
type PortalHighScores = Record<PortalGameId, number>;
const EMPTY_PORTAL_SCORES: PortalHighScores = { invaders: 0, prince: 0, paccar: 0 };
function recordPortalScore(game: PortalGameId, score: number) {
  try {
    const stored = JSON.parse(localStorage.getItem("pacinportal_high_scores") ?? "{}") as Partial<PortalHighScores>;
    const next = { ...EMPTY_PORTAL_SCORES, ...stored, [game]: Math.max(Number(stored[game] ?? 0), Math.floor(score)) };
    localStorage.setItem("pacinportal_high_scores", JSON.stringify(next));
  } catch { /* Local storage is optional. */ }
}
function readPortalScores(): PortalHighScores {
  try { return { ...EMPTY_PORTAL_SCORES, ...(JSON.parse(localStorage.getItem("pacinportal_high_scores") ?? "{}") as Partial<PortalHighScores>) }; } catch { return EMPTY_PORTAL_SCORES; }
}

function useChipAudio() {
  const contextRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(false);
  const loopRef = useRef<number | null>(null);
  const volumeRef = useRef(0.7);
  const tempoRef = useRef(100);
  const modeRef = useRef<PortalMusicMode>("off");
  const ensureContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    const AudioContextCtor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    if (!contextRef.current || contextRef.current.state === "closed") contextRef.current = new AudioContextCtor();
    void contextRef.current.resume();
    return contextRef.current;
  }, []);
  const beep = useCallback((frequency: number, duration = 0.08, type: OscillatorType = "square", volume = 0.12) => {
    if (!enabledRef.current) return;
    const context = ensureContext(); if (!context) return;
    const oscillator = context.createOscillator(); const gain = context.createGain(); const now = context.currentTime;
    oscillator.type = type; oscillator.frequency.value = frequency; gain.gain.setValueAtTime(volume * volumeRef.current, now); gain.gain.exponentialRampToValueAtTime(0.001, now + duration); oscillator.connect(gain).connect(context.destination); oscillator.start(now); oscillator.stop(now + duration);
  }, [ensureContext]);
  const toggle = useCallback((enabled: boolean) => { enabledRef.current = enabled; if (enabled) ensureContext(); }, [ensureContext]);
  const play = useCallback((mode: PortalMusicMode) => {
    modeRef.current = mode;
    if (loopRef.current !== null) window.clearInterval(loopRef.current);
    loopRef.current = null;
    if (mode === "off") { enabledRef.current = false; return; }
    enabledRef.current = true;
    const score = PORTAL_SCORES[mode as keyof typeof PORTAL_SCORES];
    if (score) {
      let index = 0;
      loopRef.current = window.setInterval(() => {
        const context = ensureContext();
        if (!context) return;
        const oscillator = context.createOscillator(); const gain = context.createGain(); const now = context.currentTime;
        oscillator.type = "sine"; oscillator.frequency.value = PORTAL_NOTES[score.notes[index % score.notes.length]] ?? 440;
        gain.gain.setValueAtTime(0.18 * volumeRef.current, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        oscillator.connect(gain).connect(context.destination); oscillator.start(now); oscillator.stop(now + 0.6); index += 1;
      }, 60000 / (score.tempo * (tempoRef.current / 100)));
      return;
    }
    const interval = mode === "chip" ? 250 : mode === "ambient" ? 1200 : 350;
    loopRef.current = window.setInterval(() => {
      const frequency = mode === "chip" ? 400 + Math.random() * 300 : mode === "ambient" ? 110 : 60 + Math.sin(Date.now() / 800) * 20;
      beep(frequency, mode === "ambient" ? 1.2 : mode === "drift" ? 0.8 : 0.15, mode === "ambient" ? "sine" : mode === "drift" ? "triangle" : "square", 0.06);
    }, interval);
  }, [beep, ensureContext]);
  const setVolume = useCallback((value: number) => { volumeRef.current = Math.max(0, Math.min(1, value)); }, []);
  const setTempo = useCallback((value: number) => { tempoRef.current = Math.max(50, Math.min(150, value)); if (modeRef.current !== "off") play(modeRef.current); }, [play]);
  useEffect(() => () => { if (loopRef.current !== null) window.clearInterval(loopRef.current); const context = contextRef.current; if (context && context.state !== "closed") void context.close(); }, []);
  return useMemo(() => ({ beep, toggle, play, setVolume, setTempo }), [beep, play, setTempo, setVolume, toggle]);
}

function VirtualJoystick({ onMove, onEnd }: { onMove: (x: number, y: number) => void; onEnd?: () => void }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const update = (event: PointerEvent<HTMLDivElement>) => { const base = baseRef.current; if (!base) return; const rect = base.getBoundingClientRect(); let dx = event.clientX - (rect.left + rect.width / 2); let dy = event.clientY - (rect.top + rect.height / 2); const max = 40; const distance = Math.hypot(dx, dy); if (distance > max) { dx = (dx / distance) * max; dy = (dy / distance) * max; } setPosition({ x: dx, y: dy }); onMove(dx / max, dy / max); };
  const reset = () => { setPosition({ x: 0, y: 0 }); onMove(0, 0); onEnd?.(); };
  return <div ref={baseRef} className="relative h-[100px] w-[100px] touch-none select-none rounded-full border-2 border-orange-400/30 bg-black/40" onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); update(event); }} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) update(event); }} onPointerUp={reset} onPointerCancel={reset}><div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10" /><div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-orange-400 text-[10px] font-black text-black shadow-[0_0_15px_rgba(245,158,11,.6)]" style={{ transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))` }}>◉</div></div>;
}

function useHeldControls() {
  const controls = useRef<TouchState>({ left: false, right: false, shoot: false, jump: false, accel: false, brake: false, turbo: false });
  const hold = (key: keyof TouchState) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => { event.preventDefault(); controls.current[key] = true; event.currentTarget.setPointerCapture(event.pointerId); },
    onPointerUp: () => { controls.current[key] = false; },
    onPointerCancel: () => { controls.current[key] = false; },
    onPointerLeave: () => { controls.current[key] = false; },
  });
  const tap = (key: keyof TouchState) => () => { controls.current[key] = true; window.setTimeout(() => { controls.current[key] = false; }, 180); };
  return { controls, hold, tap };
}

function PortalButton({ children, onClick, className = "", ...props }: { children: ReactNode; onClick?: () => void; className?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" onClick={onClick} {...props} className={`rounded-xl px-4 py-3 font-black uppercase transition active:scale-95 ${className}`}>{children}</button>;
}

function PacinVaders({ audio }: { audio: PortalAudio }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { controls, hold, tap } = useHeldControls();
  useEffect(() => {
    const canvas = canvasRef.current; const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return;
    let frame = 0; let score = 0; let lastShot = 0; let direction = 1; let speed = 0.6; let previous = performance.now();
    const keys: Record<string, boolean> = {};
    const player = { x: 140, y: 350, w: 20, h: 12, speed: 4 };
    const bullets: { x: number; y: number; w: number; h: number }[] = [];
    const aliens = Array.from({ length: 32 }, (_, index) => ({ x: 30 + (index % 8) * 30, y: 30 + Math.floor(index / 8) * 25, w: 16, h: 16, active: true }));
    const down = (event: KeyboardEvent) => { keys[event.code] = true; if (["Space", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault(); };
    const up = (event: KeyboardEvent) => { keys[event.code] = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); let visible = document.visibilityState !== "hidden"; const visibility = () => { visible = document.visibilityState !== "hidden"; if (visible && frame === 0) frame = requestAnimationFrame(loop); }; document.addEventListener("visibilitychange", visibility);
    const loop = (time: number) => {
      if (!visible) { frame = 0; return; }
      const delta = Math.min(32, time - previous); previous = time;
      ctx.fillStyle = "#0F172A"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (keys.ArrowLeft || controls.current.left) player.x = Math.max(0, player.x - player.speed * delta / 16);
      if (keys.ArrowRight || controls.current.right) player.x = Math.min(canvas.width - player.w, player.x + player.speed * delta / 16);
      if ((keys.Space || controls.current.shoot) && time - lastShot > 350) { bullets.push({ x: player.x + player.w / 2 - 2, y: player.y, w: 4, h: 10 }); lastShot = time; audio.beep(800, 0.06); }
      ctx.fillStyle = "#F59E0B"; ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.fillStyle = "#FFFFFF";
      for (let i = bullets.length - 1; i >= 0; i -= 1) { const bullet = bullets[i]; bullet.y -= 6 * delta / 16; ctx.fillRect(bullet.x, bullet.y, bullet.w, bullet.h); if (bullet.y < 0) bullets.splice(i, 1); else for (const alien of aliens) if (alien.active && bullet.x < alien.x + alien.w && bullet.x + bullet.w > alien.x && bullet.y < alien.y + alien.h && bullet.y + bullet.h > alien.y) { alien.active = false; bullets.splice(i, 1); score += 10; speed += 0.02; audio.beep(1200, 0.08); break; } }
      let edge = false; for (const alien of aliens) { if (!alien.active) continue; alien.x += speed * direction * delta / 16; if (alien.x <= 0 || alien.x + alien.w >= canvas.width) edge = true; ctx.fillStyle = "#FFFFFF"; ctx.fillRect(alien.x, alien.y, alien.w, alien.h); ctx.fillStyle = "#0F172A"; ctx.fillRect(alien.x + 4, alien.y + 4, 3, 3); ctx.fillRect(alien.x + 9, alien.y + 4, 3, 3); }
      if (edge) { direction *= -1; aliens.forEach((alien) => { if (alien.active) alien.y += 12; }); }
      ctx.fillStyle = "#F59E0B"; ctx.font = "bold 12px monospace"; ctx.fillText(`SCORE ${score}`, 10, 18);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => { if (frame) cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", visibility); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); localStorage.setItem("pacinportal_last_score", JSON.stringify({ game: "invaders", score, ts: Date.now() })); recordPortalScore("invaders", score); };
  }, [audio, controls]);
  return <div className="flex flex-1 flex-col gap-2"><canvas ref={canvasRef} width={310} height={400} className="w-full rounded-xl border border-orange-400/20 bg-slate-950" /><div className="flex items-center justify-between gap-2 rounded-xl bg-black/30 p-2"><VirtualJoystick onMove={(x) => { controls.current.left = x < -0.2; controls.current.right = x > 0.2; }} onEnd={() => { controls.current.left = false; controls.current.right = false; }} /><div className="grid flex-1 grid-cols-2 gap-2"><PortalButton {...hold("shoot")} onClick={tap("shoot")} className="bg-orange-400 text-slate-950">SHOOT</PortalButton><PortalButton {...hold("right")} onClick={tap("right")} className="bg-white/10">▶</PortalButton></div></div></div>;
}

type PrincePlatform = { x: number; y: number; w: number; h: number; type?: "normal" | "moving" | "break" | "ice" | "lava" };
type PrinceCoin = { x: number; y: number; collected: boolean };
type PrinceSpike = { x: number; y: number; w: number };
type PrinceLevel = { name: string; theme: "castle" | "jungle" | "desert" | "lava" | "ice"; platforms: PrincePlatform[]; coins: PrinceCoin[]; spikes: PrinceSpike[]; flag: { x: number; y: number } };

const PRINCE_THEMES: PrinceLevel["theme"][] = ["castle", "castle", "castle", "castle", "castle", "jungle", "jungle", "jungle", "jungle", "jungle", "desert", "desert", "lava", "lava", "lava", "ice", "ice", "ice", "castle", "lava", "jungle", "desert", "lava", "ice", "castle"];
const PRINCE_NAMES = ["Castle Gate 1", "Castle Wall Walk", "Tower Stairs", "Broken Battlements", "Moving Drawbridge", "Jungle Vines 1", "Canopy Hop", "Snake Pit", "Waterfall Ledge", "Jungle Temple Top", "Desert Dunes", "Sunken Ruins", "Lava Bridge", "Ember Staircase", "Volcanic Crown", "Frozen Ledge", "Ice Cavern", "Glacier Run", "Royal Summit", "Final Crown", "Wind Temple Platinum", "Dune Key Run Platinum", "Volcanic Crown Platinum", "Glacier Key Run Platinum", "Prince 25 Platinum Crown"];

function buildPrinceLevel(index: number): PrinceLevel {
  const theme = PRINCE_THEMES[index];
  const phase = index % 4;
  const patterns = [
    [{ x: 0, y: 350, w: 310, h: 50 }, { x: 92, y: 275, w: 92, h: 10 }, { x: 205, y: 200, w: 88, h: 10 }, { x: 92, y: 125, w: 94, h: 10 }],
    [{ x: 0, y: 350, w: 310, h: 50 }, { x: 24, y: 282, w: 88, h: 10 }, { x: 128, y: 218, w: 82, h: 10 }, { x: 218, y: 150, w: 78, h: 10 }],
    [{ x: 0, y: 350, w: 310, h: 50 }, { x: 122, y: 282, w: 72, h: 10 }, { x: 30, y: 214, w: 86, h: 10 }, { x: 126, y: 146, w: 82, h: 10 }],
    [{ x: 0, y: 350, w: 310, h: 50 }, { x: 32, y: 286, w: 75, h: 10 }, { x: 142, y: 238, w: 70, h: 10 }, { x: 232, y: 174, w: 64, h: 10 }, { x: 126, y: 112, w: 76, h: 10 }],
  ] as PrincePlatform[][];
  const base = patterns[phase].map((platform, platformIndex) => ({ ...platform, type: platformIndex > 0 && index % 5 === 3 ? "break" as const : platformIndex === 2 && index % 5 === 0 ? "moving" as const : platformIndex === 1 && index % 6 === 0 ? "ice" as const : "normal" as const }));
  if (index % 3 === 1) base.splice(2, 0, { x: 206, y: 300, w: 48, h: 10, type: "normal" });
  const top = base[base.length - 1];
  const coins = base.slice(1).map((platform, coinIndex) => ({ x: platform.x + platform.w / 2, y: platform.y - 18, collected: false })).slice(0, index % 3 === 0 ? 3 : 2);
  const spikes = index % 4 === 1 ? [{ x: 112, y: 340, w: 38 }] : index % 4 === 2 ? [{ x: 198, y: 340, w: 42 }] : [];
  return { name: PRINCE_NAMES[index], theme, platforms: base, coins, spikes, flag: { x: Math.min(278, top.x + top.w - 22), y: Math.max(28, top.y - 48) } };
}

export const PRINCE_LEVELS: PrinceLevel[] = Array.from({ length: 25 }, (_, index) => buildPrinceLevel(index));

function PacinPrince({ audio }: { audio: PortalAudio }) {
  const canvasRef = useRef<HTMLCanvasElement>(null); const { controls, hold, tap } = useHeldControls();
  const [level, setLevel] = useState(1); const [status, setStatus] = useState<"play" | "won" | "failed" | "complete">("play");
  useEffect(() => {
    const canvas = canvasRef.current; const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return;
    const definition = PRINCE_LEVELS[level - 1]; let frame = 0; let state: "play" | "won" | "failed" = "play"; let remaining = 4200; let previous = performance.now();
    const keys: Record<string, boolean> = {}; const player = { x: 10, y: 315, vx: 0, vy: 0, w: 18, h: 24, ground: false }; const collected = new Set<number>(); const broken = new Set<number>(); const gravity = 0.55;
    const down = (event: KeyboardEvent) => { keys[event.code] = true; if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) event.preventDefault(); }; const up = (event: KeyboardEvent) => { keys[event.code] = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    const themeColors: Record<PrinceLevel["theme"], [string, string, string]> = { castle: ["#0F172A", "#334155", "#F59E0B"], jungle: ["#052e16", "#166534", "#4ade80"], desert: ["#451a03", "#a16207", "#facc15"], lava: ["#3f0a0a", "#991b1b", "#fb923c"], ice: ["#082f49", "#0369a1", "#7dd3fc"] };
    const [sky, platformColor, accent] = themeColors[definition.theme];
    const loop = (now: number) => {
      const delta = Math.min(32, now - previous); previous = now; const step = delta / 16.67; ctx.fillStyle = sky; ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (state === "play") {
        const left = keys.ArrowLeft || controls.current.left; const right = keys.ArrowRight || controls.current.right; const jump = keys.ArrowUp || keys.Space || controls.current.jump;
        player.vy += gravity * step; if (left) player.vx = -3.2; else if (right) player.vx = 3.2; else player.vx *= Math.pow(0.82, step); if (jump && player.ground) { player.vy = -9; player.ground = false; audio.beep(520, 0.06); }
        player.x += player.vx * step; player.y += player.vy * step; player.ground = false;
        definition.platforms.forEach((platform, platformIndex) => { const movingX = platform.type === "moving" ? platform.x + Math.sin(now / 500 + platformIndex) * 12 : platform.x; if (player.x < movingX + platform.w && player.x + player.w > movingX && player.y < platform.y + platform.h && player.y + player.h > platform.y && player.vy > 0 && player.y + player.h - player.vy <= platform.y + 4) { player.y = platform.y - player.h; player.vy = 0; player.ground = true; if (platform.type === "break") broken.add(platformIndex); } });
        player.x = Math.max(0, Math.min(canvas.width - player.w, player.x)); if (player.y > canvas.height + 20) { state = "failed"; setStatus("failed"); } definition.spikes.forEach((spike) => { if (player.x < spike.x + spike.w && player.x + player.w > spike.x && player.y + player.h > spike.y) { state = "failed"; setStatus("failed"); } });
        definition.coins.forEach((coin, coinIndex) => { if (!collected.has(coinIndex) && Math.hypot(player.x + player.w / 2 - coin.x, player.y + player.h / 2 - coin.y) < 20) { collected.add(coinIndex); audio.beep(1040, 0.06); } });
        if (player.x < definition.flag.x + 24 && player.x + player.w > definition.flag.x && player.y < definition.flag.y + 48 && player.y + player.h > definition.flag.y) { state = "won"; audio.beep(880, 0.12); setStatus(level === PRINCE_LEVELS.length ? "complete" : "won"); recordPortalScore("prince", remaining + level * 100); }
        remaining -= delta; if (remaining <= 0) { state = "failed"; setStatus("failed"); }
      }
      definition.platforms.forEach((platform, platformIndex) => { if (broken.has(platformIndex)) return; const x = platform.type === "moving" ? platform.x + Math.sin(now / 500 + platformIndex) * 12 : platform.x; ctx.fillStyle = platform.type === "lava" ? "#ef4444" : platform.type === "ice" ? "#67e8f9" : platformColor; ctx.fillRect(x, platform.y, platform.w, platform.h); });
      ctx.fillStyle = accent; definition.coins.forEach((coin, coinIndex) => { if (!collected.has(coinIndex)) { ctx.beginPath(); ctx.arc(coin.x, coin.y, 6, 0, Math.PI * 2); ctx.fill(); } }); definition.spikes.forEach((spike) => { ctx.fillStyle = "#ef4444"; for (let x = spike.x; x < spike.x + spike.w; x += 10) { ctx.beginPath(); ctx.moveTo(x, spike.y + 10); ctx.lineTo(x + 5, spike.y); ctx.lineTo(x + 10, spike.y + 10); ctx.fill(); } }); ctx.fillStyle = accent; ctx.fillRect(definition.flag.x, definition.flag.y, 4, 48); ctx.fillRect(definition.flag.x + 4, definition.flag.y, 22, 14); ctx.fillStyle = "#fff"; ctx.fillRect(player.x, player.y, player.w, player.h); ctx.fillStyle = accent; ctx.font = "bold 11px monospace"; ctx.fillText(`LEVEL ${level} / ${PRINCE_LEVELS.length}`, 10, 18); ctx.fillText(definition.name.toUpperCase(), 10, 34); ctx.fillText(`TIME ${Math.max(0, Math.floor(remaining / 60))}`, 220, 18);
      if (state !== "play") { ctx.fillStyle = "rgba(2,6,23,.84)"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = state === "won" ? accent : "#ef4444"; ctx.textAlign = "center"; ctx.font = "bold 18px monospace"; ctx.fillText(state === "won" ? `LEVEL ${level} CLEAR` : "FAILED", canvas.width / 2, canvas.height / 2); ctx.textAlign = "start"; }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop); return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [audio, controls, level]);
  return <div className="flex flex-1 flex-col gap-2"><div className="flex items-center gap-2 rounded-xl border border-orange-400/20 bg-black/30 px-3 py-2"><img src={PACINPRINCE_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-10 w-10 rounded-lg object-cover" /><div className="flex flex-1 items-center justify-between text-[10px] font-black uppercase tracking-widest"><span>LEVEL {level} / {PRINCE_LEVELS.length}</span><span className={status === "complete" ? "text-emerald-300" : status === "failed" ? "text-red-300" : "text-orange-300"}>{status === "complete" ? "PROTOCOL COMPLETE" : status === "won" ? "NEXT LEVEL READY" : status === "failed" ? "RETRY REQUIRED" : "LIVE"}</span></div></div><canvas ref={canvasRef} width={310} height={400} className="w-full rounded-xl border border-orange-400/20 bg-slate-950" />{status === "won" && <PortalButton onClick={() => { setLevel((value) => Math.min(PRINCE_LEVELS.length, value + 1)); setStatus("play"); }} className="bg-orange-400 text-slate-950">NEXT LEVEL {level + 1}</PortalButton>}{status === "failed" && <PortalButton onClick={() => setStatus("play")} className="bg-red-400 text-slate-950">RETRY LEVEL {level}</PortalButton>}{status === "complete" && <PortalButton onClick={() => { setLevel(1); setStatus("play"); }} className="bg-emerald-300 text-slate-950">REPLAY LEVEL 1</PortalButton>}<div className="grid grid-cols-3 gap-2"><PortalButton {...hold("left")} onClick={tap("left")} className="bg-white/10">◀</PortalButton><PortalButton {...hold("jump")} onClick={tap("jump")} className="bg-orange-400 text-slate-950">JUMP</PortalButton><PortalButton {...hold("right")} onClick={tap("right")} className="bg-white/10">▶</PortalButton></div></div>;
}

function PacinCar({ audio }: { audio: PortalAudio }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startedAt = useRef(performance.now());
  const { controls, hold, tap } = useHeldControls();
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let position = 0;
    let lateral = 0;
    let speed = 0;
    let previous = performance.now();
    const keys: Record<string, boolean> = {};
    const traffic = [
      { id: 1, x: -30, y: -280, color: "#FFD700" },
      { id: 2, x: 42, y: -560, color: "#FF4444" },
      { id: 3, x: -54, y: -860, color: "#4444FF" },
    ];
    const down = (event: KeyboardEvent) => { keys[event.code] = true; if (["ArrowLeft", "ArrowRight", "ArrowUp"].includes(event.code)) event.preventDefault(); };
    const up = (event: KeyboardEvent) => { keys[event.code] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    const loop = (now: number) => {
      const delta = Math.min(32, now - previous); previous = now;
      const accelerating = keys.ArrowUp || controls.current.accel;
      const braking = keys.ArrowDown || controls.current.brake;
      const turboing = controls.current.turbo || keys.Space;
      speed += accelerating ? (turboing ? 1.5 : 0.8) : braking ? -3.5 : -1.2;
      speed = Math.max(0, Math.min(84, speed));
      if (keys.ArrowLeft || controls.current.left) lateral -= 0.06;
      if (keys.ArrowRight || controls.current.right) lateral += 0.06;
      lateral = Math.max(-1.4, Math.min(1.4, lateral));
      position += speed * delta / 16;
      traffic.forEach((car) => { car.y += speed * delta / 16; if (car.y > 220) { car.y = -800 - Math.random() * 500; car.x = (Math.random() - 0.5) * 110; } });
      const { width: W, height: H } = canvas;

      // Fixed Cruis'n USA-style scene: blue sky, desert hills, palms, grey asphalt.
      const sky = ctx.createLinearGradient(0, 0, 0, H / 2);
      sky.addColorStop(0, "#6BB6FF"); sky.addColorStop(1, "#87CEEB");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H / 2);
      ctx.fillStyle = "#D2B48C"; ctx.beginPath(); ctx.moveTo(0, H / 2 - 18); ctx.quadraticCurveTo(W * .23, H / 2 - 72, W * .48, H / 2 - 16); ctx.quadraticCurveTo(W * .76, H / 2 - 78, W, H / 2 - 20); ctx.lineTo(W, H / 2); ctx.lineTo(0, H / 2); ctx.fill();
      ctx.fillStyle = "#A0826D"; ctx.beginPath(); ctx.moveTo(0, H / 2 - 4); ctx.quadraticCurveTo(W * .35, H / 2 - 48, W * .62, H / 2 - 5); ctx.quadraticCurveTo(W * .82, H / 2 - 45, W, H / 2 - 8); ctx.lineTo(W, H / 2); ctx.lineTo(0, H / 2); ctx.fill();
      const scenery = [0, 1, 2, 3, 4, 5, 6, 7];
      scenery.forEach((seed) => { const travel = (position * (0.35 + (seed % 3) * 0.1) + seed * 137) % (H * 1.15); const y = H / 2 - travel; const side = seed % 2 === 0 ? 1 : -1; const x = side > 0 ? W * .1 + (seed * 17) % 38 : W * .9 - (seed * 19) % 38; if (y > 28 && y < H / 2) { ctx.fillStyle = "#1f7a3a"; ctx.fillRect(x, y, 3, 18); ctx.fillRect(x - 7, y + 3, 17, 3); ctx.fillRect(x - 4, y - 3, 12, 3); } });
      ctx.fillStyle = "#3A3A3A"; ctx.fillRect(0, H / 2, W, H / 2);
      for (let y = H / 2; y < H; y += 1) { const perspective = (y - H / 2) / (H / 2); const roadWidth = 20 + perspective * 120; const curve = Math.sin((position / 200 + H - y) * .01) * roadWidth * .4; const center = W / 2 + curve - lateral * roadWidth; ctx.fillStyle = "#4A4A4A"; ctx.fillRect(0, y, W, 1); ctx.fillStyle = "#fff"; ctx.fillRect(center - roadWidth * 1.25, y, 4, 1); ctx.fillRect(center + roadWidth * 1.21, y, 4, 1); if (Math.floor((position / 200 + H - y) / 5) % 2 === 0) { ctx.fillStyle = "#FFD700"; ctx.fillRect(center - 2, y, 4, 1); } }
      traffic.forEach((car) => { const x = W / 2 + car.x - lateral * 5; const y = H / 2 + 100 + car.y * .15; if (y > H / 2 && y < H - 55) { ctx.fillStyle = car.color; ctx.fillRect(x - 13, y, 26, 16); ctx.fillStyle = "#222"; ctx.fillRect(x - 8, y + 2, 16, 5); } });
      ctx.fillStyle = "#CD853F"; ctx.fillRect(W / 2 - 22 + lateral * 18, H - 54, 44, 26); ctx.fillStyle = "#333"; ctx.fillRect(W / 2 - 13 + lateral * 18, H - 50, 26, 8); ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillRect(W / 2 - 25 + lateral * 18, H - 25, 50, 6);
      const elapsedMs = Math.max(0, now - startedAt.current); const elapsed = `${String(Math.floor(elapsedMs / 60000)).padStart(2, "0")}:${String(Math.floor((elapsedMs % 60000) / 1000)).padStart(2, "0")}.${String(Math.floor(elapsedMs % 1000)).padStart(3, "0")}`;
      ctx.fillStyle = "rgba(0,0,0,.82)"; ctx.fillRect(0, 0, W, 42); ctx.fillStyle = "#00ff88"; ctx.font = "bold 9px monospace"; ctx.fillText(`ELAPSED ${elapsed} · TIME 41 · 6TH`, 8, 15); ctx.fillStyle = "#ff8c00"; ctx.fillText(`DRIVER: Echo Unit · PROFIT: $0`, 8, 28); ctx.fillStyle = "#ff4444"; ctx.fillText(`SPEED ${Math.floor(speed)} KM/H · TURBO ${Math.floor(Math.max(0, 100 - speed / 84 * 100))}%`, 8, 39);
      if (accelerating && speed > 0) audio.beep(180 + speed * 2, 0.02, "triangle", 0.015);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); recordPortalScore("paccar", position); };
  }, [audio, controls]);
  return <div className="flex flex-1 flex-col gap-2"><div className="overflow-hidden rounded-xl border border-orange-400/20 bg-black"><canvas ref={canvasRef} width={310} height={440} className="h-auto w-full bg-sky-300" aria-label="PacinPortal PacinCar Cruis'n USA submodule with joystick, gas, brake, and turbo" /></div><div className="grid grid-cols-3 gap-2"><PortalButton {...hold("left")} onClick={tap("left")} className="bg-white/10">◀</PortalButton><PortalButton {...hold("accel")} onClick={tap("accel")} className="bg-orange-400 text-slate-950">GAS</PortalButton><PortalButton {...hold("brake")} onClick={tap("brake")} className="bg-blue-500 text-white">BRAKE</PortalButton><PortalButton {...hold("turbo")} onClick={tap("turbo")} className="bg-cyan-300 text-slate-950">TURBO</PortalButton><PortalButton {...hold("right")} onClick={tap("right")} className="bg-white/10">▶</PortalButton></div></div>;
}

export default function PacinPortal() {
  const [, navigate] = useLocation(); const audio = useChipAudio(); const [musicOn, setMusicOn] = useState(false); const [musicMode, setMusicMode] = useState<PortalMusicMode>("off"); const [musicVolume, setMusicVolume] = useState(() => Number(localStorage.getItem("pacinportal_volume") ?? 70)); const [musicTempo, setMusicTempo] = useState(() => Number(localStorage.getItem("pacinportal_tempo") ?? 100)); const [portalScores, setPortalScores] = useState<PortalHighScores>(() => readPortalScores()); const [gameNonce, setGameNonce] = useState(0); const [view, setView] = useState<ViewState>("dashboard"); const [pin, setPin] = useState(""); const [savedPin, setSavedPin] = useState<string | null>(() => localStorage.getItem("pacinportal_pin")); const [notice, setNotice] = useState("");
  useEffect(() => { if (savedPin) setView("locked"); }, [savedPin]);
  useEffect(() => { audio.setVolume(musicVolume / 100); audio.setTempo(musicTempo); localStorage.setItem("pacinportal_volume", String(musicVolume)); localStorage.setItem("pacinportal_tempo", String(musicTempo)); }, [audio, musicTempo, musicVolume]);
  useEffect(() => { if (view === "dashboard") setPortalScores(readPortalScores()); }, [view]);
  const unlock = () => { if (pin === savedPin) { setView("dashboard"); setPin(""); setNotice(""); } else setNotice("ERR: INVALID PIN"); };
  const savePin = () => { if (pin) { localStorage.setItem("pacinportal_pin", pin); setSavedPin(pin); } else { localStorage.removeItem("pacinportal_pin"); setSavedPin(null); } setPin(""); setNotice("Portal PIN updated locally."); };
  const setPortalMusic = (mode: PortalMusicMode) => { setMusicMode(mode); setMusicOn(mode !== "off"); audio.play(mode); };
  if (view === "locked") return <main className="min-h-screen bg-slate-950 px-3 py-6 text-white"><section className="mx-auto flex min-h-[650px] w-full max-w-md flex-col items-center justify-center rounded-[26px] border-2 border-orange-400 bg-slate-950 p-6 text-center"><img src={PACINPORTAL_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="mb-5 h-28 w-28 rounded-2xl object-cover" /><Lock className="mb-3 text-orange-400" /><h1 className="text-2xl font-black tracking-widest text-orange-400">PORTAL SECURED</h1><p className="mb-7 mt-2 text-xs text-slate-400">Operator spirit protocol active.</p><input autoFocus type="password" value={pin} onChange={(event) => setPin(event.target.value)} onKeyDown={(event) => event.key === "Enter" && unlock()} placeholder="PIN" className="mb-4 w-full max-w-xs rounded-xl border border-white/20 bg-black/50 px-6 py-4 text-center text-2xl tracking-[.5em] text-orange-300 outline-none" /><PortalButton onClick={unlock} className="w-full max-w-xs bg-orange-400 text-slate-950">Access</PortalButton>{notice && <p className="mt-4 text-xs text-orange-200">{notice}</p>}</section></main>;
  return <main className="min-h-screen bg-slate-950 px-3 py-6 text-white sm:px-5"><div className="mx-auto w-full max-w-3xl"><button type="button" onClick={() => navigate("/")} className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-400/60 px-4 py-2 text-sm text-orange-200"><ArrowLeft size={15} /> Hub</button><section className="mx-auto flex min-h-[700px] w-full max-w-md flex-col overflow-hidden rounded-[26px] border-2 border-orange-400 bg-slate-950 p-5 shadow-2xl"><header className="mb-5 flex items-center gap-3"><img src={PACINPORTAL_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-11 w-11 rounded-xl object-cover" /><div><h1 className="font-black tracking-widest text-orange-400">PACINPORTAL</h1><p className="text-[9px] uppercase tracking-[.2em] text-white/50">Spirit Edition · v6.0 repair</p></div><Crown className="ml-auto text-orange-400" size={18} />{view === "dashboard" && <PortalButton onClick={() => setPortalMusic(musicMode === "off" ? "chip" : "off")} className={musicOn ? "bg-orange-400 px-3 py-2 text-xs text-slate-950" : "bg-white/10 px-3 py-2 text-xs"}>{musicOn ? `🔊 ${musicMode.toUpperCase()}` : "🔇 OFF"}</PortalButton>}{view !== "dashboard" && <PortalButton onClick={() => setView("dashboard")} className="bg-orange-400 px-3 py-2 text-xs text-slate-950">EXIT</PortalButton>}</header>{view === "dashboard" && <div className="mb-3 rounded-2xl border border-white/10 bg-black/30 p-2"><div className="mb-2 flex items-center justify-between px-2"><span className="text-[9px] font-black tracking-widest text-orange-400">CLASSIC PIANO · PUBLIC DOMAIN</span><span className="text-[9px] text-white/40">{musicMode.toUpperCase()}</span></div><div className="grid grid-cols-2 gap-1.5">{(["chip", "ambient", "drift", "entertainer", "maple", "chopin", "ode", "lullaby", "off"] as PortalMusicMode[]).map((mode) => <button key={mode} type="button" onClick={() => setPortalMusic(mode)} className={`rounded-full px-2 py-1.5 text-[9px] font-black uppercase ${musicMode === mode ? "bg-orange-400 text-slate-950" : "bg-white/10 text-white/60"}`}>{mode === "entertainer" ? "Joplin · Entertainer" : mode === "maple" ? "Joplin · Maple Leaf" : mode === "chopin" ? "Chopin · E Minor" : mode === "ode" ? "Beethoven · Ode" : mode === "lullaby" ? "Brahms · Lullaby" : mode}</button>)}</div></div>}{view === "dashboard" && <div className="mb-3 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/30 p-3 text-[9px]"><div><b className="mb-2 block tracking-widest text-orange-400">HIGH SCORES</b><div className="grid gap-1 text-white/70"><span>VADERS <strong className="text-white">{portalScores.invaders}</strong></span><span>PRINCE <strong className="text-white">{portalScores.prince}</strong></span><span>CAR <strong className="text-white">{portalScores.paccar}</strong></span></div></div><div className="grid gap-2"><label className="grid gap-1 text-white/60">VOLUME {musicVolume}%<input type="range" min="0" max="100" value={musicVolume} onChange={(event) => setMusicVolume(Number(event.target.value))} /></label><label className="grid gap-1 text-white/60">TEMPO {musicTempo}%<input type="range" min="50" max="150" value={musicTempo} onChange={(event) => setMusicTempo(Number(event.target.value))} /></label></div></div>}{view === "dashboard" && <div className="flex flex-1 flex-col"><div className="mb-4 rounded-xl border border-orange-400/20 bg-black/30 p-4"><div className="flex items-center gap-3"><Gamepad2 className="text-orange-400" /><div><b className="text-sm text-orange-400">OPERATOR SIMULATION PROTOCOLS</b><p className="text-[10px] text-white/40">Three repaired canvas modules with keyboard, joystick, and touch controls.</p></div></div></div><div className="flex flex-1 flex-col items-center gap-3 overflow-y-auto"><div className="flex w-full flex-col gap-3">{[["invaders", "PacinVaders", "Mind Blaster · Tracking", "👻"], ["prince", "PacinPrince", "Spirit Parkour · Navigation", "🏃"], ["paccar", "PacinCar", "Spirit Racer · Trajectory", "🏎️"]].map(([target, name, note, icon]) => <button key={target} type="button" onClick={() => setView(target as ViewState)} className="group flex w-full items-center gap-4 rounded-xl border border-orange-400/10 bg-black/30 p-4 text-left transition hover:border-orange-400/60"><span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-orange-400 bg-white text-xl">{icon}</span><span><b className="block text-white group-hover:text-orange-400">{name}</b><small className="text-[10px] uppercase text-white/40">{note}</small></span><span className="ml-auto text-white/30">›</span></button>)}</div><div className="mt-4 w-full rounded-xl border border-white/10 bg-black/40 p-3"><label className="mb-2 block text-[9px] font-bold uppercase tracking-widest text-orange-400"><ShieldCheck size={11} className="mr-1 inline" /> Set Master PIN</label><div className="flex gap-2"><input type="password" value={pin} onChange={(event) => setPin(event.target.value)} placeholder="Blank removes PIN" className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/50 p-2.5 text-xs text-white outline-none focus:border-orange-400" /><PortalButton onClick={savePin} className="bg-white/10 px-3 py-2 text-xs"><Save size={13} className="mr-1 inline" /> Save</PortalButton></div>{notice && <p className="mt-2 text-[10px] text-orange-200">{notice}</p>}</div></div></div>}{view !== "dashboard" && <div className="mb-3 flex items-center justify-between rounded-xl border border-orange-400/20 bg-black/30 p-2"><span className="text-[9px] font-black tracking-widest text-orange-400">SIMULATION CONTROL</span><PortalButton onClick={() => setGameNonce((value) => value + 1)} className="bg-orange-400 px-3 py-2 text-[10px] text-slate-950">RESTART</PortalButton></div>}{view === "invaders" && <PacinVaders key={`invaders-${gameNonce}`} audio={audio} />}{view === "prince" && <PacinPrince key={`prince-${gameNonce}`} audio={audio} />}{view === "paccar" && <PacinCar key={`paccar-${gameNonce}`} audio={audio} />}</section></div></main>;
}

export { PacinVaders, PacinPrince, PacinCar };
