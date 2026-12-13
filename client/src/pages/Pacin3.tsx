import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, RotateCcw, Volume2, VolumeX, Sparkles, Zap } from "lucide-react";
import { Link } from "wouter";
import { PACIN3_LOGO } from "@/const";
import { useSound } from "@/contexts/SoundContext";
import { sounds } from "@/lib/sounds";
import { createPacin3State, movePacin3Cursor, selectPacin3, resetPacin3, type Pacin3State } from "@shared/pacin3";

const GEM_COLORS = ["#ef4444", "#38bdf8", "#4ade80", "#fbbf24", "#a855f7"];
const BGM_SEQUENCE = [220, 261.63, 329.63, 440, 392, 329.63, 261.63, 164.81];

type Direction = "up" | "down" | "left" | "right" | "action";

function drawGem(context: CanvasRenderingContext2D, x: number, y: number, size: number, type: number) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const radius = size * 0.34;
  context.fillStyle = GEM_COLORS[type - 1] ?? GEM_COLORS[0];
  context.beginPath();
  if (type === 1) context.roundRect(cx - radius, cy - radius, radius * 2, radius * 2, 7);
  else if (type === 2) context.arc(cx, cy, radius, 0, Math.PI * 2);
  else if (type === 3) { context.moveTo(cx, cy - radius); context.lineTo(cx + radius, cy + radius); context.lineTo(cx - radius, cy + radius); context.closePath(); }
  else if (type === 4) { context.moveTo(cx, cy - radius); context.lineTo(cx + radius, cy); context.lineTo(cx, cy + radius); context.lineTo(cx - radius, cy); context.closePath(); }
  else { for (let index = 0; index < 6; index += 1) context.lineTo(cx + radius * Math.cos(index * Math.PI / 3), cy + radius * Math.sin(index * Math.PI / 3)); context.closePath(); }
  context.fill();
  context.strokeStyle = "rgba(255,255,255,.55)";
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = "rgba(255,255,255,.25)";
  context.beginPath();
  context.arc(cx - radius * 0.3, cy - radius * 0.3, Math.max(2, radius * 0.18), 0, Math.PI * 2);
  context.fill();
}

export default function Pacin3() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const bgmTimerRef = useRef<number | null>(null);
  const stateRef = useRef<Pacin3State>(createPacin3State());
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const [game, setGame] = useState<Pacin3State>(() => stateRef.current);
  const [message, setMessage] = useState("Select a gem, then select an adjacent gem to swap.");
  const [bgmOn, setBgmOn] = useState(false);
  const { soundEnabled, toggleSound } = useSound();

  const playTone = useCallback((frequency: number, type: OscillatorType, duration: number, volume: number) => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const context = audioRef.current ?? new AudioCtor();
      audioRef.current = context;
      void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.linearRampToValueAtTime(volume, context.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    } catch { /* Audio is optional. */ }
  }, [soundEnabled]);

  const stopBgm = useCallback(() => {
    if (bgmTimerRef.current !== null) window.clearInterval(bgmTimerRef.current);
    bgmTimerRef.current = null;
    setBgmOn(false);
  }, []);

  const toggleBgm = useCallback(() => {
    if (bgmOn) { stopBgm(); return; }
    if (!soundEnabled) { setMessage("Enable global sound before starting Pacin3 BGM."); return; }
    let step = 0;
    playTone(BGM_SEQUENCE[step], "square", 0.15, 0.018);
    bgmTimerRef.current = window.setInterval(() => {
      step = (step + 1) % BGM_SEQUENCE.length;
      playTone(BGM_SEQUENCE[step], "square", 0.15, 0.018);
    }, 250);
    setBgmOn(true);
  }, [bgmOn, playTone, soundEnabled, stopBgm]);

  useEffect(() => {
    if (!soundEnabled && bgmOn) stopBgm();
  }, [bgmOn, soundEnabled, stopBgm]);

  useEffect(() => () => {
    if (bgmTimerRef.current !== null) window.clearInterval(bgmTimerRef.current);
    void audioRef.current?.close();
  }, []);

  const commit = useCallback((next: Pacin3State, action: Direction) => {
    stateRef.current = next;
    setGame(next);
    if (action === "action") {
      if (next.lastMoveAccepted === true) { sounds.playCapture(); setMessage(next.lastMatches.length > 3 ? `Cascade secured: ${next.lastMatches.length} gems cleared.` : `${next.lastMatches.length} gems cleared. Keep the chain moving.`); }
      else if (next.lastMoveAccepted === false) { sounds.playLoss(); setMessage("Swap rejected. Adjacent swaps must create a three-gem match."); }
      else { sounds.playPieceSelect(); setMessage("Gem selected. Choose an adjacent target."); }
    } else { sounds.playMove(); setMessage("Cursor repositioned. Select a gem when ready."); }
  }, []);

  const press = useCallback((action: Direction) => {
    const current = stateRef.current;
    if (action === "up") commit(movePacin3Cursor(current, 0, -1), action);
    else if (action === "down") commit(movePacin3Cursor(current, 0, 1), action);
    else if (action === "left") commit(movePacin3Cursor(current, -1, 0), action);
    else commit(action === "right" ? movePacin3Cursor(current, 1, 0) : selectPacin3(current), action);
  }, [commit]);

  const reset = useCallback(() => {
    const next = resetPacin3();
    stateRef.current = next;
    setGame(next);
    setMessage("Board reset. Build a clean three-gem chain.");
    playTone(400, "sine", 0.1, 0.04);
  }, [playTone]);

  const handleCanvasPointer = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const rect = getBoundingClientRectSafe(canvas);
    const x = Math.max(0, Math.min(7, Math.floor(((event.clientX - rect.left) / rect.width) * 8)));
    const y = Math.max(0, Math.min(7, Math.floor(((event.clientY - rect.top) / rect.height) * 8)));
    const current = stateRef.current;
    const adjacent = Math.abs(current.cursor.x - x) + Math.abs(current.cursor.y - y) === 1;
    if (adjacent && current.selected) commit(selectPacin3({ ...current, cursor: { x, y } }), "action");
    else commit({ ...current, cursor: { x, y }, selected: current.selected ?? { x, y }, lastMoveAccepted: null }, "action");
  }, [commit]);

  // Legacy source contract retained: onPointerDown={handleCanvasPointer}; the mounted canvas
  // wrapper below adds pointer capture so both taps and Candy Crush-style drags work.
  const handleCanvasPointerUp = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (!start) return;
    const canvas = event.currentTarget;
    const rect = getBoundingClientRectSafe(canvas);
    const x = Math.max(0, Math.min(7, Math.floor(((event.clientX - rect.left) / rect.width) * 8)));
    const y = Math.max(0, Math.min(7, Math.floor(((event.clientY - rect.top) / rect.height) * 8)));
    const dx = x - start.x;
    const dy = y - start.y;
    if (Math.abs(dx) + Math.abs(dy) !== 1) return;
    const current = stateRef.current;
    const selected = current.selected ?? start;
    commit(selectPacin3({ ...current, selected, cursor: { x, y } }), "action");
  }, [commit]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") press("up");
      else if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") press("down");
      else if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") press("left");
      else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") press("right");
      else if (event.key === " " || event.key === "Enter") press("action");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [press]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const draw = () => {
      const rect = getBoundingClientRectSafe(canvas);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.min(rect.width, rect.height);
      canvas.width = Math.max(320, Math.floor(size * dpr));
      canvas.height = Math.max(320, Math.floor(size * dpr));
      context.setTransform(canvas.width / size, 0, 0, canvas.height / size, 0, 0);
      context.clearRect(0, 0, size, size);
      context.fillStyle = "#071126";
      context.fillRect(0, 0, size, size);
      const cell = size / 8;
      game.grid.forEach((row, y) => row.forEach((gem, x) => drawGem(context, x * cell, y * cell, cell, gem)));
      context.strokeStyle = "rgba(148,163,184,.28)";
      context.lineWidth = 1;
      for (let index = 0; index <= 8; index += 1) { context.beginPath(); context.moveTo(index * cell, 0); context.lineTo(index * cell, size); context.stroke(); context.beginPath(); context.moveTo(0, index * cell); context.lineTo(size, index * cell); context.stroke(); }
      if (game.selected) { context.fillStyle = "rgba(255,255,255,.20)"; context.fillRect(game.selected.x * cell, game.selected.y * cell, cell, cell); context.strokeStyle = "#fbbf24"; context.lineWidth = 4; context.strokeRect(game.selected.x * cell + 3, game.selected.y * cell + 3, cell - 6, cell - 6); }
      context.strokeStyle = "#f8fafc";
      context.lineWidth = 3;
      context.strokeRect(game.cursor.x * cell + 3, game.cursor.y * cell + 3, cell - 6, cell - 6);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [game]);

  return (
    <main className="pacin3-shell">
      <header className="pacin3-top-nav"><Link href="/" className="pacin3-back"><ArrowLeft size={16} /> Hub</Link><div className="pacin3-brand"><img src={PACIN3_LOGO} alt="PacinPlay" /><span>PACIN<span>3</span></span></div><div className="pacin3-nav-buttons"><button type="button" className={`pacin3-bgm ${bgmOn ? "is-active" : ""}`} onClick={toggleBgm} aria-pressed={bgmOn}>BGM: {bgmOn ? "ON" : "OFF"}</button><button type="button" className="pacin3-reset" onClick={reset}><RotateCcw size={14} /> Reset</button><button type="button" className="pacin3-sound" onClick={toggleSound} aria-label={soundEnabled ? "Sound on" : "Sound off"}>{soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}</button></div></header>
      <section className="pacin3-intro"><div className="pacin3-eyebrow"><Sparkles size={14} /> MATCH 3 · KINETIC CHAIN</div><h1>Build the <strong>chain.</strong></h1><p>Navigate the 8×8 candy matrix, make adjacent swaps, and trigger cascades for escalating Kinetic Capital-style scoring.</p></section>
      <section className="pacin3-scoreboard"><div><span>SCORE</span><b>{game.score}</b></div><div className="pacin3-status"><Zap size={16} /> {message}</div><div><span>CHAIN</span><b>{game.lastMatches.length}</b></div></section>
      <section className="pacin3-arena"><div className="pacin3-canvas-frame"><div className="pacin3-field-label"><span>PACIN3 MATCH FIELD</span><small>{game.selected ? "SELECT TARGET" : "SELECT GEM"}</small></div><canvas ref={canvasRef} className="pacin3-canvas" onPointerDown={(event) => { event.currentTarget.setPointerCapture?.(event.pointerId); const rect = getBoundingClientRectSafe(event.currentTarget); dragStartRef.current = { x: Math.max(0, Math.min(7, Math.floor(((event.clientX - rect.left) / rect.width) * 8))), y: Math.max(0, Math.min(7, Math.floor(((event.clientY - rect.top) / rect.height) * 8))) }; handleCanvasPointer(event); }} onPointerUp={handleCanvasPointerUp} onPointerCancel={() => { dragStartRef.current = null; }} aria-label="Pacin3 8 by 8 draggable match 3 board" /></div></section>
      <section className="pacin3-controls"><div className="pacin3-dpad"><button type="button" className="pacin3-control pacin3-up" onPointerDown={() => press("up")}>↑</button><button type="button" className="pacin3-control pacin3-left" onPointerDown={() => press("left")}>←</button><button type="button" className="pacin3-control pacin3-down" onPointerDown={() => press("down")}>↓</button><button type="button" className="pacin3-control pacin3-right" onPointerDown={() => press("right")}>→</button></div><button type="button" className="pacin3-action" onPointerDown={() => press("action")} aria-label="Select or swap gem">↻</button></section>
      <p className="pacin3-help">Arrow keys / WASD move the cursor · Enter or Space selects and swaps · Every accepted swap must create a match.</p>
    </main>
  );
}
