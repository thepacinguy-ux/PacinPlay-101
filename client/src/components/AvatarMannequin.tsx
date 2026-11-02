import { useEffect, useRef, useState } from "react";
import { Avatar } from "./avatarSpecs";

export type AvatarAnimation = "idle" | "walk" | "tpose" | "victory" | "action";
const ALT_TEXT = "PacinGuy Productions- PcinGame Universe";

export function AvatarMannequin({ a, anim = "idle", width = 420, height = 560, interactive = true }: { a: Avatar; anim?: AvatarAnimation; width?: number; height?: number; interactive?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; rot: number; tilt: number } | null>(null);
  const [rotY, setRotY] = useState(-25);
  const [tiltX, setTiltX] = useState(10);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = width;
    canvas.height = height;
    let raf = 0;
    let time = 0;
    const n = (key: keyof Avatar, fallback: number) => Number(a[key] ?? fallback);
    const draw = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "#eef2ff"); gradient.addColorStop(1, "#fffbe6");
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2 + 35);
      ctx.scale(zoom, zoom);
      ctx.rotate((tiltX * Math.PI) / 1800);
      const scale = Math.min(width / 280, height / 560);
      ctx.scale(scale, scale);
      const heightM = n("height", 1.75), legRatio = n("legRatio", 0.48), build = n("build", 0.5);
      const leg = 140 * legRatio * (heightM / 1.75), torso = 150 * (1 - legRatio) * (heightM / 1.75);
      const shoulder = 70 + n("shoulderW", 0.42) * 55, waist = Math.max(n("chest", 0.96) * 0.65, n("waist", 0.82)) * 60;
      const sway = anim === "walk" ? Math.sin(time * 0.08) * 8 : anim === "idle" ? Math.sin(time * 0.025) * 2 : 0;
      const armPose = anim === "tpose" ? 90 : anim === "victory" ? 145 : n("armL", 15) * 0.2;
      const skin = typeof a.skinTone === "string" ? a.skinTone : "#C68660";
      const outfit = typeof a.outColor === "string" ? a.outColor : "#0F3D2E";
      ctx.lineCap = "round";
      ctx.strokeStyle = skin; ctx.lineWidth = 12 + build * 5;
      const hipY = 80, kneeY = hipY + leg * 0.52, footY = kneeY + leg * 0.48;
      [[-14, n("legL", 0)], [14, n("legR", 0)]].forEach(([x, angle]) => {
        const rad = ((Number(angle) + sway) * Math.PI) / 180;
        ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(x + Math.sin(rad) * 12, kneeY); ctx.lineTo(x + Math.sin(rad) * 20, footY); ctx.stroke();
      });
      const torsoTop = hipY - torso;
      ctx.fillStyle = outfit; ctx.strokeStyle = "#111827"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-shoulder / 2, torsoTop); ctx.lineTo(shoulder / 2, torsoTop); ctx.lineTo(waist / 2, hipY); ctx.lineTo(-waist / 2, hipY); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = skin; ctx.lineWidth = 10 + build * 3;
      [[-shoulder / 2, -1], [shoulder / 2, 1]].forEach(([x, side]) => {
        const angle = ((armPose * Number(side) + sway) * Math.PI) / 180;
        const elbowX = Number(x) + Math.sin(angle) * 42, elbowY = torsoTop + 14 + Math.cos(angle) * 42;
        const handX = elbowX + Math.sin(angle) * 42, handY = elbowY + Math.cos(angle) * 42;
        ctx.beginPath(); ctx.moveTo(Number(x), torsoTop + 14); ctx.lineTo(elbowX, elbowY); ctx.lineTo(handX, handY); ctx.stroke();
      });
      const headScale = n("headScale", 1), headShape = n("headShape", 2), headW = 34 * headScale * (headShape === 4 ? 1.18 : headShape === 3 ? 0.88 : 1), headH = 42 * headScale * (headShape === 3 ? 1.15 : 1);
      const headY = torsoTop - headH * 0.65;
      ctx.fillStyle = skin; ctx.strokeStyle = "#111827"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(sway, headY, headW, headH, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (n("hairStyle", 3) !== 0) { ctx.fillStyle = typeof a.hairColor === "string" ? a.hairColor : "#111"; ctx.beginPath(); ctx.arc(sway, headY - headH * 0.72, headW * 0.95, Math.PI, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = typeof a.eyeColor === "string" ? a.eyeColor : "#3B2F2F"; const eye = n("eyeSize", 26) / 5, spacing = n("eyeSpace", 63) / 8;
      ctx.beginPath(); ctx.ellipse(sway - spacing, headY - 2, eye, eye * 0.72, 0, 0, Math.PI * 2); ctx.ellipse(sway + spacing, headY - 2, eye, eye * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#111827"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sway, headY + 13, 9, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.restore();
      if (interactive) raf = requestAnimationFrame(draw);
    };
    draw();
    const onDown = (event: PointerEvent) => { if (!interactive) return; dragRef.current = { x: event.clientX, y: event.clientY, rot: rotY, tilt: tiltX }; canvas.setPointerCapture?.(event.pointerId); };
    const onMove = (event: PointerEvent) => { const start = dragRef.current; if (!start) return; setRotY(start.rot + (event.clientX - start.x) * 0.5); setTiltX(Math.max(-30, Math.min(60, start.tilt + (event.clientY - start.y) * 0.3))); };
    const onUp = () => { dragRef.current = null; };
    const onWheel = (event: WheelEvent) => { event.preventDefault(); setZoom((value) => Math.max(0.6, Math.min(2.2, value - event.deltaY * 0.001))); };
    canvas.addEventListener("pointerdown", onDown); canvas.addEventListener("pointermove", onMove); canvas.addEventListener("pointerup", onUp); canvas.addEventListener("pointercancel", onUp); canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => { cancelAnimationFrame(raf); canvas.removeEventListener("pointerdown", onDown); canvas.removeEventListener("pointermove", onMove); canvas.removeEventListener("pointerup", onUp); canvas.removeEventListener("pointercancel", onUp); canvas.removeEventListener("wheel", onWheel); };
  }, [a, anim, height, interactive, rotY, tiltX, width, zoom]);

  return <div className="pacin-avatar-mannequin"><canvas ref={canvasRef} aria-label={ALT_TEXT} style={{ width: "100%", touchAction: "none" }} /><div className="pacin-avatar-mannequin-readout">DRAG: ROTATE · SCROLL: ZOOM · RIGHT-DRAG / 2-FINGER: PAN · ROT Y {rotY.toFixed(0)}° · TILT X {tiltX.toFixed(0)}°</div></div>;
}

export default AvatarMannequin;
