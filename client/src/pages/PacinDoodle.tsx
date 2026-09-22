import React, { useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

export const PACIN_DOODLE_COLORS = ["#00d9ff", "#ff7a00", "#fff8b0", "#ff3b9a", "#00ff88", "#ffffff"];
export type DoodleStroke = { d: string; color: string };

export function pointInDoodleViewBox(event: React.PointerEvent<SVGSVGElement>, svg: SVGSVGElement) {
  const rect = svg.getBoundingClientRect();
  return { x: Math.max(0, Math.min(800, ((event.clientX - rect.left) / rect.width) * 800)), y: Math.max(0, Math.min(520, ((event.clientY - rect.top) / rect.height) * 520)) };
}

export default function PacinDoodle() {
  const { vibrate } = useHaptics();
  const svgRef = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<DoodleStroke[]>([]);
  const [current, setCurrent] = useState("");
  const [color, setColor] = useState(PACIN_DOODLE_COLORS[0]);
  const [drawing, setDrawing] = useState(false);

  const begin = (event: React.PointerEvent<SVGSVGElement>) => { if (!svgRef.current) return; svgRef.current.setPointerCapture(event.pointerId); const point = pointInDoodleViewBox(event, svgRef.current); setDrawing(true); setCurrent(`M${point.x.toFixed(1)} ${point.y.toFixed(1)}`); vibrate("tap"); };
  const move = (event: React.PointerEvent<SVGSVGElement>) => { if (!drawing || !svgRef.current) return; const point = pointInDoodleViewBox(event, svgRef.current); setCurrent(value => `${value} L${point.x.toFixed(1)} ${point.y.toFixed(1)}`); };
  const end = (event: React.PointerEvent<SVGSVGElement>) => { if (!drawing) return; if (svgRef.current?.hasPointerCapture(event.pointerId)) svgRef.current.releasePointerCapture(event.pointerId); if (current) setPaths(value => [...value, { d: current, color }]); setCurrent(""); setDrawing(false); vibrate("complete"); };
  const undo = () => { setPaths(value => value.slice(0, -1)); vibrate("progress"); };
  const clear = () => { setPaths([]); setCurrent(""); vibrate("progress"); };

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-4xl flex-col rounded-3xl border-2 border-cyan-400 bg-[#070e22] p-4 font-mono text-white shadow-2xl sm:p-6"><header className="mb-4"><h1 className="text-xl font-black text-white [text-shadow:1px_1px_0_#000]">PacinDoodle // GHOST CANVAS</h1><p className="mt-1 text-[10px] uppercase tracking-widest text-cyan-300">{paths.length} strokes · color: {color}</p></header><svg ref={svgRef} viewBox="0 0 800 520" role="img" aria-label="PacinDoodle drawing canvas" onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} className="min-h-[320px] w-full flex-1 touch-none rounded-2xl border-2 border-[#1a2747] bg-[#0e1830] cursor-crosshair"><rect width="800" height="520" fill="#0e1830" />{paths.map((path, index) => <path key={`${index}-${path.d.slice(0, 10)}`} d={path.d} stroke={path.color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />)}{current && <path d={current} stroke={color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />}</svg><div className="mt-4 flex flex-wrap justify-center gap-3">{PACIN_DOODLE_COLORS.map(option => <button type="button" key={option} aria-label={`Choose doodle color ${option}`} onClick={() => setColor(option)} className={`h-8 w-8 rounded-full border-2 ${color === option ? "border-white ring-2 ring-cyan-300" : "border-black/50"}`} style={{ backgroundColor: option }} />)}</div><div className="mt-4 flex justify-center gap-3"><button type="button" onClick={undo} disabled={!paths.length} className="rounded-full bg-[#1a2747] px-5 py-2 text-xs font-black disabled:opacity-40">UNDO</button><button type="button" onClick={clear} disabled={!paths.length && !current} className="rounded-full bg-red-500 px-5 py-2 text-xs font-black text-white disabled:opacity-40">CLEAR</button></div></main>;
}
