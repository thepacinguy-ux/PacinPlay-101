import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, LockKeyhole, LogOut, RotateCcw, Unlock, Volume2, VolumeX, Zap } from "lucide-react";
import { Link } from "wouter";
import { useHaptics } from "@/contexts/HapticsContext";

const ALT_TEXT = "PacinGuy Productions- PcinGame Universe";
const PACINPUMMELL_LOGO = "/manus-storage/106384_2ff6efed.jpg";
const PIN_KEY = "pacindrop_pummell_pin";
type View = "locked" | "dashboard" | "combat";
type Target = { id: number; x: number; y: number; radius: number; maxHp: number; hp: number; color: string; alive: boolean; vx: number; vy: number };
type Projectile = { x: number; y: number; vx: number; vy: number; radius: number };
type Particle = { x: number; y: number; vx: number; vy: number; color: string; life: number };

function seedTargets(width: number, height: number, wave: number): Target[] {
  const colors = ["#3B82F6", "#10B981", "#F59E0B", "#EC4899", "#8B5CF6"];
  const count = Math.min(5, 3 + Math.floor(wave / 2));
  return Array.from({ length: count }, (_, index) => {
    const radius = 26 + ((index + wave) % 3) * 8;
    const maxHp = 2 + ((index + wave) % 4);
    return { id: index + wave * 10, x: width * (0.2 + ((index * 0.6) / Math.max(1, count - 1))), y: height * (0.18 + (index % 2) * 0.18), radius, maxHp, hp: maxHp, color: colors[(index + wave) % colors.length], alive: true, vx: ((index + wave) % 2 ? 1 : -1) * (0.7 + (index % 3) * 0.35), vy: (index % 2 ? -1 : 1) * (0.55 + (wave % 3) * 0.12) };
  });
}

export default function PacinPummell() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number | null>(null);
  const [view, setView] = useState<View>(() => (typeof localStorage !== "undefined" && localStorage.getItem(PIN_KEY) ? "locked" : "dashboard"));
  const [score, setScore] = useState(0);
  const [ammo, setAmmo] = useState(25);
  const [wave, setWave] = useState(1);
  const [level, setLevel] = useState(1);
  const [glowEnabled, setGlowEnabled] = useState(true);
  const [vibeEnabled, setVibeEnabled] = useState(true);
  const [glowIntensity, setGlowIntensity] = useState(18);
  const [status, setStatus] = useState("ENGAGE // TAP TO PUMMEL");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [pin, setPin] = useState("");
  const [securityPin, setSecurityPin] = useState("");
  const [securityMessage, setSecurityMessage] = useState("");
  const ammoRef = useRef(25);
  const { vibrate } = useHaptics();
  const pulse = useCallback((pattern: Parameters<typeof vibrate>[0]) => { if (vibeEnabled) vibrate(pattern); }, [vibeEnabled, vibrate]);

  const unlock = () => {
    const saved = localStorage.getItem(PIN_KEY);
    if (!saved || pin === saved) { setView("dashboard"); setPin(""); setSecurityMessage(""); }
    else setSecurityMessage("Invalid Operator PIN.");
  };
  const updateSecurity = () => {
    if (securityPin.trim()) { localStorage.setItem(PIN_KEY, securityPin.trim()); setSecurityMessage("Security protocol updated."); }
    else { localStorage.removeItem(PIN_KEY); setSecurityMessage("Security lock removed."); }
    setSecurityPin("");
  };
  const startCombat = () => { ammoRef.current = 25; setScore(0); setAmmo(25); setWave(level); setStatus(`LEVEL ${level}: TRAINING DRONES // TAP TO PUMMEL`); setView("combat"); };

  const playTone = useCallback((frequency: number, duration: number) => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const audio = new AudioCtor(); const oscillator = audio.createOscillator(); const gain = audio.createGain();
      oscillator.frequency.value = frequency; gain.gain.setValueAtTime(0.08, audio.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
      oscillator.connect(gain).connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + duration); window.setTimeout(() => void audio.close(), 350);
    } catch { /* Audio is optional. */ }
  }, [soundEnabled]);

  useEffect(() => {
    if (view !== "combat") return;
    const canvas = canvasRef.current; if (!canvas) return;
    const context = canvas.getContext("2d"); if (!context) return;
    let width = 0; let height = 0; let targets: Target[] = []; let projectiles: Projectile[] = []; let particles: Particle[] = []; let cannon = { x: 0, y: 0 }; let currentWave = wave;
    const resize = () => { const rect = canvas.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2); width = Math.max(300, rect.width); height = Math.max(400, rect.height); canvas.width = width * dpr; canvas.height = height * dpr; context.setTransform(dpr, 0, 0, dpr, 0, 0); cannon = { x: width / 2, y: height - 44 }; if (!targets.length) targets = seedTargets(width, height, currentWave); };
    resize(); window.addEventListener("resize", resize);
    const debris = (x: number, y: number, color: string) => { for (let index = 0; index < 18; index += 1) { const angle = Math.random() * Math.PI * 2; const speed = Math.random() * 5 + 1; particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color, life: 1 }); } };
    const fire = (event: PointerEvent) => {
      if (!ammoRef.current || targets.every((target) => !target.alive)) return;
      const rect = canvas.getBoundingClientRect(); const tx = event.clientX - rect.left; const ty = event.clientY - rect.top; const dx = tx - cannon.x; const dy = ty - cannon.y; const distance = Math.hypot(dx, dy) || 1;
      projectiles.push({ x: cannon.x, y: cannon.y, vx: (dx / distance) * 14, vy: (dy / distance) * 14, radius: 7 }); ammoRef.current -= 1; setAmmo(ammoRef.current); playTone(440, 0.15); pulse("lightTap");
    };
    canvas.addEventListener("pointerdown", fire); canvas.style.touchAction = "none";
    let last = performance.now();
    const loop = (now: number) => {
      const delta = Math.min(2, (now - last) / 16.67 || 1); last = now;
      context.fillStyle = "#090D16"; context.fillRect(0, 0, width, height); context.strokeStyle = "rgba(142,216,200,0.06)"; context.lineWidth = 1;
      for (let x = 0; x < width; x += 30) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, height); context.stroke(); }
      projectiles.forEach((projectile, projectileIndex) => {
        projectile.x += projectile.vx * delta; projectile.y += projectile.vy * delta;
        targets.forEach((target) => {
          if (!target.alive || Math.hypot(projectile.x - target.x, projectile.y - target.y) >= target.radius + projectile.radius) return;
          target.hp -= 1; projectiles.splice(projectileIndex, 1); debris(target.x, target.y, target.color); playTone(target.hp <= 0 ? 90 : 150, 0.1); pulse(target.hp <= 0 ? "complete" : "heavyTap");
          if (target.hp <= 0) { target.alive = false; setScore((value) => value + target.maxHp * 100); setStatus("TARGET SHATTERED // ACQUIRE NEXT"); pulse("complete"); }
          else { setStatus("CONTACT // TARGET ARMOR REDUCED"); pulse("heavyTap"); }
        });
      });
      projectiles = projectiles.filter((projectile) => projectile.y > -30 && projectile.x > -30 && projectile.x < width + 30);
      targets.forEach((target) => { if (!target.alive) return; target.x += target.vx * delta; target.y += target.vy * delta; if (target.x - target.radius < 0 || target.x + target.radius > width) target.vx *= -1; if (target.y - target.radius < 0 || target.y + target.radius * 2 > height * 0.62) target.vy *= -1; });
      for (let first = 0; first < targets.length; first += 1) for (let second = first + 1; second < targets.length; second += 1) { const a = targets[first]; const b = targets[second]; if (!a.alive || !b.alive) continue; const dx = b.x - a.x; const dy = b.y - a.y; const distance = Math.hypot(dx, dy); const minimum = a.radius + b.radius; if (distance >= minimum || distance <= 0) continue; const nx = dx / distance; const ny = dy / distance; const overlap = (minimum - distance) / 2; a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap; const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (relative < 0) { a.vx += relative * nx; a.vy += relative * ny; b.vx -= relative * nx; b.vy -= relative * ny; } }
      if (targets.every((target) => !target.alive)) { currentWave += 1; setWave(currentWave); targets = seedTargets(width, height, currentWave); setStatus(`WAVE ${currentWave} ARMED // SNOOKER PHYSICS LIVE`); }
      targets.forEach((target) => { if (!target.alive) return; const health = target.hp / target.maxHp; context.save(); context.translate(target.x, target.y); context.fillStyle = target.color; context.shadowColor = target.color; context.shadowBlur = glowEnabled ? glowIntensity * health : 0; context.globalAlpha = 0.4 + 0.6 * health; context.beginPath(); context.arc(0, 0, target.radius, 0, Math.PI * 2); context.fill(); if (health < 0.8) { context.strokeStyle = "#050505"; context.lineWidth = 2; context.beginPath(); context.moveTo(-10, -10); context.lineTo(5, 12); context.moveTo(8, -15); context.lineTo(-12, 10); context.stroke(); } context.shadowBlur = 0; context.strokeStyle = "#E9D5A5"; context.lineWidth = 3; context.beginPath(); context.arc(0, 0, target.radius + 4, 0, Math.PI * 2 * health); context.stroke(); context.restore(); });
      particles.forEach((particle) => { particle.x += particle.vx * delta; particle.y += particle.vy * delta; particle.life -= 0.04 * delta; context.globalAlpha = particle.life; context.fillStyle = particle.color; context.fillRect(particle.x, particle.y, 4, 4); }); particles = particles.filter((particle) => particle.life > 0); context.globalAlpha = 1;
      projectiles.forEach((projectile) => { context.fillStyle = "#FDBA74"; context.shadowColor = "#FDBA74"; context.shadowBlur = glowEnabled ? glowIntensity + 7 : 0; context.beginPath(); context.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2); context.fill(); context.shadowBlur = 0; context.font = "12px sans-serif"; context.textAlign = "center"; context.fillText("🥊", projectile.x, projectile.y + 4); });
      context.fillStyle = "#334155"; context.fillRect(cannon.x - 16, cannon.y, 32, 44); context.fillStyle = "#FDBA74"; context.fillRect(cannon.x - 7, cannon.y - 12, 14, 16);
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => { window.removeEventListener("resize", resize); canvas.removeEventListener("pointerdown", fire); if (frameRef.current !== null) cancelAnimationFrame(frameRef.current); };
  }, [playTone, pulse, view, glowEnabled, glowIntensity]);

  return <main className="pummell-shell"><header className="pummell-topbar"><Link href="/drop" className="pummell-back"><ArrowLeft size={16} /> PacinDrop</Link><div className="pummell-brand"><img src={PACINPUMMELL_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><strong>PacinPummell</strong><small>BALANCE · CUTE · SHATTER · PUMMEL</small></div></div><button type="button" className="pummell-sound" onClick={() => setSoundEnabled((value) => !value)} aria-label={soundEnabled ? "Mute Pummell sounds" : "Enable Pummell sounds"}>{soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}</button></header>{view === "locked" && <section className="pummell-card pummell-center"><img className="pummell-hero-logo" src={PACINPUMMELL_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><h1>PACINPUMMELL // SECURED</h1><p>Enter Operator PIN to access the tactical pummel cannon matrix.</p><input type="password" value={pin} onChange={(event) => setPin(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") unlock(); }} placeholder="PIN" aria-label="Operator PIN" /><button type="button" onClick={unlock}><Unlock size={16} /> AUTHORIZE</button>{securityMessage && <small className="pummell-message">{securityMessage}</small>}</section>}{view === "dashboard" && <section className="pummell-card pummell-center"><img className="pummell-hero-logo" src={PACINPUMMELL_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><h1>PUMMEL DEPLOYMENT</h1><p>Engage moving structural targets. Targets bounce like snooker balls until pummelled. Tap to fire kinetic boxing gloves.</p><button type="button" onClick={startCombat}><Zap size={16} /> INITIALIZE PUMMEL</button><div className="pummell-operator-controls"><label>LEVEL <select value={level} onChange={(event) => setLevel(Number(event.target.value))}>{Array.from({ length: 8 }, (_, index) => <option key={index + 1} value={index + 1}>LEVEL {index + 1}</option>)}</select></label><label className="pummell-check"><input type="checkbox" checked={glowEnabled} onChange={(event) => setGlowEnabled(event.target.checked)} /> GLOW</label><label className="pummell-check"><input type="checkbox" checked={vibeEnabled} onChange={(event) => setVibeEnabled(event.target.checked)} /> VIBE</label><label>INTENSITY <input type="range" min="0" max="30" value={glowIntensity} onChange={(event) => setGlowIntensity(Number(event.target.value))} /></label></div><div className="pummell-security"><LockKeyhole size={15} /><input type="password" value={securityPin} onChange={(event) => setSecurityPin(event.target.value)} placeholder="Set or clear PIN" aria-label="Set or clear Pummell PIN" /><button type="button" onClick={updateSecurity}>UPDATE SECURITY</button></div>{securityMessage && <small className="pummell-message">{securityMessage}</small>}</section>}{view === "combat" && <section className="pummell-combat"><div className="pummell-hud"><span>SCORE: {score}</span><span>AMMO: {ammo}</span><span>LEVEL {level} · WAVE: {wave}/8</span><button type="button" onClick={() => setView("dashboard")} aria-label="Exit Pummell"><LogOut size={15} /></button></div><div className="pummell-arena"><canvas ref={canvasRef} aria-label={`${ALT_TEXT} PacinPummell tactical cannon arena`} /><div className="pummell-status"><Zap size={14} /> {status}</div></div><div className="pummell-combat-actions"><button type="button" onClick={() => { ammoRef.current = 25; setView("dashboard"); setScore(0); setAmmo(25); }}><RotateCcw size={15} /> RESET</button><span>Tap the arena to fire boxing gloves · Targets use snooker-style elastic collisions</span></div></section>}<footer>PacinPummell · ON-BRAND SHIELD · PacinDrop SUB-MODULE</footer></main>;
}
