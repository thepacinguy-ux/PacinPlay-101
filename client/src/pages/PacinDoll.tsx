// PacinDoll.tsx — V3 COMPLETE REVAMP — canonical /doll module
// FIXES: One skin everywhere, Front camera default, Human sliders, Hair follows head, No giant torso
import React, { useRef, useEffect, useState, useCallback } from 'react';

type Doll = {
  skin: string; skinName: string;
  height: number; build: number; headSize: number;
  torsoLen: number; legLen: number; armLen: number;
  hairStyle: string; hairColor: string; hairLen: number;
  eyeColor: string; eyeSize: number;
  top: string; topColor: string; bottom: string; bottomColor: string; shoes: string;
  pose: string; viewMode: 'wire' | 'solid' | 'both'; wireColor: string; bg: string;
};
const SKINS = [
  { name: 'Porcelain', c: '#FFE8D6' }, { name: 'Fair', c: '#F5D5B8' }, { name: 'Light Med', c: '#E8BE92' },
  { name: 'Medium', c: '#C99A6E' }, { name: 'Tan', c: '#A97A4E' }, { name: 'Deep', c: '#7A4E2A' },
  { name: 'Rich Deep', c: '#4A2E18' }, { name: 'Ebony', c: '#2E1A0E' },
];
const HAIRS = ['Bald', 'Short', 'Straight', 'Wavy', 'Curly', 'Coily', 'Braids', 'Locs', 'Bun', 'Ponytail', 'Mohawk'];
const HAIR_COLORS = ['#111111', '#3B2416', '#6B4426', '#A67C4E', '#D94F30', '#E8B4B8', '#8B5CF6', '#2563EB', '#00C7BE'];
const TOPS = ['Wireframe Only', 'T-Shirt', 'Hoodie', 'Jacket', 'Tank', 'Sweater'];
const BOTTOMS = ['Wireframe Only', 'Jeans', 'Shorts', 'Joggers', 'Leggings', 'Cargo'];
const POSES = [
  { id: 'stand', label: '🧍 Stand', desc: 'Arms down, facing you' },
  { id: 'wave', label: '👋 Wave', desc: 'Right arm up' },
  { id: 'dance', label: '🕺 Dance', desc: 'Arms out' },
  { id: 'think', label: '🤔 Think', desc: 'Hand to chin' },
  { id: 'jump', label: '🦘 Jump', desc: 'Arms up' },
];
const BASE: Doll = { skin: '#E8BE92', skinName: 'Light Med', height: 1, build: 0.5, headSize: 1, torsoLen: 1, legLen: 1, armLen: 1, hairStyle: 'Curly', hairColor: '#3B2416', hairLen: 1, eyeColor: '#5C3A1A', eyeSize: 1, top: 'Hoodie', topColor: '#FF7A00', bottom: 'Jeans', bottomColor: '#2563EB', shoes: 'Sneakers', pose: 'stand', viewMode: 'both', wireColor: '#00C7BE', bg: '#0A1230' };

export default function PacinDoll() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [doll, setDoll] = useState<Doll>(BASE);
  // CAMERA — FIXED: Always start FRONT, centered, full body. Never back view.
  const [rotY, setRotY] = useState(0);
  const [rotX, setRotX] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [saved, setSaved] = useState<{ name: string; doll: Doll }[]>([]);
  const [toast, setToast] = useState('');
  const [openBody, setOpenBody] = useState(true);
  const [openFace, setOpenFace] = useState(false);
  const [openHair, setOpenHair] = useState(false);
  const [openOutfit, setOpenOutfit] = useState(false);
  const [openPose, setOpenPose] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [openSaved, setOpenSaved] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);

  const set = (p: Partial<Doll>) => setDoll(d => ({ ...d, ...p }));
  const show = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2200); };

  // ---------- RENDER — ONE SKIN, ONE HEAD, HAIR FOLLOWS HEAD ----------
  const draw = useCallback(() => {
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    // BG + ground — soft, not harsh
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, doll.bg); g.addColorStop(1, '#050510');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 52, H * 0.90); ctx.lineTo(W / 2 + i * 22, H); ctx.stroke(); }
    // Stage circle
    ctx.beginPath(); ctx.ellipse(W / 2, H * 0.90, 170 * zoom, 20 * zoom, 0, 0, Math.PI * 2); ctx.strokeStyle = doll.wireColor; ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1;

    // PROPORTIONS — LOCKED so torso can NEVER swallow head (the bug in screenshot)
    const cx = W / 2, cy = H * 0.50, s = 175 * zoom; // smaller scale = full body always visible
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY), cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    const proj = (x: number, y: number, z: number): [number, number] => {
      const x1 = x * cosY + z * sinY; const z1 = -x * sinY + z * cosY;
      const y1 = y * cosX - z1 * sinX; const z2 = y * sinX + z1 * cosX;
      const p = 1 + z2 * 0.001;
      return [cx + x1 * s * p, cy + y1 * s * p];
    };
    const line = (a: [number, number, number], b: [number, number, number], color: string, w = 1.4) => {
      const [x1, y1] = proj(...a); const [x2, y2] = proj(...b);
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    };
    // Solid fill helper — ALWAYS uses doll.skin for body parts. No split.
    const fillEllipse = (c: [number, number, number], rx: number, ry: number, fill: string, wire: string) => {
      const [x, y] = proj(...c);
      ctx.beginPath(); ctx.ellipse(x, y, rx * s, ry * s, 0, 0, Math.PI * 2);
      if (doll.viewMode !== 'wire') { ctx.fillStyle = fill; ctx.globalAlpha = 0.98; ctx.fill(); ctx.globalAlpha = 1; }
      if (doll.viewMode !== 'solid') { ctx.strokeStyle = wire; ctx.lineWidth = 1; ctx.stroke(); }
    };
    const fillRect3D = (c1: [number, number, number], c2: [number, number, number], fill: string) => {
      if (doll.viewMode === 'wire') return;
      const [x1, y1] = proj(...c1); const [x2, y2] = proj(...c2);
      ctx.fillStyle = fill; ctx.globalAlpha = 0.96; ctx.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); ctx.globalAlpha = 1;
    };

    const WIRE = doll.wireColor;
    const SKIN = doll.skin; // SINGLE SOURCE — every body part uses this
    const bw = 0.22 + doll.build * 0.10; // torso half-width — SMALLER, no giant torso
    const shoulderY = -0.52 * doll.torsoLen;
    const hipY = 0.02;
    const kneeY = 0.38 * doll.legLen;
    const footY = 0.78 * doll.legLen;
    const headCenterY = shoulderY - 0.18 - 0.20 * doll.headSize; // head ABOVE torso, never inside it
    const headR = 0.19 * doll.headSize;

    // Pose
    let rHand: [number, number, number] = [bw + 0.12, 0.22, 0];
    let lHand: [number, number, number] = [-bw - 0.12, 0.22, 0];
    let rElbow: [number, number, number] = [bw + 0.10, -0.12, 0];
    let lElbow: [number, number, number] = [-bw - 0.10, -0.12, 0];
    if (doll.pose === 'wave') { rHand = [bw + 0.24, -0.68, 0.06]; rElbow = [bw + 0.16, -0.28, 0]; }
    if (doll.pose === 'dance') { rHand = [bw + 0.34, -0.15, 0]; lHand = [-bw - 0.34, -0.15, 0]; rElbow = [bw + 0.24, -0.05, 0]; lElbow = [-bw - 0.24, -0.05, 0]; }
    if (doll.pose === 'think') { rHand = [0.08, -0.52, 0.18]; rElbow = [bw + 0.10, -0.28, 0.05]; }
    if (doll.pose === 'jump') { rHand = [bw + 0.30, -0.82, 0]; lHand = [-bw - 0.30, -0.82, 0]; }

    // --- LEGS FIRST (behind torso) ---
    const legSpread = doll.pose === 'dance' ? 0.16 : 0.10;
    line([-bw + 0.04, hipY, 0], [-legSpread, kneeY, 0], WIRE, 1.2); line([bw - 0.04, hipY, 0], [legSpread, kneeY, 0], WIRE, 1.2);
    line([-legSpread, kneeY, 0], [-legSpread, footY, 0], WIRE, 1.2); line([legSpread, kneeY, 0], [legSpread, footY, 0], WIRE, 1.2);
    // Legs solid — SKIN, not black / white split
    fillRect3D([-bw + 0.04, hipY, 0.01], [-legSpread + 0.05, kneeY, 0.01], SKIN);
    fillRect3D([bw - 0.04, hipY, 0.01], [legSpread - 0.05, kneeY, 0.01], SKIN);
    // Bottoms overlay if chosen — covers legs, not torso
    if (doll.bottom !== 'Wireframe Only') {
      fillRect3D([-bw + 0.03, hipY - 0.02, 0.02], [bw - 0.03, kneeY + 0.10, 0.02], doll.bottomColor);
      const [bx, by] = proj(0, (hipY + kneeY) / 2, 0.03); ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(doll.bottom.toUpperCase(), bx, by);
    }
    // Feet — SKIN
    fillEllipse([-legSpread, footY + 0.03, 0.05], 0.06, 0.035, SKIN, WIRE);
    fillEllipse([legSpread, footY + 0.03, 0.05], 0.06, 0.035, SKIN, WIRE);

    // --- ARMS (behind torso slightly) ---
    line([-bw, shoulderY, 0], lElbow, WIRE); line([bw, shoulderY, 0], rElbow, WIRE);
    line(lElbow, lHand, WIRE); line(rElbow, rHand, WIRE);
    // Arms solid — SKIN
    fillEllipse(lElbow, 0.045, 0.045, SKIN, WIRE); fillEllipse(rElbow, 0.045, 0.045, SKIN, WIRE);
    fillEllipse(lHand, 0.055, 0.06, SKIN, WIRE); fillEllipse(rHand, 0.055, 0.06, SKIN, WIRE);

    // --- TORSO — CAPPED SIZE, CENTERED, NEVER COVERS HEAD ---
    // Torso as rounded rect in 3D: 4 corners
    const tTop = shoulderY, tBot = hipY + 0.02;
    fillRect3D([-bw, tTop, 0.01], [bw, tBot, 0.01], doll.top === 'Wireframe Only' ? SKIN : doll.topColor);
    // Torso outline + mesh
    line([-bw, tTop, 0], [bw, tTop, 0], WIRE); line([-bw, tBot, 0], [bw, tBot, 0], WIRE);
    line([-bw, tTop, 0], [-bw, tBot, 0], WIRE); line([bw, tTop, 0], [bw, tBot, 0], WIRE);
    for (let i = 1; i < 4; i++) { const y = tTop + (tBot - tTop) * (i / 4); line([-bw, y, 0], [bw, y, 0], WIRE, 0.6); }
    if (doll.top !== 'Wireframe Only') {
      const [tx, ty] = proj(0, (tTop + tBot) / 2, 0.02); ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(doll.top.toUpperCase(), tx, ty);
    }

    // --- NECK — SKIN, connects torso to head ---
    fillRect3D([-0.06, tTop - 0.08, 0], [0.06, tTop + 0.01, 0], SKIN);
    line([-0.06, tTop - 0.08, 0], [-0.06, tTop, 0], WIRE); line([0.06, tTop - 0.08, 0], [0.06, tTop, 0], WIRE);

    // --- HEAD — SINGLE SKIN, CENTERED, ABOVE TORSO ---
    fillEllipse([0, headCenterY, 0], headR, headR * 1.18, SKIN, WIRE);
    // Head mesh lines — subtle
    line([0, headCenterY - headR * 1.18, 0], [0, headCenterY + headR * 1.18, 0], WIRE, 0.5);
    line([-headR * 0.75, headCenterY, 0], [headR * 0.75, headCenterY, 0], WIRE, 0.5);
    // Eyes — BOTH same eye color, symmetric, on FRONT (z positive)
    const eyeY = headCenterY - 0.02;
    fillEllipse([-headR * 0.38, eyeY, headR * 0.9], 0.055 * doll.eyeSize, 0.07 * doll.eyeSize, doll.eyeColor, WIRE);
    fillEllipse([headR * 0.38, eyeY, headR * 0.9], 0.055 * doll.eyeSize, 0.07 * doll.eyeSize, doll.eyeColor, WIRE);
    // Eye highlights
    const [ex1, ey1] = proj(-headR * 0.38, eyeY, headR * 0.95); const [ex2, ey2] = proj(headR * 0.38, eyeY, headR * 0.95);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex1 + 2, ey1 - 2, 2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(ex2 + 2, ey2 - 2, 2, 0, Math.PI * 2); ctx.fill();
    // Brows + mouth — simple, symmetric
    line([-headR * 0.55, eyeY - 0.11, headR * 0.9], [-headR * 0.15, eyeY - 0.12, headR * 0.9], WIRE, 1.2);
    line([headR * 0.15, eyeY - 0.12, headR * 0.9], [headR * 0.55, eyeY - 0.11, headR * 0.9], WIRE, 1.2);
    line([-0.05, headCenterY + 0.09, headR * 0.85], [0.05, headCenterY + 0.09, headR * 0.85], WIRE, 1.2);

    // --- HAIR — FOLLOWS HEAD — Drawn as cap ON head, same center, rotates with head ---
    if (doll.hairStyle !== 'Bald') {
      const hairTopY = headCenterY - headR * 1.15;
      const [hx, hy] = proj(0, hairTopY, 0);
      const hr = headR * s * 1.02;
      ctx.beginPath(); ctx.arc(hx, hy + hr * 0.25, hr, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = doll.hairColor; ctx.globalAlpha = doll.viewMode === 'wire' ? 0.35 : 0.98; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = WIRE; ctx.lineWidth = 1; ctx.stroke();
      // Style details — all anchored to head center, so they move with head
      if (doll.hairStyle === 'Mohawk') { ctx.fillStyle = doll.hairColor; ctx.fillRect(hx - 7, hy - 28, 14, 26); }
      if (doll.hairStyle === 'Bun') { ctx.beginPath(); ctx.arc(hx, hy - 14, 13, 0, Math.PI * 2); ctx.fillStyle = doll.hairColor; ctx.fill(); }
      if (doll.hairStyle === 'Ponytail') { ctx.fillStyle = doll.hairColor; const len = doll.hairLen === 0 ? 18 : doll.hairLen === 1 ? 32 : 48; ctx.fillRect(hx + hr * 0.7, hy + 6, 9, len); }
      if (['Braids', 'Locs', 'Curly', 'Coily', 'Wavy', 'Straight'].includes(doll.hairStyle)) {
        const count = doll.hairStyle === 'Braids' || doll.hairStyle === 'Locs' ? 5 : 3;
        const len = doll.hairLen === 0 ? 12 : doll.hairLen === 1 ? 22 : 38;
        for (let i = 0; i < count; i++) {
          const ox = hx - hr * 0.7 + (i * hr * 1.4) / Math.max(1, count - 1);
          ctx.fillStyle = doll.hairColor; ctx.fillRect(ox - 3, hy + 4, 6, len);
        }
      }
    }

    // Labels — bottom, never overlapping doll
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.font = '700 11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`FRONT VIEW • Drag to rotate • ${doll.skinName} • ${doll.hairStyle}`, 12, 20);
    ctx.fillText(`${doll.top} / ${doll.bottom} • ${doll.pose.toUpperCase()}`, 12, H - 12);
  }, [doll, rotY, rotX, zoom]);

  useEffect(() => { draw(); }, [draw]);
  useEffect(() => { if (!autoSpin) return; const id = setInterval(() => setRotY(r => r + 0.03), 60); return () => clearInterval(id); }, [autoSpin]);

  const onDown = (e: React.PointerEvent) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); setDrag({ x: e.clientX, y: e.clientY }); };
  const onMove = (e: React.PointerEvent) => { if (!drag) return; setRotY(r => r + (e.clientX - drag.x) * 0.01); setRotX(r => Math.max(-0.5, Math.min(0.5, r + (e.clientY - drag.y) * 0.005))); setDrag({ x: e.clientX, y: e.clientY }); };
  const onUp = () => setDrag(null);
  const resetCamera = () => { setRotY(0); setRotX(0); setZoom(1); show('📷 Camera reset — Front, centered, full body'); };

  const exportJPEG = () => {
    const cv = canvasRef.current; if (!cv) return;
    const a = document.createElement('a'); a.download = `pacindoll-${doll.skinName}-${doll.pose}.jpg`; a.href = cv.toDataURL('image/jpeg', 0.92); a.click(); show('📸 Exported JPEG');
  };
  const savePerson = () => { const n = prompt('Name this person:', `Person ${saved.length + 1}`); if (!n) return; setSaved(s => [...s, { name: n, doll: { ...doll } }]); show(`💾 Saved — ${n}`); };
  const resetAll = () => { if (!confirm('Reset to clean wireframe?')) return; setDoll(BASE); resetCamera(); show('✨ Reset to clean wireframe'); };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', background: '#0A1230', color: '#fff', minHeight: '100vh', paddingBottom: 110, fontFamily: 'inherit' }}>
      <div style={{ background: '#FF7A00', color: '#000', padding: '12px 14px', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><div style={{ fontSize: 11, letterSpacing: 2, fontWeight: 900 }}>PACINDOLL • V3 REVAMP</div><div style={{ fontSize: 20, fontWeight: 900 }}>🧍 PacinDoll — Make A Person</div></div>
          <span style={{ fontSize: 28 }}>🐲</span>
        </div>
        <p style={{ fontSize: 12, margin: '6px 0 0' }}>Clean wireframe. One skin. Front view. No robot joints. No split colors. No giant torso.</p>
        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
          <button onClick={exportJPEG} style={{ ...topBtn, background: '#000', color: '#fff' }}>📸 Export JPEG</button>
          <button onClick={savePerson} style={topBtn}>💾 Save Person</button>
          <button onClick={resetCamera} style={topBtn}>📷 Reset Camera</button>
          <button onClick={resetAll} style={{ ...topBtn, background: '#FF3B30', color: '#fff' }}>🧼 Reset All</button>
        </div>
      </div>

      {/* STAGE — Always shows FULL body, centered */}
      <div style={{ padding: '12px 12px 0' }}>
        <div style={{ background: '#111C44', borderRadius: 20, padding: 10, border: '1px solid #1E2A5A' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <b>🎭 3D Stage — Full Body, Facing You</b>
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => { setRotY(0); setRotX(0); }} style={miniBtn}>Front</button>
              <button onClick={() => setRotY(Math.PI / 2)} style={miniBtn}>Side</button>
              <button onClick={() => setRotY(Math.PI)} style={miniBtn}>Back</button>
              <button onClick={() => setAutoSpin(!autoSpin)} style={{ ...miniBtn, background: autoSpin ? '#FF7A00' : '#1E2A5A', color: autoSpin ? '#000' : '#fff' }}>{autoSpin ? '⏸️ Stop' : '🔄 Spin'}</button>
            </div>
          </div>
          <canvas ref={canvasRef} width={720} height={640} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} style={{ width: '100%', height: 'auto', borderRadius: 14, touchAction: 'none', cursor: 'grab', marginTop: 8, display: 'block' }} />
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 8 }}><span style={{ fontSize: 12, fontWeight: 800 }}>Zoom</span><input type="range" min={0.7} max={1.3} step={0.05} value={zoom} onChange={e => setZoom(Number(e.target.value))} style={{ flex: 1 }} /><b>{Math.round(zoom * 100)}%</b><button onClick={resetCamera} style={miniBtn}>Center Doll</button></div>
          <p style={{ fontSize: 11, color: '#AAB', margin: '6px 0 0' }}>If doll ever looks cut off, tap <b>Center Doll</b>. It returns to Front, full body.</p>
        </div>
      </div>

      {/* BODY — Human sliders only */}
      <Section title="🧍 Body — Human Sliders (No Robot Joints)" open={openBody} set={setOpenBody}>
        <Slider label={`Height — ${Math.round(doll.height * 100)}%`} val={doll.height} min={0.9} max={1.1} step={0.01} onChange={v => set({ height: v })} />
        <Slider label={`Build — ${doll.build < 0.33 ? 'Slim' : doll.build < 0.66 ? 'Medium' : 'Broad'}`} val={doll.build} min={0} max={1} step={0.01} onChange={v => set({ build: v })} />
        <Slider label={`Head Size — ${Math.round(doll.headSize * 100)}%`} val={doll.headSize} min={0.9} max={1.15} step={0.01} onChange={v => set({ headSize: v })} />
        <Slider label={`Torso — ${Math.round(doll.torsoLen * 100)}%`} val={doll.torsoLen} min={0.9} max={1.1} step={0.01} onChange={v => set({ torsoLen: v })} />
        <Slider label={`Legs — ${Math.round(doll.legLen * 100)}%`} val={doll.legLen} min={0.9} max={1.1} step={0.01} onChange={v => set({ legLen: v })} />
        <Slider label={`Arms — ${Math.round(doll.armLen * 100)}%`} val={doll.armLen} min={0.9} max={1.1} step={0.01} onChange={v => set({ armLen: v })} />
        <p style={{ fontSize: 11, color: '#AAB' }}>Ranges are locked so proportions can never break. No RHipZ / RKnee / RAnkle.</p>
      </Section>

      <Section title="👤 Face + Skin — One Skin Everywhere" open={openFace} set={setOpenFace}>
        <b style={{ fontSize: 13 }}>Skin — Pick one, it applies to head, arms, hands, legs, feet.</b>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{SKINS.map(s => <button key={s.name} onClick={() => set({ skin: s.c, skinName: s.name })} style={{ width: 38, height: 38, background: s.c, border: doll.skin === s.c ? '3px solid #FF7A00' : '1px solid #555', borderRadius: 999 }} title={s.name} />)}</div>
        <div style={{ fontSize: 12, color: '#AAB', marginTop: 4 }}>Now: {doll.skinName} • All body parts = {doll.skinName}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 10, alignItems: 'center' }}><span style={{ fontSize: 12 }}>Eyes:</span>{['#5C3A1A', '#2E4A2E', '#2563EB', '#111111', '#8B5CF6'].map(c => <button key={c} onClick={() => set({ eyeColor: c })} style={{ width: 26, height: 26, background: c, border: doll.eyeColor === c ? '3px solid #FF7A00' : '1px solid #555', borderRadius: 999 }} />)}</div>
        <Slider label={`Eye Size — ${Math.round(doll.eyeSize * 100)}%`} val={doll.eyeSize} min={0.8} max={1.4} step={0.05} onChange={v => set({ eyeSize: v })} />
      </Section>

      <Section title="💇 Hair — Follows Head" open={openHair} set={setOpenHair}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{HAIRS.map(h => <button key={h} onClick={() => set({ hairStyle: h })} style={{ background: doll.hairStyle === h ? '#FF7A00' : '#1E2A5A', color: doll.hairStyle === h ? '#000' : '#fff', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 12, fontWeight: 700 }}>{h}</button>)}</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{HAIR_COLORS.map(c => <button key={c} onClick={() => set({ hairColor: c })} style={{ width: 28, height: 28, background: c, border: doll.hairColor === c ? '3px solid #fff' : '1px solid #555', borderRadius: 999 }} />)}</div>
        <Slider label={`Hair Length — ${doll.hairLen === 0 ? 'Short' : doll.hairLen === 1 ? 'Medium' : 'Long'}`} val={doll.hairLen} min={0} max={2} step={1} onChange={v => set({ hairLen: v })} />
      </Section>

      <Section title="👕 Outfit" open={openOutfit} set={setOpenOutfit}>
        <b style={{ fontSize: 13 }}>Top</b><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{TOPS.map(t => <button key={t} onClick={() => set({ top: t })} style={{ background: doll.top === t ? '#FF7A00' : '#1E2A5A', color: doll.top === t ? '#000' : '#fff', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 12 }}>{t}</button>)}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>{['#FF7A00', '#2563EB', '#FFD60A', '#00C7BE', '#FF3B30', '#111111', '#FFFFFF'].map(c => <button key={c} onClick={() => set({ topColor: c })} style={{ width: 26, height: 26, background: c, border: doll.topColor === c ? '3px solid #fff' : '1px solid #555', borderRadius: 999 }} />)}</div>
        <b style={{ fontSize: 13, display: 'block', marginTop: 12 }}>Bottom</b><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{BOTTOMS.map(b => <button key={b} onClick={() => set({ bottom: b })} style={{ background: doll.bottom === b ? '#FF7A00' : '#1E2A5A', color: doll.bottom === b ? '#000' : '#fff', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 12 }}>{b}</button>)}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>{['#2563EB', '#111111', '#6B4426', '#FF3B30', '#00C7BE'].map(c => <button key={c} onClick={() => set({ bottomColor: c })} style={{ width: 26, height: 26, background: c, border: doll.bottomColor === c ? '3px solid #fff' : '1px solid #555', borderRadius: 999 }} />)}</div>
      </Section>

      <Section title="🕺 Pose" open={openPose} set={setOpenPose}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>{POSES.map(p => <button key={p.id} onClick={() => set({ pose: p.id })} style={{ background: doll.pose === p.id ? '#FF7A00' : '#1E2A5A', color: doll.pose === p.id ? '#000' : '#fff', border: 0, borderRadius: 12, padding: 10, textAlign: 'left' }}><b>{p.label}</b><br /><span style={{ fontSize: 11 }}>{p.desc}</span></button>)}</div>
      </Section>

      <Section title="👁️ View" open={openView} set={setOpenView}>
        <div style={{ display: 'flex', gap: 6 }}>{(['wire', 'solid', 'both'] as const).map(v => <button key={v} onClick={() => set({ viewMode: v })} style={{ flex: 1, background: doll.viewMode === v ? '#FF7A00' : '#1E2A5A', color: doll.viewMode === v ? '#000' : '#fff', border: 0, borderRadius: 999, padding: '10px 0', fontWeight: 800 }}>{v === 'wire' ? '🕸️ Wire' : v === 'solid' ? '🧍 Solid' : '✨ Wire + Solid'}</button>)}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8, alignItems: 'center' }}><span style={{ fontSize: 12 }}>Wire Colour:</span>{['#00C7BE', '#FF7A00', '#FFD60A', '#FFFFFF'].map(c => <button key={c} onClick={() => set({ wireColor: c })} style={{ width: 26, height: 26, background: c, border: doll.wireColor === c ? '3px solid #fff' : '1px solid #555', borderRadius: 999 }} />)}</div>
      </Section>

      <Section title={`💾 Saved People (${saved.length})`} open={openSaved} set={setOpenSaved}>
        {saved.length === 0 ? <p style={{ fontSize: 13, color: '#AAB' }}>No saved people yet.</p> : saved.map((s, i) => <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center', background: '#0A1230', borderRadius: 10, padding: '8px 10px', marginTop: 6 }}><b>{s.name}</b><span style={{ fontSize: 12, color: '#AAB' }}>{s.doll.skinName} • {s.doll.hairStyle}</span><button onClick={() => setDoll({ ...s.doll })} style={miniBtn}>Load</button><button onClick={() => setSaved(saved.filter((_, j) => j !== i))} style={{ ...miniBtn, background: '#FF3B30', color: '#fff' }}>Delete</button></div>)}
      </Section>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#0A1230', padding: '10px 10px max(10px,env(safe-area-inset-bottom))', display: 'flex', gap: 6, zIndex: 60, maxWidth: 760, margin: '0 auto', borderTop: '2px solid #1E2A5A' }}>
        <button onClick={() => setRotY(r => r - 0.6)} style={bottomBtn}>⟲ Left</button>
        <button onClick={() => setRotY(r => r + 0.6)} style={bottomBtn}>Right ⟳</button>
        <button onClick={exportJPEG} style={{ ...bottomBtn, background: '#FF7A00', color: '#000' }}>📸 Export JPEG</button>
        <button onClick={savePerson} style={{ ...bottomBtn, background: '#00C7BE', color: '#000' }}>💾 Save</button>
      </div>
      {toast && <div style={{ position: 'fixed', bottom: 90, left: 16, right: 16, background: '#111', color: '#fff', padding: '12px 14px', borderRadius: 12, zIndex: 90, textAlign: 'center', fontWeight: 700 }}>{toast}</div>}
    </div>
  );
}
function Section({ title, open, set, children }: { title: string; open: boolean; set: (v: boolean) => void; children: React.ReactNode }) {
  return <div style={{ background: '#111C44', margin: '10px 12px 0', borderRadius: 16, border: '1px solid #1E2A5A', overflow: 'hidden' }}>
    <button onClick={() => set(!open)} style={{ width: '100%', background: open ? '#1E2A5A' : '#111C44', color: '#fff', border: 0, padding: '14px 12px', display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 14, textAlign: 'left' }}><span>{title}</span><span>{open ? '▲ Collapse' : '▼ Expand'}</span></button>
    {open && <div style={{ padding: 12 }}>{children}</div>}
  </div>;
}
function Slider({ label, val, min, max, step, onChange }: { label: string; val: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginTop: 10 }}>{label}<input type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%' }} /></label>;
}
const topBtn: React.CSSProperties = { background: '#fff', color: '#111', border: 0, borderRadius: 999, padding: '10px 12px', fontWeight: 800, fontSize: 13 };
const miniBtn: React.CSSProperties = { background: '#1E2A5A', color: '#fff', border: 0, borderRadius: 999, padding: '8px 10px', fontWeight: 800, fontSize: 12 };
const bottomBtn: React.CSSProperties = { flex: 1, background: '#1E2A5A', color: '#fff', border: 0, borderRadius: 999, padding: '13px 0', fontWeight: 800, fontSize: 13 };