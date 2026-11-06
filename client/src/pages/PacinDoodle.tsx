import React, { useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

export const PACIN_DOODLE_COLORS = ["#00d9ff", "#ff7a00", "#fff8b0", "#ff3b9a", "#00ff88", "#ffffff"];
export type BrushType = "pen" | "marker" | "highlighter";
export type DoodleStroke = { d: string; color: string; width: number; brushType: BrushType; opacity: number };

const BRUSH_PRESETS = [2, 5, 10, 20, 35];
const ERASER_PRESETS = [10, 25, 50];
const BRUSH_DEFAULTS: Record<BrushType, number> = { pen: 5, marker: 12, highlighter: 20 };
const storageGet = (key: string, fallback: string) => typeof window === "undefined" ? fallback : window.localStorage.getItem(key) ?? fallback;

export function pointInDoodleViewBox(event: React.PointerEvent<SVGSVGElement>, svg: SVGSVGElement) {
  const rect = svg.getBoundingClientRect();
  return { x: Math.max(0, Math.min(800, ((event.clientX - rect.left) / rect.width) * 800)), y: Math.max(0, Math.min(520, ((event.clientY - rect.top) / rect.height) * 520)) };
}

export default function PacinDoodle() {
  const { vibrate } = useHaptics();
  const svgRef = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<DoodleStroke[]>([]);
  const [redoPaths, setRedoPaths] = useState<DoodleStroke[]>([]);
  const [current, setCurrent] = useState("");
  const [color, setColor] = useState(PACIN_DOODLE_COLORS[0]);
  const [brushType, setBrushType] = useState<BrushType>(() => storageGet("pacinDoodle_brushType", "pen") as BrushType);
  const [brushWidths, setBrushWidths] = useState<Record<BrushType, number>>(() => {
    const fallback = { ...BRUSH_DEFAULTS };
    if (typeof window !== "undefined") { try { Object.assign(fallback, JSON.parse(window.localStorage.getItem("pacinDoodle_thickness_profiles") || "{}")); } catch {} }
    return fallback;
  });
  const [eraserWidth, setEraserWidth] = useState(25);
  const [tool, setTool] = useState<"brush" | "eraser">("brush");
  const [drawing, setDrawing] = useState(false);
  const width = tool === "eraser" ? eraserWidth : brushWidths[brushType];
  const opacity = brushType === "highlighter" ? .5 : brushType === "marker" ? .82 : 1;
  const persist = (next: Record<BrushType, number>, type = brushType) => { setBrushWidths(next); if (typeof window !== "undefined") { window.localStorage.setItem("pacinDoodle_thickness_profiles", JSON.stringify(next)); window.localStorage.setItem("pacinDoodle_thickness", String(next[type])); window.localStorage.setItem("pacinDoodle_brushType", type); } };
  const setBrush = (type: BrushType) => { setBrushType(type); persist(brushWidths, type); setTool("brush"); };
  const setWidth = (value: number) => { const next = { ...brushWidths, [brushType]: value }; persist(next); };
  const point = (event: React.PointerEvent<SVGSVGElement>) => pointInDoodleViewBox(event, svgRef.current!);
  const begin = (event: React.PointerEvent<SVGSVGElement>) => { if (!svgRef.current) return; svgRef.current.setPointerCapture(event.pointerId); const p = point(event); setDrawing(true); setCurrent(`M${p.x.toFixed(1)} ${p.y.toFixed(1)}`); vibrate("tap"); };
  const move = (event: React.PointerEvent<SVGSVGElement>) => { if (!drawing || !svgRef.current) return; const p = point(event); setCurrent(value => `${value} L${p.x.toFixed(1)} ${p.y.toFixed(1)}`); };
  const end = (event: React.PointerEvent<SVGSVGElement>) => { if (!drawing) return; if (svgRef.current?.hasPointerCapture(event.pointerId)) svgRef.current.releasePointerCapture(event.pointerId); if (current) { const stroke: DoodleStroke = { d: current, color: tool === "eraser" ? "#0e1830" : color, width, brushType, opacity: tool === "eraser" ? 1 : opacity }; setPaths(value => [...value, stroke]); setRedoPaths([]); } setCurrent(""); setDrawing(false); vibrate("complete"); };
  const undo = () => { setPaths(value => { if (!value.length) return value; setRedoPaths(redo => [value[value.length - 1], ...redo]); return value.slice(0, -1); }); vibrate("progress"); };
  const redo = () => { setRedoPaths(value => { const [first, ...rest] = value; if (!first) return value; setPaths(currentPaths => [...currentPaths, first]); return rest; }); vibrate("progress"); };
  const clear = () => { setPaths([]); setRedoPaths([]); setCurrent(""); vibrate("progress"); };
  const choosePreset = (value: number) => setWidth(value);

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-4xl flex-col rounded-3xl border-2 border-cyan-400 bg-[#070e22] p-4 font-mono text-white shadow-2xl sm:p-6">
    <header className="mb-3"><h1 className="text-xl font-black text-white [text-shadow:1px_1px_0_#000]">PacinDoodle // MIND CANVAS</h1><p className="mt-1 text-[10px] uppercase tracking-widest text-cyan-300">PacinDoodle · {tool === "eraser" ? "Eraser" : brushType[0].toUpperCase() + brushType.slice(1)} · {width}px · {color}</p></header>
    <div className="mb-3 rounded-2xl border border-cyan-400/30 bg-[#0e1830] p-3 text-xs">
      <div className="flex flex-wrap items-center gap-2"><b className="mr-1 text-cyan-200">BRUSH THICKNESS</b>{BRUSH_PRESETS.map(value => <button type="button" key={value} onClick={() => { setTool("brush"); choosePreset(value); }} className={`flex items-center gap-1 rounded-lg border px-2 py-1 ${tool === "brush" && width === value ? "border-blue-300 bg-blue-500 text-black ring-2 ring-black" : "border-white/20 bg-black/30"}`}><i className="inline-block rounded-full bg-white" style={{ width: Math.min(value, 18), height: Math.min(value, 18) }} /> {value === 2 ? "XS" : value === 5 ? "S" : value === 10 ? "M" : value === 20 ? "L" : "XL"} {value}px</button>)}</div>
      <div className="mt-2 flex flex-wrap items-center gap-2"><b className="mr-1 text-red-200">ERASER</b>{ERASER_PRESETS.map(value => <button type="button" key={value} onClick={() => { setTool("eraser"); setEraserWidth(value); }} className={`rounded-lg border px-2 py-1 ${tool === "eraser" && eraserWidth === value ? "border-red-300 bg-red-500 text-black ring-2 ring-black" : "border-white/20 bg-black/30"}`}>Eraser {value === 10 ? "S" : value === 25 ? "M" : "L"} {value}px</button>)}</div>
      <div className="mt-2 flex items-center gap-2"><label className="min-w-24">Thickness: <b>{width}px</b></label><input aria-label="Brush thickness slider" className="min-w-40 flex-1 accent-blue-400" type="range" min="1" max="60" value={width} onChange={event => { setTool("brush"); setWidth(Number(event.target.value)); }} /><span className="h-10 w-10 rounded-full border border-white/40" style={{ background: tool === "eraser" ? "#0e1830" : color, width: Math.min(40, width), height: Math.min(40, width) }} /></div>
      <div className="mt-2 flex flex-wrap gap-2">{(["pen", "marker", "highlighter"] as BrushType[]).map(type => <button type="button" key={type} onClick={() => setBrush(type)} className={`rounded-full border px-3 py-1 uppercase ${tool === "brush" && brushType === type ? "border-blue-300 bg-blue-500 text-black" : "border-white/20"}`}>{type}</button>)}</div>
    </div>
    <svg ref={svgRef} viewBox="0 0 800 520" role="img" aria-label="PacinGuy Productions- PcinGame Universe PacinDoodle drawing canvas" onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} className="min-h-[320px] w-full flex-1 cursor-crosshair touch-none rounded-2xl border-2 border-[#1a2747] bg-[#0e1830]"><rect width="800" height="520" fill="#0e1830" />{paths.map((path, index) => <path key={`${index}-${path.d.slice(0, 10)}`} d={path.d} stroke={path.color} strokeWidth={path.width} strokeOpacity={path.opacity} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}{current && <path d={current} stroke={tool === "eraser" ? "#0e1830" : color} strokeWidth={width} strokeOpacity={tool === "eraser" ? 1 : opacity} strokeLinecap="round" strokeLinejoin="round" fill="none" />}</svg>
    <div className="mt-4 flex flex-wrap justify-center gap-3">{PACIN_DOODLE_COLORS.map(option => <button type="button" key={option} aria-label={`Choose doodle color ${option}`} onClick={() => setColor(option)} className={`h-8 w-8 rounded-full border-2 ${color === option ? "border-white ring-2 ring-cyan-300" : "border-black/50"}`} style={{ backgroundColor: option }} />)}</div>
    <div className="mt-4 flex justify-center gap-3"><button type="button" onClick={undo} disabled={!paths.length} className="rounded-full bg-[#1a2747] px-5 py-2 text-xs font-black disabled:opacity-40">UNDO</button><button type="button" onClick={redo} disabled={!redoPaths.length} className="rounded-full bg-[#1a2747] px-5 py-2 text-xs font-black disabled:opacity-40">REDO</button><button type="button" onClick={clear} disabled={!paths.length && !current} className="rounded-full bg-red-500 px-5 py-2 text-xs font-black text-white disabled:opacity-40">CLEAR</button></div>
  </main>;
}
