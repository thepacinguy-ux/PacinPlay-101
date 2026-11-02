import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Link } from "wouter";
import { PACINDOLL_LOGO } from "@/const";

type HairStyle = "shag" | "locs" | "split" | "afro" | "braids";
type Doll = {
  name: string; skin: string; skin2: string; faceSplit: boolean; faceSize: number; faceShape: number;
  hairStyle: HairStyle; hairColor: string; hairColor2: string; eyeColor: string; eyeSize: number; eyeY: number; eyeGap: number;
  brow: number; nose: number; mouth: number; mouthY: number; outfit: string; glasses: number; height: number; build: number;
};

const SKINS = [
  { n: "Peach", c: "#F5D5B8" }, { n: "Brown", c: "#8D5524" }, { n: "Dark", c: "#4A2C2A" },
  { n: "Orange Non-Human", c: "#FF8C42" }, { n: "Blue Non-Human", c: "#8D9EFF" }, { n: "Purple Non-Human", c: "#B18DFF" },
  { n: "Green Non-Human", c: "#7CFF7C" }, { n: "Pink Non-Human", c: "#FF7BAC" }, { n: "Yellow Non-Human", c: "#FFE066" },
];
const HAIRS = ["#09090B", "#3A2A2A", "#B55239", "#E6C229", "#8B5A2B", "#C41E3A", "#7A0A0A", "#C0C0FF", "#4A4AFF", "#FF8C42", "#7CFF7C"];
const EYES = ["#111111", "#2E8B57", "#1E90FF", "#FF1493", "#FF8C42", "#FFFFFF", "#00FFFF"];
const INITIAL: Doll = {
  name: "Unnamed Doll", skin: SKINS[3].c, skin2: SKINS[4].c, faceSplit: true, faceSize: 4, faceShape: 2,
  hairStyle: "split", hairColor: "#09090B", hairColor2: "#C0C0FF", eyeColor: "#1E90FF", eyeSize: 4, eyeY: 3, eyeGap: 2,
  brow: 2, nose: 1, mouth: 5, mouthY: 3, outfit: "Tactical Jacket", glasses: 0, height: 4, build: 4,
};

function readDoll(): Doll {
  try { return { ...INITIAL, ...JSON.parse(localStorage.getItem("pacin_doll_mii") || "{}") }; } catch { return INITIAL; }
}

function Section({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return <section className="pacindoll-section"><button className="pacindoll-section-head" onClick={onToggle} aria-expanded={open}><span>{title}</span><span>{open ? "▲" : "▼"}</span></button>{open && <div className="pacindoll-section-body">{children}</div>}</section>;
}

function Swatches({ label, values, value, onChange }: { label: string; values: string[]; value: string; onChange: (value: string) => void }) {
  return <div className="pacindoll-control"><label>{label}</label><div className="pacindoll-swatches">{values.map((color) => <button type="button" key={color} aria-label={`${label} ${color}`} className={`pacindoll-swatch ${value === color ? "selected" : ""}`} style={{ background: color }} onClick={() => onChange(color)} />)}</div></div>;
}

export default function PacinDoll() {
  const [doll, setDoll] = useState<Doll>(() => readDoll());
  const [open, setOpen] = useState({ design: true, result: true, export: true, face: true, hair: true, eyes: true, body: true });
  const threeRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const update = (patch: Partial<Doll>) => setDoll((current) => ({ ...current, ...patch }));
  const toggle = (key: keyof typeof open) => setOpen((current) => ({ ...current, [key]: !current[key] }));

  useEffect(() => {
    localStorage.setItem("pacin_doll_mii", JSON.stringify(doll));
    localStorage.setItem("pacin_active_character", JSON.stringify(doll));
  }, [doll]);

  useEffect(() => {
    const container = threeRef.current;
    if (!container || !open.result) return;
    container.replaceChildren();
    const width = Math.max(container.clientWidth, 280);
    const height = 420;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0B1C33");
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = `${height}px`;
    renderer.domElement.style.touchAction = "none";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.3, 2.8);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.9, 0); controls.enableDamping = true; controls.dampingFactor = 0.08;
    controls.minDistance = 0.8; controls.maxDistance = 5; controls.maxPolarAngle = Math.PI * 0.85; controls.enablePan = false; controls.update();
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 0.8); key.position.set(2, 3, 2); scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.4); fill.position.set(-2, 2, -2); scene.add(fill);
    const grid = new THREE.GridHelper(4, 12, 0x2a4a7a, 0x1a2a4a); scene.add(grid);
    const group = new THREE.Group(); scene.add(group);
    const skin = new THREE.MeshStandardMaterial({ color: new THREE.Color(doll.skin) });
    const skin2 = new THREE.MeshStandardMaterial({ color: new THREE.Color(doll.skin2) });
    const hair = new THREE.MeshStandardMaterial({ color: new THREE.Color(doll.hairColor) });
    const hair2 = new THREE.MeshStandardMaterial({ color: new THREE.Color(doll.hairColor2) });
    const outfit = new THREE.MeshStandardMaterial({ color: doll.outfit === "Tactical Jacket" ? 0x222222 : 0x3b82f6 });
    const limb = (length: number, radius: number, material: THREE.Material) => {
      const part = new THREE.Group();
      const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 8, 16), material);
      mesh.position.y = -length / 2; part.add(mesh); return part;
    };
    const head = new THREE.Group(); head.position.set(0, 1.65, 0); group.add(head);
    if (doll.faceSplit) {
      const left = new THREE.Mesh(new THREE.SphereGeometry(0.3 + doll.faceSize * 0.015, 24, 24, 0, Math.PI), skin); left.rotation.y = -Math.PI / 2; left.scale.x = 0.9 + doll.faceShape * 0.05; head.add(left);
      const right = new THREE.Mesh(new THREE.SphereGeometry(0.3 + doll.faceSize * 0.015, 24, 24, 0, Math.PI), skin2); right.rotation.y = Math.PI / 2; right.scale.x = 0.9 + doll.faceShape * 0.05; head.add(right);
    } else {
      const face = new THREE.Mesh(new THREE.SphereGeometry(0.3 + doll.faceSize * 0.015, 24, 24), skin); face.scale.x = 0.9 + doll.faceShape * 0.05; head.add(face);
    }
    if (doll.hairStyle === "split") {
      const left = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12, 0, Math.PI), hair); left.rotation.y = -Math.PI / 2; left.position.y = 0.15; head.add(left);
      const right = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12, 0, Math.PI), hair2); right.rotation.y = Math.PI / 2; right.position.y = 0.15; head.add(right);
      for (let i = 0; i < 5; i++) { const loc = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.3, 4, 8), hair); loc.position.set(-0.15 - i * 0.03, 0.05 - i * 0.05, 0.15); loc.rotation.z = 0.2; head.add(loc); }
    } else {
      const material = doll.hairStyle === "afro" ? hair2 : hair;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), material); cap.position.y = 0.15; head.add(cap);
      if (doll.hairStyle === "locs" || doll.hairStyle === "braids") for (let i = 0; i < 8; i++) { const loc = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.35, 4, 8), material); const angle = (i / 8) * Math.PI * 2; loc.position.set(Math.cos(angle) * 0.28, -0.05, Math.sin(angle) * 0.28); head.add(loc); }
    }
    const eyeGeo = new THREE.SphereGeometry(0.045 + doll.eyeSize * 0.006, 12, 12); const eyeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(doll.eyeColor) });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat); eyeL.position.set(-0.11 - doll.eyeGap * 0.02, doll.eyeY * 0.02, 0.26); head.add(eyeL);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat); eyeR.position.set(0.11 + doll.eyeGap * 0.02, doll.eyeY * 0.02, 0.26); head.add(eyeR);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3 + doll.build * 0.01, 0.65 + doll.height * 0.02, 8, 16), outfit); torso.position.set(0, 0.95, 0); group.add(torso);
    const arm = (side: -1 | 1, material: THREE.Material) => { const shoulder = new THREE.Group(); shoulder.position.set(side * 0.38, 1.25, 0); shoulder.rotation.z = -side * 0.15; group.add(shoulder); const upper = limb(0.35, 0.08, material); shoulder.add(upper); const elbow = new THREE.Group(); elbow.position.set(0, -0.35, 0); elbow.rotation.x = -0.3; upper.add(elbow); const lower = limb(0.32, 0.07, material); elbow.add(lower); const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), material); hand.position.set(0, -0.32, 0); lower.add(hand); };
    arm(-1, skin); arm(1, skin2);
    const leg = (side: -1 | 1, material: THREE.Material) => { const hip = new THREE.Group(); hip.position.set(side * 0.15, 0.55, 0); group.add(hip); const thigh = limb(0.45, 0.11, material); hip.add(thigh); const knee = new THREE.Group(); knee.position.set(0, -0.45, 0); thigh.add(knee); const shin = limb(0.45, 0.1, material); knee.add(shin); const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.24), outfit); foot.position.set(0, -0.45, 0.08); shin.add(foot); };
    leg(-1, skin); leg(1, skin2);

    let frame = 0;
    const animate = () => { frame = requestAnimationFrame(animate); controls.update(); renderer.render(scene, camera); };
    animate();
    const onResize = () => { const nextWidth = Math.max(container.clientWidth, 280); renderer.setSize(nextWidth, height); camera.aspect = nextWidth / height; camera.updateProjectionMatrix(); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", onResize); controls.dispose(); renderer.dispose(); rendererRef.current = null; container.replaceChildren(); };
  }, [doll, open.result]);

  const exportPng = () => { const canvas = rendererRef.current?.domElement; if (!canvas) return; const anchor = document.createElement("a"); anchor.href = canvas.toDataURL("image/png"); anchor.download = `PacinDoll-${doll.name || "avatar"}.png`; anchor.click(); };
  const share = async () => { const text = `My PacinDoll: ${doll.name} · ${doll.skin}/${doll.skin2} · Split: ${doll.faceSplit}`; if (navigator.share) await navigator.share({ title: "PacinDoll", text, url: location.href }); else { await navigator.clipboard?.writeText(text); } };
  const saveCard = () => { const cards = JSON.parse(localStorage.getItem("pacin_cards") || "[]"); cards.push({ ...doll, created: new Date().toISOString() }); localStorage.setItem("pacin_cards", JSON.stringify(cards)); };

  return <main className="pacindoll-shell">
    <header className="pacindoll-header"><Link href="/" className="pacindoll-back">← Universe</Link><img src={PACINDOLL_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><p className="pacindoll-kicker">LIFE &amp; WELLNESS · AVATAR MATRIX</p><h1>Pacin<span>Doll</span></h1><p>V2 · full limbs · split-tone creator</p></div></header>
    <section className="pacindoll-hero"><div><b>OPERATOR AVATAR WORKSTATION</b><h2>{doll.name || "Unnamed Doll"}</h2><p>Design in 2D, orbit the articulated result, then save a local trading-card payload.</p></div><div className="pacindoll-mini-preview" aria-label="Live PacinDoll preview"><div className="pacindoll-doll" style={{ background: doll.skin, transform: `scale(${0.82 + doll.faceSize * 0.045})` }}><div className="pacindoll-hair" style={{ background: doll.hairColor }} /><div className="pacindoll-eyes"><i style={{ background: doll.eyeColor }} /><i style={{ background: doll.eyeColor }} /></div><div className="pacindoll-body" /></div></div></section>
    <div className="pacindoll-layout">
      <div><Section title="1 · 2D DESIGN INTERFACE" open={open.design} onToggle={() => toggle("design")}>
        <label className="pacindoll-name">Doll name<input value={doll.name} onChange={(e) => update({ name: e.target.value })} placeholder="Name your doll" /></label>
        <Section title="FACE / SKIN SPLIT" open={open.face} onToggle={() => toggle("face")}><label className="pacindoll-check"><input type="checkbox" checked={doll.faceSplit} onChange={(e) => update({ faceSplit: e.target.checked })} /> Split face dual tone</label><Swatches label="Skin 1" values={SKINS.map((s) => s.c)} value={doll.skin} onChange={(skin) => update({ skin })} /><Swatches label="Skin 2" values={SKINS.map((s) => s.c)} value={doll.skin2} onChange={(skin2) => update({ skin2 })} /><label className="pacindoll-control">Face size<input type="range" min="0" max="8" value={doll.faceSize} onChange={(e) => update({ faceSize: Number(e.target.value) })} /><output>{doll.faceSize}</output></label><label className="pacindoll-control">Face shape<input type="range" min="0" max="8" value={doll.faceShape} onChange={(e) => update({ faceShape: Number(e.target.value) })} /><output>{doll.faceShape}</output></label></Section>
        <Section title="HAIR · LOCS / SPLIT / AFRO / BRAIDS" open={open.hair} onToggle={() => toggle("hair")}><select className="pacindoll-select" value={doll.hairStyle} onChange={(e) => update({ hairStyle: e.target.value as HairStyle })}><option value="shag">Shag Long</option><option value="locs">Locs</option><option value="split">Split Locs / Shag</option><option value="afro">Afro</option><option value="braids">Braids</option></select><Swatches label="Hair 1" values={HAIRS} value={doll.hairColor} onChange={(hairColor) => update({ hairColor })} /><Swatches label="Hair 2" values={HAIRS} value={doll.hairColor2} onChange={(hairColor2) => update({ hairColor2 })} /></Section>
        <Section title="EYES · MORE VARIETY" open={open.eyes} onToggle={() => toggle("eyes")}><Swatches label="Eye color" values={EYES} value={doll.eyeColor} onChange={(eyeColor) => update({ eyeColor })} /><label className="pacindoll-control">Size<input type="range" min="0" max="8" value={doll.eyeSize} onChange={(e) => update({ eyeSize: Number(e.target.value) })} /><output>{doll.eyeSize}</output></label><label className="pacindoll-control">Y / gap<input type="range" min="0" max="8" value={doll.eyeY} onChange={(e) => update({ eyeY: Number(e.target.value) })} /><output>{doll.eyeY}</output></label></Section>
        <Section title="BODY / HEIGHT / BUILD" open={open.body} onToggle={() => toggle("body")}><label className="pacindoll-control">Height<input type="range" min="0" max="8" value={doll.height} onChange={(e) => update({ height: Number(e.target.value) })} /><output>{doll.height}</output></label><label className="pacindoll-control">Build<input type="range" min="0" max="8" value={doll.build} onChange={(e) => update({ build: Number(e.target.value) })} /><output>{doll.build}</output></label><select className="pacindoll-select" value={doll.outfit} onChange={(e) => update({ outfit: e.target.value })}><option>Tactical Jacket</option><option>Plush Suit</option><option>Hoodie</option><option>Crop</option><option>Standard</option></select></Section>
      </Section></div>
      <div><Section title="2 · 3D RESULT VIEWER · WITH LIMBS" open={open.result} onToggle={() => toggle("result")}><div ref={threeRef} className="pacindoll-viewer pacindoll-three-viewer" role="img" aria-label="PacinDoll 3D result viewer" /><div className="pacindoll-viewer-label">Y-UP · 1 UNIT = 1M · FEET AT 0 · DRAG TO ORBIT · PINCH ZOOM · FULL LIMBS</div><p className="pacindoll-status">LIVE RESULT · {doll.name || "UNNAMED DOLL"} · LOCALLY SAVED</p></Section><Section title="3 · EXPORT & SHARE WITH FRIENDS" open={open.export} onToggle={() => toggle("export")}><div className="pacindoll-export-actions"><button onClick={exportPng}>3D PNG</button><button onClick={() => void share()}>SHARE</button><button onClick={saveCard}>GENERATE TRADING CARD · LOCAL PAYLOAD</button><button onClick={() => void navigator.clipboard?.writeText(JSON.stringify(doll))}>COPY DATA FOR FRIEND</button></div><small>Exports remain local-first and share the active character with PacinPeople and PacinStyle.</small></Section></div>
    </div>
  </main>;
}
