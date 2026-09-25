import React, { useEffect, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

export type ScribeAnalysis = { slant: number; spacing: number; pressure: number; velocity: number; baseline: number; traits: string[]; disclaimer: string };
export type ScribeSize = "S" | "M" | "L";
export const PACIN_SCRIBE_SIZES = [
  { id: "S", label: "Small", px: "120×120", use: "Quick word" },
  { id: "M", label: "Medium", px: "200×200", use: "List + doodle" },
  { id: "L", label: "Large", px: "320×320", use: "Full sketch" },
] as const;
export const PACIN_SCRIBE_FEATURES = ["Type text", "Finger draw", "3 sizes - S/M/L", "Color dot", "Pin to grid", "Save to Vault"] as const;
export type ScribeNote = { id: string; text: string; color: string; size: ScribeSize; pinned: boolean; x: number; y: number; rot: number; created: number; analysis?: ScribeAnalysis };
type StrokePoint = { x: number; y: number; p: number; t: number };

export const PACIN_SCRIBE_COLORS = ["#FFEB3B", "#FF8A9D", "#7ED957", "#88CCFF", "#FFB86C", "#C9A6FF"];
export const PACIN_SCRIBE_LETTERS = [
  { letter: "a", path: "M10 60 Q20 20 40 50 T70 50" },
  { letter: "b", path: "M20 80 L25 10 Q30 5 45 20 T40 50" },
  { letter: "c", path: "M60 40 Q20 20 30 60 Q40 80 70 60" },
  { letter: "e", path: "M30 50 Q60 20 50 50 Q30 70 70 50" },
  { letter: "l", path: "M40 80 Q45 10 60 30" },
  { letter: "o", path: "M40 50 Q40 20 60 20 Q80 20 80 50 Q80 80 60 80 Q40 80 40 50" },
] as const;

export function analyzeScribeStroke(strokes: StrokePoint[]): ScribeAnalysis | null {
  if (strokes.length < 2) return null;
  const velocities: number[] = []; let pressureTotal = 0;
  for (let i = 1; i < strokes.length; i++) {
    const dx = strokes[i].x - strokes[i - 1].x; const dy = strokes[i].y - strokes[i - 1].y; const dt = Math.max(1, strokes[i].t - strokes[i - 1].t);
    velocities.push(Math.hypot(dx, dy) / dt); pressureTotal += strokes[i].p;
  }
  const averageVelocity = velocities.reduce((sum, value) => sum + value, 0) / velocities.length;
  const averagePressure = pressureTotal / Math.max(1, strokes.length - 1);
  const first = strokes[0]; const last = strokes[strokes.length - 1];
  const slant = Math.atan2(last.x - first.x, last.y - first.y) * 180 / Math.PI;
  const baseline = (last.y - first.y) / Math.max(1, last.x - first.x);
  const spacing = Math.max(0.2, Math.min(1.5, 1 / Math.max(0.01, averageVelocity) * 8));
  const traits: string[] = [];
  if (averageVelocity > 0.8) traits.push("High motor fluency - quick, automated strokes");
  else if (averageVelocity < 0.3) traits.push("Low velocity - deliberate, high motor control");
  else traits.push("Balanced velocity - steady motor planning");
  if (Math.abs(slant) > 15) traits.push(`Directional slant ${slant.toFixed(0)}° - forearm rotation cue`);
  else if (Math.abs(slant) < 5) traits.push("Upright slant - vertical pen control");
  if (averagePressure > 0.7) traits.push("High pressure mean - strong grip-force cue");
  if (baseline > 0.1) traits.push("Ascending baseline - sustained motor momentum");
  if (baseline < -0.1) traits.push("Descending baseline - possible sustained-task fatigue");
  return { slant: Number(slant.toFixed(1)), spacing: Number(spacing.toFixed(2)), pressure: Number(averagePressure.toFixed(2)), velocity: Number(averageVelocity.toFixed(3)), baseline: Number(baseline.toFixed(3)), traits, disclaimer: "This is light fine-motor practice feedback, not personality analysis or a medical diagnosis." };
}

const defaultNote: ScribeNote = { id: "1", text: "Practice loopy e today", color: "#FFEB3B", size: "M", pinned: false, x: 5, y: 10, rot: -2, created: Date.now() };

export default function PacinScribe() {
  const { vibrate } = useHaptics();
  const canvasRef = useRef<HTMLCanvasElement>(null); const strokesRef = useRef<StrokePoint[]>([]);
  const [notes, setNotes] = useState<ScribeNote[]>(() => { try { const saved = localStorage.getItem("pacinscribe_notes"); const parsed = saved ? JSON.parse(saved) as Partial<ScribeNote>[] : []; return parsed.length ? parsed.map((note) => ({ ...defaultNote, ...note, size: note.size ?? "M", pinned: note.pinned ?? false })) : [defaultNote]; } catch { return [defaultNote]; } });
  const [activeId, setActiveId] = useState<string | null>("1"); const [mode, setMode] = useState<"board" | "cursive" | "analyze">("board"); const [currentTrace, setCurrentTrace] = useState(0); const [drawing, setDrawing] = useState(false); const [lastAnalysis, setLastAnalysis] = useState<ScribeAnalysis | null>(null); const [currentColor, setCurrentColor] = useState(PACIN_SCRIBE_COLORS[0]);
  const activeNote = notes.find((note) => note.id === activeId);

  useEffect(() => { localStorage.setItem("pacinscribe_notes", JSON.stringify(notes)); }, [notes]);
  useEffect(() => { const canvas = canvasRef.current; const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return; ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#E3F0FF"; ctx.lineWidth = 1; for (let y = 40; y < canvas.height; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); } ctx.fillStyle = "#FF8A9D"; ctx.fillRect(28, 0, 2, canvas.height); }, [mode, currentTrace]);

  const pointFromEvent = (event: React.PointerEvent<HTMLCanvasElement>) => { const canvas = canvasRef.current!; const rect = canvas.getBoundingClientRect(); return { x: ((event.clientX - rect.left) / rect.width) * canvas.width, y: ((event.clientY - rect.top) / rect.height) * canvas.height }; };
  const beginDraw = (event: React.PointerEvent<HTMLCanvasElement>) => { const canvas = canvasRef.current; if (!canvas) return; canvas.setPointerCapture(event.pointerId); const point = pointFromEvent(event); strokesRef.current = [{ ...point, p: event.pressure || 0.5, t: Date.now() }]; setDrawing(true); vibrate("tap"); };
  const moveDraw = (event: React.PointerEvent<HTMLCanvasElement>) => { if (!drawing || !canvasRef.current) return; const point = pointFromEvent(event); const last = strokesRef.current.at(-1); if (!last) return; const ctx = canvasRef.current.getContext("2d"); if (!ctx) return; ctx.beginPath(); ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2 + (event.pressure || 0.5) * 3; ctx.moveTo(last.x, last.y); ctx.lineTo(point.x, point.y); ctx.stroke(); strokesRef.current.push({ ...point, p: event.pressure || 0.5, t: Date.now() }); };
  const endDraw = (event: React.PointerEvent<HTMLCanvasElement>) => { if (!drawing) return; if (canvasRef.current?.hasPointerCapture(event.pointerId)) canvasRef.current.releasePointerCapture(event.pointerId); setDrawing(false); const analysis = analyzeScribeStroke(strokesRef.current); if (analysis) { setLastAnalysis(analysis); if (activeNote) setNotes((current) => current.map((note) => note.id === activeNote.id ? { ...note, analysis } : note)); vibrate("complete"); } };
  const updateActiveNote = (patch: Partial<ScribeNote>) => { if (!activeId) return; setNotes((current) => current.map((note) => note.id === activeId ? { ...note, ...patch } : note)); };
  const saveToVault = () => { localStorage.setItem("pacinvault_scribe_notes", JSON.stringify(notes)); vibrate("complete"); };
  const addNote = () => { const id = String(Date.now()); setNotes((current) => [...current, { id, text: "", color: PACIN_SCRIBE_COLORS[Math.floor(Math.random() * PACIN_SCRIBE_COLORS.length)], size: "M", pinned: false, x: Math.random() * 38 + 4, y: Math.random() * 32 + 8, rot: (Math.random() - 0.5) * 6, created: Date.now() }]); setActiveId(id); setMode("board"); vibrate("progress"); };
  const clearCanvas = () => { const ctx = canvasRef.current?.getContext("2d"); if (ctx) { ctx.clearRect(0, 0, 400, 320); } setLastAnalysis(null); vibrate("progress"); };

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-4 border-black bg-[#FFF8DC] font-sans shadow-[8px_8px_0_black]"><header className="flex min-h-16 items-center justify-between gap-2 border-b-4 border-black bg-[#2B2B2B] px-4 py-2"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-[#FFEB3B] text-xl">📝</div><div><div className="font-black tracking-widest text-[#FFEB3B]">PacinScribe</div><div className="text-[9px] uppercase tracking-[0.2em] text-white/60">Sticky · Cursive · Motor Lab · Notes + Draw</div></div></div><div className="flex gap-1 rounded-full border-2 border-white/20 bg-black p-1"><button type="button" onClick={() => setMode("board")} className={`rounded-full px-2 py-1.5 text-[10px] font-black uppercase ${mode === "board" ? "bg-white text-black" : "text-white/60"}`}>Board</button><button type="button" onClick={() => setMode("cursive")} className={`rounded-full px-2 py-1.5 text-[10px] font-black uppercase ${mode === "cursive" ? "bg-[#88CCFF] text-black" : "text-white/60"}`}>Cursive</button><button type="button" onClick={() => setMode("analyze")} className={`rounded-full px-2 py-1.5 text-[10px] font-black uppercase ${mode === "analyze" ? "bg-[#FF8A9D] text-black" : "text-white/60"}`}>Analyze</button></div></header><section className="flex flex-wrap items-center gap-2 border-b-2 border-black bg-white p-2 text-[10px]"><strong>SIZE</strong>{PACIN_SCRIBE_SIZES.map((size) => <button key={size.id} type="button" onClick={() => updateActiveNote({ size: size.id })} className={`rounded-full border-2 border-black px-2 py-1 font-black ${activeNote?.size === size.id ? "bg-black text-white" : "bg-white"}`} title={`${size.label} · ${size.px} · ${size.use}`}>{size.id}</button>)}<strong className="ml-1">COLOR</strong>{PACIN_SCRIBE_COLORS.map((color) => <button key={color} type="button" aria-label={`Set note color ${color}`} onClick={() => updateActiveNote({ color })} className="h-5 w-5 rounded-full border-2 border-black" style={{ background: color }} />)}<button type="button" onClick={() => updateActiveNote({ pinned: !activeNote?.pinned })} className="rounded-full border-2 border-black bg-white px-2 py-1 font-black">{activeNote?.pinned ? "📌 PINNED" : "PIN TO GRID"}</button><button type="button" onClick={saveToVault} className="rounded-full border-2 border-black bg-[#38bdf8] px-2 py-1 font-black">SAVE TO VAULT</button></section>
    {mode === "board" && <section className="relative min-h-[560px] flex-1 overflow-hidden bg-[#E8D5B5] p-2" style={{ backgroundImage: "radial-gradient(#C9A86A 2px, transparent 2px)", backgroundSize: "24px 24px" }}>{notes.map((note) => <div key={note.id} onClick={() => setActiveId(note.id)} className={`absolute cursor-pointer rounded-sm border-2 border-black p-3 shadow-[4px_4px_0_black] transition-transform ${note.size === "S" ? "min-h-[120px] w-[28%]" : note.size === "L" ? "min-h-[240px] w-[68%]" : "min-h-[170px] w-[44%]"} ${activeId === note.id ? "z-20 scale-105 shadow-[6px_6px_0_black]" : "z-10"}`} style={{ background: note.color, left: `${note.x}%`, top: `${note.y}%`, transform: `rotate(${note.rot}deg)`, ...(note.pinned ? { outline: "3px solid #38bdf8", outlineOffset: "2px" } : {}) }}><div className="mx-auto -mt-5 mb-2 h-3 w-3 rounded-full border border-black bg-[#FF3B30] shadow-[1px_1px_0_black]" /><textarea value={note.text} onChange={(event) => setNotes((current) => current.map((item) => item.id === note.id ? { ...item, text: event.target.value } : item))} placeholder="type + draw..." className="h-20 w-full resize-none bg-transparent text-[13px] leading-[18px] outline-none placeholder-black/30" style={{ fontFamily: "Comic Sans MS, cursive" }} /><div className="mt-1 text-[8px] opacity-50">{note.size} · {note.pinned ? "PINNED · " : ""}{new Date(note.created).toLocaleDateString()} {note.analysis ? `· slant ${note.analysis.slant}°` : ""}</div></div>)}<button type="button" onClick={addNote} className="absolute bottom-4 right-4 h-14 w-14 rounded-full border-2 border-white bg-black text-2xl font-black text-white shadow-[4px_4px_0_black] active:scale-90">+</button></section>}
    {(mode === "cursive" || mode === "analyze") && <section className="flex min-h-[560px] flex-1 flex-col bg-white"><div className="flex items-center justify-between gap-2 border-b-2 border-black bg-[#FFF8DC] p-3"><div className="flex gap-2 overflow-x-auto">{PACIN_SCRIBE_LETTERS.map((item, index) => <button type="button" key={item.letter} onClick={() => setCurrentTrace(index)} className={`h-9 w-9 rounded-full border-2 border-black font-serif text-lg ${index === currentTrace ? "bg-black text-white" : "bg-white"}`}>{item.letter}</button>)}</div><button type="button" onClick={clearCanvas} className="rounded-full border-2 border-black bg-white px-3 py-1 text-[10px] font-black">CLEAR</button></div><div className="relative flex-1"><svg className="pointer-events-none absolute inset-0 h-full w-full opacity-20" viewBox="0 0 400 320"><path d={PACIN_SCRIBE_LETTERS[currentTrace].path} stroke="black" strokeWidth="3" fill="none" strokeDasharray="6 6" transform="scale(4) translate(20 10)" /></svg><canvas ref={canvasRef} width={400} height={320} onPointerDown={beginDraw} onPointerMove={moveDraw} onPointerUp={endDraw} onPointerCancel={endDraw} className="h-full min-h-[300px] w-full touch-none cursor-crosshair" /><div className="absolute bottom-2 left-3 rounded-full bg-black px-2 py-1 text-[10px] text-white">Trace {PACIN_SCRIBE_LETTERS[currentTrace].letter} · Keep wrist floating</div></div>{mode === "analyze" && <div className="border-t-2 border-black bg-[#FFF8DC] p-3 text-[11px]">{lastAnalysis ? <><div className="grid grid-cols-3 gap-2"><div className="rounded-lg border-2 border-black bg-[#E8F0FF] p-2"><b>Slant</b><div className="font-mono text-xl">{lastAnalysis.slant}°</div></div><div className="rounded-lg border-2 border-black bg-[#FFE8F0] p-2"><b>Pressure</b><div className="font-mono text-xl">{lastAnalysis.pressure}</div></div><div className="rounded-lg border-2 border-black bg-[#E8FFE8] p-2"><b>Velocity</b><div className="font-mono text-xl">{lastAnalysis.velocity}</div></div></div><div className="mt-2 rounded-lg border-2 border-black bg-[#FFEB3B] p-2">{lastAnalysis.traits.map((trait) => <div key={trait}>• {trait}</div>)}</div><p className="mt-2 text-[9px] opacity-60">{lastAnalysis.disclaimer}</p></> : <p className="opacity-60">Draw above to get light motor feedback.</p>}</div>}</section>}
    <footer className="flex min-h-14 items-center justify-between border-t-4 border-black bg-black px-4 text-white"><div className="text-[10px] tracking-widest opacity-60">{notes.length} NOTES · {PACIN_SCRIBE_LETTERS.length} LETTERS · {lastAnalysis ? "ANALYZED" : "DRAW TO ANALYZE"}</div><button type="button" onClick={addNote} className="rounded-full border-2 border-white bg-[#FFEB3B] px-4 py-1.5 text-xs font-black text-black active:scale-90">NEW STICKY</button></footer>
  </main>;
}
