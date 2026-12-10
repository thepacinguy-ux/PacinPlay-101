// PacinPeople.tsx — MAKEUP PRACTICE — REBUILT — ONE FILE — Paste & Replace Old
import { pacinConfirm } from "@/components/PacinModal";
// Emulates pro practice mannequin: realistic head, blush, liner, gloss. No old code.
import React, { useState, useMemo } from 'react';
import { Link } from 'wouter';
import { PACINPEOPLE_LOGO } from '@/const';

type Skin = { name: string; base: string; shadow: string; highlight: string };
const SKINS: Skin[] = [
  { name: 'Porcelain', base: '#FFE8D6', shadow: '#E8C4A8', highlight: '#FFF5EC' },
  { name: 'Fair', base: '#F5D5B8', shadow: '#D9AE85', highlight: '#FFEEDD' },
  { name: 'Light Medium', base: '#E8BE92', shadow: '#C89A6B', highlight: '#F8DDBE' },
  { name: 'Medium', base: '#C99A6E', shadow: '#A67C4E', highlight: '#E2B98F' },
  { name: 'Tan', base: '#A97A4E', shadow: '#8A5E35', highlight: '#C89A6B' },
  { name: 'Deep', base: '#7A4E2A', shadow: '#5E3A1C', highlight: '#9A6B3A' },
  { name: 'Rich Deep', base: '#4A2E18', shadow: '#33200F', highlight: '#6B4426' },
  { name: 'Ebony', base: '#2E1A0E', shadow: '#1F1109', highlight: '#4A2E1A' },
];
const UNDERTONES = ['Cool — Pink', 'Neutral', 'Warm — Golden', 'Olive'];
const TEXTURES = ['Smooth', 'Natural Pores', 'Freckles', 'Glow'];
const HAIRS = [
  { id: 'straight', label: 'Straight', desc: 'Sleek, straight fall' },
  { id: 'wavy', label: 'Wavy', desc: 'Soft waves' },
  { id: 'curly', label: 'Curly', desc: 'Bouncy curls' },
  { id: 'coily', label: 'Coily', desc: 'Tight coils, volume' },
  { id: 'braids', label: 'Braids', desc: 'Box Braids + Cornrows' },
  { id: 'locs', label: 'Locs', desc: 'Long locs' },
  { id: 'updo', label: 'Updos', desc: 'Bun + Ponytail' },
];
const HAIR_COLORS = ['#111111', '#3B2416', '#6B4426', '#A67C4E', '#C9A86A', '#D94F30', '#E8B4B8', '#8B5CF6', '#2563EB', '#FFD60A'];
const EYE_COLORS = ['#5C3A1A', '#2E4A2E', '#2563EB', '#7A9AC4', '#111111', '#8B5CF6'];
const MAKEUP = [
  { id: 'foundation', label: 'Foundation', colors: ['#FFE8D6', '#F5D5B8', '#E8BE92', '#C99A6E', '#A97A4E', '#7A4E2A', '#2E1A0E'], hint: 'Even skin. Blend edges.' },
  { id: 'concealer', label: 'Concealer', colors: ['#FFF5EC', '#FFEEDD', '#F8DDBE', '#E2B98F', '#C89A6B'], hint: 'Under eyes + spots. Tap, don’t drag.' },
  { id: 'blush', label: 'Blush', colors: ['#FF8A8A', '#FF6B8A', '#E85D7A', '#FF9F6B', '#C94F6B'], hint: 'Apples of cheeks. Smile, then blush.' },
  { id: 'contour', label: 'Contour', colors: ['#8A5E35', '#6B4426', '#A67C4E', '#5E3A1C'], hint: 'Hollows of cheeks, jaw. Blend up.' },
  { id: 'eyeshadow', label: 'Eyeshadow', colors: ['#E8B4B8', '#C9A86A', '#8B5CF6', '#2563EB', '#2BB5A0', '#FF7A00', '#111111', '#FFD60A'], hint: 'Lid first, crease darker.' },
  { id: 'liner', label: 'Liner', colors: ['#111111', '#3B2416', '#2563EB', '#FF3B30', '#8B5CF6'], hint: 'Graphic liner: thin wing. 2026 trend.' },
  { id: 'mascara', label: 'Mascara', colors: ['#111111', '#3B2416'], hint: 'Wiggle at root, pull up.' },
  { id: 'brows', label: 'Brows', colors: ['#111111', '#3B2416', '#6B4426', '#8B5CF6'], hint: 'Feather strokes. Follow natural shape.' },
  { id: 'lipstick', label: 'Lipstick', colors: ['#8E1F2F', '#C94F6B', '#FF3B30', '#FF8A8A', '#A67C4E', '#111111', '#8B5CF6'], hint: 'Line edge, fill center. Blurred lip: dab + blur.' },
  { id: 'gloss', label: 'Gloss', colors: ['#FFD6D6', '#FFB6C1', '#FFD60A', '#FFFFFF'], hint: 'Center of lip only. Glassy finish.' },
];
const LOOKS = [
  { name: 'No-Makeup Glow', desc: 'Light foundation, blush, gloss', set: { foundation: '#F5D5B8', blush: '#FF8A8A', lipstick: '#FF8A8A', gloss: '#FFD6D6' } },
  { name: 'Bold Glam 2026', desc: 'Graphic liner + bold lip', set: { eyeshadow: '#8B5CF6', liner: '#111111', lipstick: '#8E1F2F', gloss: '#FFD6D6' } },
  { name: 'Graphic Liner', desc: 'Wing + clean skin', set: { liner: '#2563EB', mascara: '#111111', lipstick: '#A67C4E' } },
  { name: 'Blurred Lips', desc: 'Soft edge, dabbed color', set: { blush: '#FF6B8A', lipstick: '#C94F6B', gloss: '#FFB6C1' } },
  { name: 'Expressive Colour', desc: 'Teal + orange, playful', set: { eyeshadow: '#2BB5A0', blush: '#FF9F6B', lipstick: '#FF7A00' } },
];
const TUTORIALS = [
  { title: '1. Foundation — Even Base', steps: ['Pick foundation close to skin tone.', 'Dot forehead, cheeks, chin.', 'Blend outward with sponge. No hard edge at jaw.'] },
  { title: '2. Blush — Natural Flush', steps: ['Smile. Find apple of cheek.', 'Tap blush, blend to temple.', 'Less is more — add slowly.'] },
  { title: '3. Graphic Liner — 2026', steps: ['Thin line along lash line.', 'Flick wing outward.', 'Keep both sides even. Undo is free.'] },
  { title: '4. Blurred Lips', steps: ['Dab lipstick in center.', 'Blur edge with finger / sponge.', 'Add gloss only in center.'] },
];
const CHALLENGES = ['🌈 Use 3 colors you never tried', '✨ Create a look with only blush + gloss', '🎨 Graphic liner in a color, not black', '💋 Blurred lip + no foundation'];

export default function PacinPeople() {
  const [skinIdx, setSkinIdx] = useState(2);
  const [undertone, setUndertone] = useState(1);
  const [texture, setTexture] = useState(TEXTURES[2]);
  const [hair, setHair] = useState('curly');
  const [hairColor, setHairColor] = useState('#3B2416');
  const [hairLen, setHairLen] = useState(1); // 0 short, 1 medium, 2 long
  const [eyeColor, setEyeColor] = useState('#5C3A1A');
  const [faceShape, setFaceShape] = useState('Oval');
  const [makeup, setMakeup] = useState<Record<string, { color: string; intensity: number }>>({});
  const [activeTool, setActiveTool] = useState('blush');
  const [history, setHistory] = useState<Record<string, { color: string; intensity: number }>[]>([]);
  const [before, setBefore] = useState<Record<string, any> | null>(null);
  const [showBefore, setShowBefore] = useState(false);
  const [saved, setSaved] = useState<{ name: string; makeup: any; skin: number }[]>([]);
  const [piercings, setPiercings] = useState<string[]>([]);
  const [tattoo, setTattoo] = useState('none');
  const [tattooPlace, setTattooPlace] = useState('Cheek');
  const [openAvatar, setOpenAvatar] = useState(true);
  const [openHair, setOpenHair] = useState(false);
  const [openMakeup, setOpenMakeup] = useState(true);
  const [openAccess, setOpenAccess] = useState(false);
  const [openLooks, setOpenLooks] = useState(false);
  const [openTutorial, setOpenTutorial] = useState(false);
  const [openTrends, setOpenTrends] = useState(false);
  const [toast, setToast] = useState('');
  const skin = SKINS[skinIdx];

  const apply = (id: string, color: string, intensity = 70) => {
    setHistory(h => [...h, makeup]); setMakeup(m => ({ ...m, [id]: { color, intensity } })); setActiveTool(id);
  };
  const setIntensity = (v: number) => { if (!makeup[activeTool]) return; setMakeup(m => ({ ...m, [activeTool]: { ...m[activeTool], intensity: v } })); };
  const undo = () => { if (!history.length) return; const prev = history[history.length - 1]; setMakeup(prev); setHistory(h => h.slice(0, -1)); show('↩️ Undone'); };
  const resetAll = () => { void pacinConfirm('Reset all makeup? This cannot be undone.', 'Reset this item?').then((accepted) => { if (!accepted) return; setHistory(h => [...h, makeup]); setMakeup({}); setPiercings([]); setTattoo('none'); show('✨ Fresh face — all makeup removed'); }); };
  const saveLook = () => { const n = prompt('Name this look:', `Look ${saved.length + 1}`); if (!n) return; setSaved(s => [...s, { name: n, makeup, skin: skinIdx }]); show(`💾 Saved privately — ${n}`); };
  const show = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2200); };
  const applyLook = (l: typeof LOOKS[0]) => { setHistory(h => [...h, makeup]); const nm: any = {}; Object.entries(l.set).forEach(([k, v]) => nm[k] = { color: v, intensity: 75 }); setMakeup(nm); show(`✨ Applied — ${l.name}`); };
  const takeBefore = () => { setBefore({ makeup: { ...makeup }, skin: skinIdx }); setShowBefore(false); show('📸 Before saved — now try a look, then tap Compare'); };
  const displayedMakeup = showBefore && before ? before.makeup : makeup;

  const hairPath = useMemo(() => {
    if (hair === 'straight') return hairLen === 0 ? 'M 78 78 Q 180 20 282 78 L 282 150 Q 180 110 78 150 Z' : hairLen === 1 ? 'M 68 78 Q 180 10 292 78 L 295 260 Q 180 210 65 260 Z' : 'M 60 78 Q 180 5 300 78 L 305 340 Q 180 280 55 340 Z';
    if (hair === 'wavy') return 'M 70 90 Q 90 40 140 70 Q 180 20 230 70 Q 280 40 290 90 Q 300 180 280 260 Q 180 210 80 260 Q 60 180 70 90 Z';
    if (hair === 'curly') return 'M 60 110 Q 40 40 110 50 Q 130 10 180 30 Q 230 10 250 50 Q 320 40 300 110 Q 320 180 280 240 Q 180 200 80 240 Q 40 180 60 110 Z';
    if (hair === 'coily') return 'M 55 120 Q 30 50 90 45 Q 100 15 150 30 Q 180 5 210 30 Q 260 15 270 45 Q 330 50 305 120 Q 330 190 280 240 Q 180 200 80 240 Q 30 190 55 120 Z';
    if (hair === 'braids') return 'M 65 80 Q 180 10 295 80 L 295 300 L 270 300 L 270 90 L 230 90 L 230 310 L 205 310 L 205 90 L 165 90 L 165 310 L 140 310 L 140 90 L 100 90 L 100 300 L 75 300 Z';
    if (hair === 'locs') return 'M 70 80 Q 180 15 290 80 L 300 320 L 275 320 L 275 110 L 240 110 L 240 330 L 215 330 L 215 110 L 180 110 L 180 330 L 155 330 L 155 110 L 120 110 L 120 320 L 95 320 Z';
    return 'M 85 85 Q 180 20 275 85 Q 280 60 260 55 Q 250 15 180 15 Q 110 15 100 55 Q 80 60 85 85 Z'; // updo bun
  }, [hair, hairLen]);

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', background: '#FFF5F0', color: '#111', minHeight: '100vh', paddingBottom: 110, fontFamily: 'inherit' }}>
      {/* TOP */}
      <div style={{ background: '#0A1230', color: '#fff', padding: '12px 14px', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><div style={{ fontSize: 11, letterSpacing: 2, color: '#FFB6C1', fontWeight: 900 }}>PACINPEOPLE • MAKEUP PRACTICE</div><div style={{ fontSize: 20, fontWeight: 900 }}>💄 Makeup Studio — Risk-Free Play</div></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><img src={PACINPEOPLE_LOGO} alt="PacinPlay" style={{ width: 42, height: 42, objectFit: 'contain', borderRadius: 10, background: '#fff' }} /><Link href="/people" style={{ color: '#fff', fontSize: 11, fontWeight: 800 }}>PacinPeople</Link></div>
        </div>
        <p style={{ fontSize: 12, color: '#CBD', margin: '6px 0 0', lineHeight: 1.5 }}>Makeup is art. Try anything — Undo is free. No look is wrong. Trends are suggestions, not rules.</p>
        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
          <button onClick={undo} disabled={!history.length} style={topBtn}>↩️ Undo</button>
          <button onClick={resetAll} style={{ ...topBtn, background: '#FF3B30', color: '#fff' }}>🧼 Wipe Face</button>
          <button onClick={takeBefore} style={topBtn}>📸 Save Before</button>
          <button onClick={() => setShowBefore(!showBefore)} disabled={!before} style={{ ...topBtn, background: showBefore ? '#FFD60A' : '#fff' }}>{showBefore ? '👁️ Showing BEFORE' : '◐ Compare Before / After'}</button>
          <button onClick={saveLook} style={{ ...topBtn, background: '#FF7A00' }}>💾 Save Look</button>
        </div>
      </div>

      {/* MANNEQUIN — Center, inset, no overlap — like product gallery */}
      <div style={{ padding: '12px 12px 0' }}>
        <div style={{ background: '#fff', borderRadius: 20, padding: 12, border: '1px solid #E8D0C8', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b>🪞 Your Model — {skin.name} • {undertone} • {faceShape}</b><span style={{ fontSize: 12, background: '#FFF0F0', padding: '6px 10px', borderRadius: 999 }}>{HAIRS.find(h => h.id === hair)?.label} • {hairLen === 0 ? 'Short' : hairLen === 1 ? 'Medium' : 'Long'}</span></div>
          {/* SVG FACE — Realistic mannequin, not old flat cartoon */}
          <svg viewBox="0 0 360 420" style={{ width: '100%', maxWidth: 420, display: 'block', margin: '8px auto 0', background: 'linear-gradient(180deg,#FFF5F0,#FDE8E0)', borderRadius: 16 }}>
            {/* Neck + Stand */}
            <rect x="160" y="360" width="40" height="40" fill={skin.shadow} rx="8" />
            <rect x="120" y="398" width="120" height="10" fill="#DDD" rx="5" />
            {/* Hair back */}
            <path d={hairPath} fill={hairColor} opacity="0.95" />
            {/* Face — oval, realistic proportions */}
            <ellipse cx="180" cy="200" rx="112" ry="140" fill={displayedMakeup.foundation ? displayedMakeup.foundation.color : skin.base} opacity={displayedMakeup.foundation ? displayedMakeup.foundation.intensity / 100 * 0.9 + 0.1 : 1} />
            <ellipse cx="180" cy="200" rx="112" ry="140" fill={skin.highlight} opacity="0.12" />
            {/* Contour */}
            {displayedMakeup.contour && <><ellipse cx="92" cy="235" rx="22" ry="28" fill={displayedMakeup.contour.color} opacity={displayedMakeup.contour.intensity / 100 * 0.45} /><ellipse cx="268" cy="235" rx="22" ry="28" fill={displayedMakeup.contour.color} opacity={displayedMakeup.contour.intensity / 100 * 0.45} /></>}
            {/* Freckles / Texture */}
            {(texture === 'Freckles' || texture === 'Natural Pores') && <g fill={skin.shadow} opacity="0.35">{[150, 165, 180, 195, 210].map(x => <circle key={x} cx={x} cy="230" r="1.8" />)}{[145, 215].map(x => <circle key={x} cx={x} cy="215" r="1.5" />)}</g>}
            {/* Concealer under eyes */}
            {displayedMakeup.concealer && <><ellipse cx="132" cy="182" rx="28" ry="14" fill={displayedMakeup.concealer.color} opacity={displayedMakeup.concealer.intensity / 100 * 0.8} /><ellipse cx="228" cy="182" rx="28" ry="14" fill={displayedMakeup.concealer.color} opacity={displayedMakeup.concealer.intensity / 100 * 0.8} /></>}
            {/* Eyeshadow */}
            {displayedMakeup.eyeshadow && <><ellipse cx="132" cy="160" rx="32" ry="16" fill={displayedMakeup.eyeshadow.color} opacity={displayedMakeup.eyeshadow.intensity / 100 * 0.7} /><ellipse cx="228" cy="160" rx="32" ry="16" fill={displayedMakeup.eyeshadow.color} opacity={displayedMakeup.eyeshadow.intensity / 100 * 0.7} /></>}
            {/* Eyes */}
            <ellipse cx="132" cy="168" rx="24" ry="14" fill="#fff" /><ellipse cx="228" cy="168" rx="24" ry="14" fill="#fff" />
            <circle cx="132" cy="168" r="9" fill={eyeColor} /><circle cx="228" cy="168" r="9" fill={eyeColor} /><circle cx="132" cy="168" r="4" fill="#111" /><circle cx="228" cy="168" r="4" fill="#111" /><circle cx="135" cy="165" r="2" fill="#fff" /><circle cx="231" cy="165" r="2" fill="#fff" />
            {/* Liner — graphic wing */}
            {displayedMakeup.liner && <><path d="M 108 168 Q 132 148 158 168" stroke={displayedMakeup.liner.color} strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M 158 168 L 172 158" stroke={displayedMakeup.liner.color} strokeWidth="3" strokeLinecap="round" /><path d="M 202 168 Q 228 148 252 168" stroke={displayedMakeup.liner.color} strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M 202 168 L 188 158" stroke={displayedMakeup.liner.color} strokeWidth="3" strokeLinecap="round" /></>}
            {/* Mascara lashes */}
            {displayedMakeup.mascara && <g stroke={displayedMakeup.mascara.color} strokeWidth="1.8" strokeLinecap="round"><path d="M 118 158 L 114 146" /><path d="M 132 154 L 132 142" /><path d="M 146 158 L 150 146" /><path d="M 214 158 L 210 146" /><path d="M 228 154 L 228 142" /><path d="M 242 158 L 246 146" /></g>}
            {/* Brows */}
            {displayedMakeup.brows ? <><path d="M 104 138 Q 132 122 160 136" stroke={displayedMakeup.brows.color} strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M 200 136 Q 228 122 256 138" stroke={displayedMakeup.brows.color} strokeWidth="5" fill="none" strokeLinecap="round" /></> : <><path d="M 106 138 Q 132 126 158 136" stroke={hairColor} strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.7" /><path d="M 202 136 Q 228 126 254 138" stroke={hairColor} strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.7" /></>}
            {/* Nose */}
            <path d="M 180 190 Q 172 230 180 235 Q 188 230 180 190" fill={skin.shadow} opacity="0.25" />
            {/* Blush */}
            {displayedMakeup.blush && <><ellipse cx="98" cy="245" rx="26" ry="16" fill={displayedMakeup.blush.color} opacity={displayedMakeup.blush.intensity / 100 * 0.65} /><ellipse cx="262" cy="245" rx="26" ry="16" fill={displayedMakeup.blush.color} opacity={displayedMakeup.blush.intensity / 100 * 0.65} /></>}
            {/* Tattoo */}
            {tattoo !== 'none' && <g transform={`translate(${tattooPlace === 'Cheek' ? '82 255' : tattooPlace === 'Forehead' ? '165 105' : '245 255'})`}><text fontSize="18">{tattoo === 'star' ? '⭐' : tattoo === 'flower' ? '🌸' : tattoo === 'butterfly' ? '🦋' : tattoo === 'heart' ? '💖' : '✦'}</text></g>}
            {/* Piercings */}
            {piercings.includes('nostril') && <circle cx="198" cy="232" r="3" fill="#FFD60A" stroke="#111" />}
            {piercings.includes('septum') && <circle cx="180" cy="242" r="4" fill="none" stroke="#FFD60A" strokeWidth="2" />}
            {piercings.includes('eyebrow') && <circle cx="245" cy="132" r="3" fill="#FFD60A" stroke="#111" />}
            {piercings.includes('lip') && <circle cx="180" cy="295" r="3" fill="#FFD60A" stroke="#111" />}
            {piercings.includes('ear-stud') && <><circle cx="72" cy="210" r="4" fill="#FFD60A" /><circle cx="288" cy="210" r="4" fill="#FFD60A" /></>}
            {piercings.includes('ear-hoop') && <><circle cx="72" cy="225" r="8" fill="none" stroke="#FFD60A" strokeWidth="2.5" /><circle cx="288" cy="225" r="8" fill="none" stroke="#FFD60A" strokeWidth="2.5" /></>}
            {/* Lips — lipstick + gloss */}
            <path d="M 138 278 Q 180 258 222 278 Q 210 305 180 308 Q 150 305 138 278 Z" fill={displayedMakeup.lipstick ? displayedMakeup.lipstick.color : '#D9A08F'} opacity={displayedMakeup.lipstick ? displayedMakeup.lipstick.intensity / 100 * 0.95 + 0.05 : 0.9} />
            {displayedMakeup.gloss && <ellipse cx="180" cy="282" rx="28" ry="8" fill="#fff" opacity={displayedMakeup.gloss.intensity / 100 * 0.5} />}
            <path d="M 138 278 Q 180 268 222 278" stroke="#111" strokeWidth="1" fill="none" opacity="0.15" />
            {/* Hair front fringe */}
            <path d={hairPath} fill={hairColor} opacity="0.95" clipPath="none" transform="translate(0,-6)" style={{ clipPath: 'inset(0 0 72% 0)' }} />
            {/* Updo bun detail */}
            {hair === 'updo' && <circle cx="180" cy="28" r="22" fill={hairColor} />}
            {hair === 'updo' && <text x="180" y="34" textAnchor="middle" fontSize="11" fill="#fff">BUN</text>}
          </svg>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 }}>
            <span style={{ fontSize: 12, background: '#FFF0F0', padding: '6px 10px', borderRadius: 999 }}>Active: <b>{MAKEUP.find(m => m.id === activeTool)?.label}</b> — {MAKEUP.find(m => m.id === activeTool)?.hint}</span>
            {showBefore && <span style={{ fontSize: 12, background: '#FFD60A', padding: '6px 10px', borderRadius: 999, fontWeight: 800 }}>Showing BEFORE — Tap Compare again to see After</span>}
          </div>
          {/* Intensity for active tool */}
          {makeup[activeTool] && <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginTop: 10 }}>Intensity — {MAKEUP.find(m => m.id === activeTool)?.label}: {makeup[activeTool].intensity}%<input type="range" min={10} max={100} value={makeup[activeTool].intensity} onChange={e => setIntensity(Number(e.target.value))} style={{ width: '100%' }} /></label>}
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>{CHALLENGES.map(c => <button key={c} onClick={() => show(`🎯 Challenge: ${c}`)} style={{ background: '#FFF0F0', border: '1px solid #E8D0C8', borderRadius: 999, padding: '8px 10px', fontSize: 12 }}>{c}</button>)}</div>
        </div>
      </div>

      {/* AVATAR — Collapsible */}
      <Section title="👤 Avatar — Skin, Face, Eyes" open={openAvatar} set={setOpenAvatar}>
        <b style={{ fontSize: 13 }}>Skin Tone — No default. Pick what matches you.</b>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{SKINS.map((s, i) => <button key={s.name} onClick={() => setSkinIdx(i)} style={{ width: 36, height: 36, background: s.base, border: skinIdx === i ? '3px solid #FF7A00' : '1px solid #999', borderRadius: 999 }} title={s.name} />)}</div>
        <div style={{ fontSize: 12, marginTop: 4 }}>{skin.name} • Undertone: {UNDERTONES[undertone]} • Texture: {texture}</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>{UNDERTONES.map((u, i) => <button key={u} onClick={() => setUndertone(i)} style={{ background: undertone === i ? '#0A1230' : '#EEE', color: undertone === i ? '#fff' : '#111', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 12, fontWeight: 700 }}>{u}</button>)}</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{TEXTURES.map(t => <button key={t} onClick={() => setTexture(t)} style={{ background: texture === t ? '#0A1230' : '#EEE', color: texture === t ? '#fff' : '#111', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 12, fontWeight: 700 }}>{t}</button>)}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 10 }}><span style={{ fontSize: 12, fontWeight: 700 }}>Face:</span>{['Oval', 'Round', 'Square', 'Heart'].map(f => <button key={f} onClick={() => setFaceShape(f)} style={{ background: faceShape === f ? '#0A1230' : '#EEE', color: faceShape === f ? '#fff' : '#111', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 12 }}>{f}</button>)}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8, alignItems: 'center' }}><span style={{ fontSize: 12, fontWeight: 700 }}>Eyes:</span>{EYE_COLORS.map(c => <button key={c} onClick={() => setEyeColor(c)} style={{ width: 26, height: 26, background: c, border: eyeColor === c ? '3px solid #FF7A00' : '1px solid #999', borderRadius: 999 }} />)}</div>
      </Section>

      {/* HAIR — Collapsible — 7 Styles */}
      <Section title="💇 Hair — 7 Styles • Length • Colour" open={openHair} set={setOpenHair}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>{HAIRS.map(h => <button key={h.id} onClick={() => setHair(h.id)} style={{ background: hair === h.id ? '#0A1230' : '#EEE', color: hair === h.id ? '#fff' : '#111', border: 0, borderRadius: 12, padding: 10, textAlign: 'left' }}><b style={{ fontSize: 13 }}>{h.label}</b><br /><span style={{ fontSize: 11, opacity: 0.7 }}>{h.desc}</span></button>)}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 10 }}><button onClick={() => setHairLen(0)} style={hairBtn(hairLen === 0)}>Short</button><button onClick={() => setHairLen(1)} style={hairBtn(hairLen === 1)}>Medium</button><button onClick={() => setHairLen(2)} style={hairBtn(hairLen === 2)}>Long</button></div>
        <p style={{ fontSize: 11, color: '#666', margin: '6px 0' }}>Braids, Locs, Coily styles are presented respectfully — as protective + cultural styles, not costumes. Try length + colour on each.</p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{HAIR_COLORS.map(c => <button key={c} onClick={() => setHairColor(c)} style={{ width: 28, height: 28, background: c, border: hairColor === c ? '3px solid #FF7A00' : '1px solid #999', borderRadius: 999 }} />)}</div>
      </Section>

      {/* MAKEUP — Collapsible Palette */}
      <Section title="🎨 Makeup — Tap a Tool, Pick a Colour" open={openMakeup} set={setOpenMakeup}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 6 }}>{MAKEUP.map(m => <button key={m.id} onClick={() => setActiveTool(m.id)} style={{ background: activeTool === m.id ? '#FF7A00' : '#EEE', color: activeTool === m.id ? '#000' : '#111', border: 0, borderRadius: 12, padding: '10px 0', fontWeight: 800, fontSize: 12 }}>{m.label}<br /><span style={{ fontSize: 10, fontWeight: 400 }}>{makeup[m.id] ? '● Applied' : '○'}</span></button>)}</div>
        <div style={{ background: '#FFF0F0', borderRadius: 12, padding: 12, marginTop: 10 }}>
          <b>{MAKEUP.find(m => m.id === activeTool)?.label}</b> — <span style={{ fontSize: 13 }}>{MAKEUP.find(m => m.id === activeTool)?.hint}</span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{MAKEUP.find(m => m.id === activeTool)?.colors.map(c => <button key={c} onClick={() => apply(activeTool, c, makeup[activeTool]?.intensity || 70)} style={{ width: 34, height: 34, background: c, border: makeup[activeTool]?.color === c ? '3px solid #111' : '1px solid #999', borderRadius: 999 }} />)}</div>
          {makeup[activeTool] && <div style={{ display: 'flex', gap: 6, marginTop: 8 }}><button onClick={() => { const nm = { ...makeup }; delete nm[activeTool]; setMakeup(nm); }} style={miniBtn}>Remove {MAKEUP.find(m => m.id === activeTool)?.label}</button><span style={{ fontSize: 12, alignSelf: 'center' }}>Intensity: {makeup[activeTool].intensity}% — drag slider above face</span></div>}
        </div>
        <p style={{ fontSize: 12, color: '#666' }}>Layering order is automatic: Foundation → Concealer → Blush / Contour → Eyes → Lips → Gloss. You don’t need to layer in order — app does it.</p>
      </Section>

      {/* ACCESSORIES — Piercings + Tattoos */}
      <Section title="✨ Accessories — Piercings + Tattoos (Optional)" open={openAccess} set={setOpenAccess}>
        <b style={{ fontSize: 13 }}>Piercings — Tap to add / remove</b>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{['ear-stud', 'ear-hoop', 'ear-cuff', 'nostril', 'septum', 'eyebrow', 'lip'].map(p => <button key={p} onClick={() => setPiercings(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])} style={{ background: piercings.includes(p) ? '#FFD60A' : '#EEE', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 12, fontWeight: 700 }}>{piercings.includes(p) ? '✓ ' : ''}{p.replace('-', ' ')}</button>)}</div>
        <b style={{ fontSize: 13, display: 'block', marginTop: 12 }}>Tattoos — Virtual only, wash off with Wipe Face</b>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{['none', 'star', 'flower', 'butterfly', 'heart', 'sparkle'].map(t => <button key={t} onClick={() => setTattoo(t)} style={{ background: tattoo === t ? '#0A1230' : '#EEE', color: tattoo === t ? '#fff' : '#111', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 12 }}>{t === 'none' ? 'No Tattoo' : t}</button>)}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>{['Cheek', 'Forehead', 'Other Cheek'].map(pl => <button key={pl} onClick={() => setTattooPlace(pl)} style={{ background: tattooPlace === pl ? '#FF7A00' : '#EEE', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 12, fontWeight: 700 }}>{pl}</button>)}</div>
        <p style={{ fontSize: 11, color: '#666' }}>Sleeves are in the full studio — this face view shows small motifs + decorative designs. No real piercing / tattoo — all virtual practice.</p>
      </Section>

      {/* LOOKS + TUTORIALS + TRENDS */}
      <Section title="💾 Saved Looks + Quick Looks" open={openLooks} set={setOpenLooks}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{LOOKS.map(l => <button key={l.name} onClick={() => applyLook(l)} style={{ background: '#fff', border: '1px solid #E8D0C8', borderRadius: 12, padding: 10, textAlign: 'left', flex: '1 1 45%' }}><b style={{ fontSize: 13 }}>{l.name}</b><br /><span style={{ fontSize: 11, color: '#666' }}>{l.desc}</span></button>)}</div>
        <div style={{ marginTop: 10 }}><b style={{ fontSize: 13 }}>Your Saved Looks ({saved.length}) — Private</b>{saved.length === 0 ? <p style={{ fontSize: 12, color: '#666' }}>No saved looks yet. Make a look, tap Save Look.</p> : saved.map((s, i) => <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center', background: '#FFF', borderRadius: 10, padding: '8px 10px', marginTop: 6 }}><span style={{ fontWeight: 800 }}>{s.name}</span><button onClick={() => { setMakeup(s.makeup); setSkinIdx(s.skin); }} style={miniBtn}>Load</button><button onClick={() => setSaved(saved.filter((_, j) => j !== i))} style={{ ...miniBtn, background: '#FFEAEA' }}>Delete</button></div>)}</div>
      </Section>
      <Section title="📖 Tutorials — Step by Step" open={openTutorial} set={setOpenTutorial}>
        {TUTORIALS.map(t => <div key={t.title} style={{ background: '#FFF', borderRadius: 12, padding: 12, marginBottom: 8 }}><b>{t.title}</b><ol style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13, lineHeight: 1.6 }}>{t.steps.map(s => <li key={s}>{s}</li>)}</ol></div>)}
      </Section>
      <Section title="🔥 Trends 2026 — Suggestions, Not Rules" open={openTrends} set={setOpenTrends}>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.7 }}><li><b>Expressive colour + texture:</b> Teal, purple, orange — play.</li><li><b>Modern bold glam:</b> Strong eye OR strong lip, not both.</li><li><b>Graphic liner:</b> Wing, floating crease, coloured liner.</li><li><b>Blurred lips:</b> Soft edge, gloss in center.</li><li><b>Your style first:</b> If you love it, it’s right.</li></ul>
      </Section>

      {/* BOTTOM BAR */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#0A1230', padding: '10px 10px max(10px,env(safe-area-inset-bottom))', display: 'flex', gap: 6, zIndex: 60, maxWidth: 760, margin: '0 auto' }}>
        <button onClick={undo} style={bottomBtn}>↩️ Undo</button>
        <button onClick={resetAll} style={{ ...bottomBtn, background: '#FF3B30' }}>🧼 Wipe</button>
        <button onClick={() => setShowBefore(!showBefore)} style={{ ...bottomBtn, background: '#FFD60A', color: '#000' }}>◐ Before / After</button>
        <button onClick={saveLook} style={{ ...bottomBtn, background: '#FF7A00', color: '#000' }}>💾 Save</button>
      </div>
      {toast && <div style={{ position: 'fixed', bottom: 90, left: 16, right: 16, background: '#111', color: '#fff', padding: '12px 14px', borderRadius: 12, zIndex: 90, textAlign: 'center', fontWeight: 700 }}>{toast}</div>}
    </div>
  );
}
function Section({ title, open, set, children }: { title: string; open: boolean; set: (v: boolean) => void; children: React.ReactNode }) {
  return <div style={{ background: '#fff', margin: '10px 12px 0', borderRadius: 16, border: '1px solid #E8D0C8', overflow: 'hidden' }}>
    <button onClick={() => set(!open)} style={{ width: '100%', background: open ? '#0A1230' : '#fff', color: open ? '#fff' : '#111', border: 0, padding: '14px 12px', display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 14, textAlign: 'left' }}><span>{title}</span><span>{open ? '▲ Collapse' : '▼ Expand'}</span></button>
    {open && <div style={{ padding: 12 }}>{children}</div>}
  </div>;
}
const topBtn: React.CSSProperties = { background: '#fff', color: '#111', border: 0, borderRadius: 999, padding: '10px 12px', fontWeight: 800, fontSize: 13 };
const bottomBtn: React.CSSProperties = { flex: 1, background: '#1E2A5A', color: '#fff', border: 0, borderRadius: 999, padding: '13px 0', fontWeight: 800, fontSize: 13 };
const miniBtn: React.CSSProperties = { background: '#EEE', border: 0, borderRadius: 999, padding: '8px 10px', fontWeight: 700, fontSize: 12 };
const hairBtn = (on: boolean): React.CSSProperties => ({ flex: 1, background: on ? '#0A1230' : '#EEE', color: on ? '#fff' : '#111', border: 0, borderRadius: 999, padding: '10px 0', fontWeight: 800 });
