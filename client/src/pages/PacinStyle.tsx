import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { Dices, Download, Heart, RefreshCw, Save, ShieldCheck, Sparkles, WandSparkles } from "lucide-react";
import { PACINPEOPLE_LOGO, PACINSTYLE_LOGOS } from "@/const";
import PacinStyleBlankAvatar3D from "@/components/PacinStyleBlankAvatar3D";
import PacinPersonPractice from "@/components/PacinPersonPractice";

const STORAGE_KEY = "pacin-style-registry";
const PG_BLOCKLIST = ["explicit", "nsfw", "nude", "sexual", "graphic violence", "hate speech"];
const ALT_TEXT = "PacinGuy Productions- PcinGame Universe";
type ProximityZone = "face" | "body" | "accessories";
type StyleCluster = "hair" | "face" | "nails" | "outfit" | "shoes";
type AvatarMetricKey = "height" | "build" | "shoulderW" | "chest" | "waist" | "hip" | "legRatio" | "armLen" | "posture" | "headScale" | "headShape" | "skinTone" | "jaw" | "cheek" | "chin" | "noseLen" | "noseW" | "hairStyle" | "hairLen" | "hairColor" | "facialHair" | "eyeShape" | "eyeSize" | "eyeSpace" | "eyeColor" | "browStyle" | "browThick" | "browAngle" | "outfit" | "outColor" | "pattern" | "shoes" | "glasses" | "jewel" | "spineX" | "spineY" | "armL" | "armR" | "elbowL" | "elbowR" | "legL" | "legR" | "kneeL" | "kneeR" | "expr";
type AvatarMetric = { label: string; unit: string; min: number; max: number; def: number; inc: number; note: string };

// Sole avatar-generator contract: Y-up, metres, origin at feet centre, Z-forward.
export const AVATAR_COORDINATE_SYSTEM = "Y-UP · 1 UNIT = 1 METRE · ORIGIN AT FEET CENTRE · Z-FORWARD";
export const SPECS: Record<AvatarMetricKey, AvatarMetric> = {
  height: { label: "Height", unit: "m", min: 1.4, max: 2.1, def: 1.75, inc: 0.01, note: "Total height; leg and torso proportions remain bounded." },
  build: { label: "Build", unit: "0–1", min: 0, max: 1, def: 0.5, inc: 0.01, note: "Lean to heavy body interpolation." },
  shoulderW: { label: "Shoulder Width", unit: "m", min: 0.32, max: 0.55, def: 0.42, inc: 0.005, note: "Clamped to avoid inverted torso geometry." },
  chest: { label: "Chest", unit: "m", min: 0.75, max: 1.3, def: 0.96, inc: 0.01, note: "Upper-torso circumference." },
  waist: { label: "Waist", unit: "m", min: 0.6, max: 1.2, def: 0.82, inc: 0.01, note: "Minimum is chest × 0.65." },
  hip: { label: "Hip", unit: "m", min: 0.32, max: 0.55, def: 0.4, inc: 0.005, note: "Bi-trochanteric width." },
  legRatio: { label: "Leg Ratio", unit: "% height", min: 0.42, max: 0.54, def: 0.48, inc: 0.005, note: "Bounded short-leg to long-leg range." },
  armLen: { label: "Arm Length", unit: "m", min: 0.55, max: 0.85, def: 0.7, inc: 0.005, note: "Clamped to height × 0.45." },
  posture: { label: "Posture", unit: "deg", min: -10, max: 15, def: 0, inc: 1, note: "Forward head offset is bounded." },
  headScale: { label: "Head Scale", unit: "×", min: 0.9, max: 1.15, def: 1, inc: 0.01, note: "Mii-style head proportion." },
  headShape: { label: "Head Shape", unit: "enum", min: 0, max: 4, def: 2, inc: 1, note: "Round, square, oval, long, or wide." }, skinTone: { label: "Skin Tone", unit: "hex", min: 0, max: 5, def: 2, inc: 1, note: "Fitzpatrick I–VI palette index." },
  jaw: { label: "Jaw Width", unit: "0–1", min: 0.3, max: 1, def: 0.6, inc: 0.02, note: "Face width control." }, cheek: { label: "Cheek Height", unit: "0–1", min: 0, max: 1, def: 0.5, inc: 0.02, note: "Cheekbone height." }, chin: { label: "Chin Projection", unit: "mm", min: -10, max: 15, def: 0, inc: 1, note: "Forward chin projection." },
  noseLen: { label: "Nose Length", unit: "mm", min: 35, max: 62, def: 48, inc: 0.5, note: "Nasion to tip." }, noseW: { label: "Nose Width", unit: "mm", min: 25, max: 45, def: 34, inc: 0.5, note: "Alar width." },
  hairStyle: { label: "Hair Style", unit: "enum", min: 0, max: 8, def: 2, inc: 1, note: "Style palette index." }, hairLen: { label: "Hair Length", unit: "0–1", min: 0, max: 1, def: 0.5, inc: 0.01, note: "Short to long." }, hairColor: { label: "Hair Color", unit: "enum", min: 0, max: 7, def: 1, inc: 1, note: "Color palette index." }, facialHair: { label: "Facial Hair", unit: "enum", min: 0, max: 5, def: 0, inc: 1, note: "Facial-hair palette index." },
  eyeShape: { label: "Eye Shape", unit: "enum", min: 0, max: 5, def: 2, inc: 1, note: "Eye-shape palette index." }, eyeSize: { label: "Eye Size", unit: "0–1", min: 0.7, max: 1.3, def: 1, inc: 0.01, note: "Bounded eye scale." }, eyeSpace: { label: "Eye Spacing", unit: "mm", min: 25, max: 45, def: 34, inc: 0.5, note: "Interpupillary spacing." }, eyeColor: { label: "Eye Color", unit: "enum", min: 0, max: 6, def: 2, inc: 1, note: "Color palette index." }, browStyle: { label: "Brow Style", unit: "enum", min: 0, max: 5, def: 2, inc: 1, note: "Brow palette index." }, browThick: { label: "Brow Thickness", unit: "0–1", min: 0, max: 1, def: 0.5, inc: 0.01, note: "Fine to bold." }, browAngle: { label: "Brow Angle", unit: "deg", min: -20, max: 20, def: 0, inc: 1, note: "Expression angle." },
  outfit: { label: "Outfit", unit: "enum", min: 0, max: 8, def: 1, inc: 1, note: "Outfit palette index." }, outColor: { label: "Outfit Color", unit: "enum", min: 0, max: 7, def: 2, inc: 1, note: "Color palette index." }, pattern: { label: "Pattern", unit: "enum", min: 0, max: 6, def: 0, inc: 1, note: "Pattern palette index." }, shoes: { label: "Shoes", unit: "enum", min: 0, max: 6, def: 1, inc: 1, note: "Shoe palette index." }, glasses: { label: "Glasses", unit: "enum", min: 0, max: 5, def: 0, inc: 1, note: "Glasses palette index." }, jewel: { label: "Jewelry", unit: "enum", min: 0, max: 6, def: 0, inc: 1, note: "Jewelry palette index." },
  spineX: { label: "Spine X", unit: "m", min: -0.08, max: 0.08, def: 0, inc: 0.005, note: "Bounded lateral posture." }, spineY: { label: "Spine Y", unit: "m", min: -0.08, max: 0.08, def: 0, inc: 0.005, note: "Bounded vertical posture." }, armL: { label: "Arm L", unit: "deg", min: -30, max: 30, def: 0, inc: 1, note: "Left arm pose." }, armR: { label: "Arm R", unit: "deg", min: -30, max: 30, def: 0, inc: 1, note: "Right arm pose." }, elbowL: { label: "Elbow L", unit: "deg", min: 0, max: 150, def: 15, inc: 1, note: "Left elbow bend." }, elbowR: { label: "Elbow R", unit: "deg", min: 0, max: 150, def: 15, inc: 1, note: "Right elbow bend." }, legL: { label: "Leg L", unit: "deg", min: -20, max: 20, def: 0, inc: 1, note: "Left leg pose." }, legR: { label: "Leg R", unit: "deg", min: -20, max: 20, def: 0, inc: 1, note: "Right leg pose." }, kneeL: { label: "Knee L", unit: "deg", min: 0, max: 120, def: 0, inc: 1, note: "Left knee bend." }, kneeR: { label: "Knee R", unit: "deg", min: 0, max: 120, def: 0, inc: 1, note: "Right knee bend." }, expr: { label: "Expression", unit: "0–1", min: 0, max: 1, def: 0.5, inc: 0.01, note: "Neutral to expressive." },
};

export function clampAvatarSpecs(input: Partial<Record<AvatarMetricKey, number>>): Record<AvatarMetricKey, number> {
  const values = Object.fromEntries(Object.entries(SPECS).map(([key, spec]) => [key, Math.max(spec.min, Math.min(spec.max, input[key as AvatarMetricKey] ?? spec.def))])) as Record<AvatarMetricKey, number>;
  values.waist = Math.max(values.waist, values.chest * 0.65);
  values.shoulderW = Math.min(values.shoulderW, values.waist * 1.3);
  values.armLen = Math.min(values.armLen, values.height * 0.45);
  return values;
}
const AVATAR_METRIC_KEYS = Object.keys(SPECS) as AvatarMetricKey[];
export const AVATAR_BUILDER_PARAM_COUNT = AVATAR_METRIC_KEYS.length;

type DollState = {
  name: string;
  title: string;
  tags: string;
  description: string;
  coolness: number;
  faceShape: number;
  skin: string;
  eye: string;
  lip: string;
  makeup: string;
  makeupOpacity: number;
  lipColor: string;
  lashDrama: number;
  body: string;
  height: number;
  waist: number;
  shoulders: number;
  hips: number;
  torso: number;
  legSpread: number;
  armLength: number;
  headSize: number;
  cloth: string;
  fabric: string;
  clothColor: string;
  hairCut: string;
  hairColor: string;
  bbColor: string;
  blackberry: boolean;
  accessories: string[];
  tattoos: string[];
  nailStyle: string;
  shoeStyle: string;
  power: number;
  speed: number;
  style: number;
  rotY: number;
  rotX: number;
};

type SavedDoll = DollState & { id: string; savedAt: string };

const initialDoll: DollState = {
  name: "",
  title: "Rookie Creator",
  tags: "cherry-cola, cyber, coquette",
  description: "",
  coolness: 4,
  faceShape: 50,
  skin: "#f5d0a9",
  eye: "Starry RyGan",
  lip: "Soft",
  makeup: "Frosted Metallic",
  makeupOpacity: 85,
  lipColor: "#ff1493",
  lashDrama: 65,
  body: "Standard",
  height: 168,
  waist: 85,
  shoulders: 100,
  hips: 95,
  torso: 100,
  legSpread: 40,
  armLength: 100,
  headSize: 100,
  cloth: "Tactical Jacket",
  fabric: "Metallic Chrome",
  clothColor: "#9d174d",
  hairCut: "RyGan Shag Long",
  hairColor: "Cherry-Cola",
  bbColor: "Classic Black",
  blackberry: true,
  accessories: ["Smartphone 2026", "BlackBerry Elite QWERTY"],
  tattoos: [],
  nailStyle: "Short Gloss",
  shoeStyle: "Platform Boots",
  power: 70,
  speed: 65,
  style: 80,
  rotY: -15,
  rotX: 10,
};

const logoIndex = (except: number | null = null) => {
  let next = Math.floor(Math.random() * PACINSTYLE_LOGOS.length);
  while (PACINSTYLE_LOGOS.length > 1 && next === except) next = Math.floor(Math.random() * PACINSTYLE_LOGOS.length);
  return next;
};

function readRegistry(): SavedDoll[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.map((item) => ({ ...initialDoll, ...item })) : [];
  } catch {
    return [];
  }
}

function fieldLabel(label: string, value: string, setValue: (value: string) => void, options: string[]) {
  return (
    <label className="pacin-style-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => setValue(event.target.value)}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

export default function PacinStyle() {
  const [doll, setDoll] = useState<DollState>(initialDoll);
  const [avatarSpecs, setAvatarSpecs] = useState(() => clampAvatarSpecs({}));
  const [activeLogoIndex, setActiveLogoIndex] = useState(() => logoIndex());
  const [randomActionCount, setRandomActionCount] = useState(0);
  const [registry, setRegistry] = useState<SavedDoll[]>(() => readRegistry());
  const [pgBlocked, setPgBlocked] = useState(false);
  const [status, setStatus] = useState("PG: PASSED ✓");
  const [selectedZone, setSelectedZone] = useState<ProximityZone | null>("face");
  const [miniPreviewVisible, setMiniPreviewVisible] = useState(true);
  const [activeCluster, setActiveCluster] = useState<StyleCluster>("face");
  const [faceChartMode, setFaceChartMode] = useState(false);
  const [quickPanelOpen, setQuickPanelOpen] = useState(false);
  const [faceChartType, setFaceChartType] = useState("Standard Bald");
  const [generatedFor3D, setGeneratedFor3D] = useState(false);
  const [pose, setPose] = useState<"idle" | "action" | "tpose">("idle");
  const [capturedCard, setCapturedCard] = useState<string | null>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  const activeLogo = PACINSTYLE_LOGOS[activeLogoIndex];
  const stars = "★".repeat(doll.coolness) + "☆".repeat(5 - doll.coolness);
  const name = doll.name.trim() || "Unnamed Doll";
  const styleSummary = `${doll.body} · ${doll.cloth} · ${doll.hairCut} · ${doll.shoeStyle}`;

  const update = <K extends keyof DollState>(key: K, value: DollState[K]) => {
    setDoll((current) => ({ ...current, [key]: value }));
  };

  const updateAvatarSpec = (key: AvatarMetricKey, value: number) => {
    setAvatarSpecs((current) => clampAvatarSpecs({ ...current, [key]: value }));
  };

  const validatePG = useCallback((value: string) => {
    const blocked = PG_BLOCKLIST.some((word) => value.toLowerCase().includes(word));
    setPgBlocked(blocked);
    setStatus(blocked ? "PG: FAILED ✗ Blocked" : "PG: PASSED ✓");
    return !blocked;
  }, []);

  const randomizeLogo = useCallback(() => {
    setActiveLogoIndex((current) => logoIndex(current));
    setRandomActionCount((count) => count + 1);
  }, []);

  const randomizeDoll = useCallback(() => {
    setDoll((current) => ({
      ...current,
      faceShape: Math.floor(Math.random() * 101),
      shoulders: 80 + Math.floor(Math.random() * 51),
      hips: 75 + Math.floor(Math.random() * 51),
      legSpread: 20 + Math.floor(Math.random() * 51),
      headSize: 85 + Math.floor(Math.random() * 31),
      eye: ["Almond", "Round", "Starry RyGan", "Cyber Slit"][Math.floor(Math.random() * 4)],
      makeup: ["Foundation", "Rosy Blush", "Frosted Metallic", "Face Gems"][Math.floor(Math.random() * 4)],
      cloth: ["Tee", "Tactical Jacket", "Pleated Skirt", "Dress", "Hoodie"][Math.floor(Math.random() * 5)],
      hairCut: ["Bob", "Butterfly Cut", "Long Layers", "Braids", "RyGan Shag Long"][Math.floor(Math.random() * 5)],
      clothColor: ["#9d174d", "#111827", "#db2777", "#c2410c", "#7c3aed"][Math.floor(Math.random() * 5)],
    }));
    randomizeLogo();
  }, [randomizeLogo]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (Math.random() < 0.45) randomizeLogo();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [randomizeLogo]);

  const collapseAllDetails = () => {
    document.querySelectorAll(".pacin-style-controls details").forEach((element) => element.removeAttribute("open"));
  };

  const selectCluster = (cluster: StyleCluster) => {
    setActiveCluster(cluster);
    setSelectedZone(cluster === "face" ? "face" : cluster === "nails" ? "accessories" : "body");
  };

  const blankTemplate = () => {
    setDoll((current) => ({ ...current, cloth: "Tee", height: 168, shoulders: 100, hips: 95, torso: 100, legSpread: 40, armLength: 100, headSize: 100, clothColor: "#f5f5f5", hairCut: "Bald (Blank Template)", hairColor: "Black", accessories: [], tattoos: [], blackberry: false, nailStyle: "Bare", shoeStyle: "Barefoot" }));
    setStatus("BLANK FACE CHART READY ✓");
    setFaceChartMode(true);
    setFaceChartType("Standard Bald");
    setActiveCluster("face");
    setGeneratedFor3D(false);
  };

  const generateFor3D = () => {
    setGeneratedFor3D(true);
    setStatus(`GENERATED TO 3D MANNEQUIN · ${name}`);
  };

  const saveDoll = () => {
    const saved: SavedDoll = { ...doll, id: `PACIN_${Date.now().toString(36).toUpperCase()}`, savedAt: new Date().toISOString() };
    const next = [saved, ...registry].slice(0, 20);
    setRegistry(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setStatus("SAVED TO REGISTRY ✓");
  };

  const downloadCard = () => {
    if (pgBlocked) return;
    const payload = { type: "PacinPeople Trading Card", name, stars, styleSummary, logo: activeLogo.label, tags: doll.tags, description: doll.description, blackberry: doll.blackberry, createdAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "pacin-doll"}-trading-card.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const captureToCard = useCallback(() => {
    const node = avatarRef.current;
    if (!node) return;
    const width = 600;
    const height = 620;
    const safe = (value: string) => value.replace(/[&<>]/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 600 620"><rect width="600" height="620" rx="28" fill="${doll.clothColor}"/><rect x="18" y="18" width="564" height="584" rx="22" fill="${doll.skin}" fill-opacity=".22" stroke="#E9D5A5" stroke-width="4"/><text x="32" y="52" fill="#FDBA74" font-family="monospace" font-size="18" font-weight="700">PACINSTYLE // AVATAR 3D BUILDER</text><circle cx="300" cy="205" r="82" fill="${doll.skin}" stroke="#111827" stroke-width="5"/><circle cx="267" cy="195" r="${7 + doll.headSize / 18}" fill="#111827"/><circle cx="333" cy="195" r="${7 + doll.headSize / 18}" fill="#111827"/><path d="M270 238 Q300 258 330 238" fill="none" stroke="${doll.lipColor}" stroke-width="7"/><path d="M240 125 Q300 70 360 125" fill="none" stroke="#4b2a1f" stroke-width="24" stroke-linecap="round"/><path d="M245 285 L355 285 L390 455 L210 455 Z" fill="${doll.clothColor}" stroke="#111827" stroke-width="5"/><path d="M210 320 L105 380 M390 320 L495 380 M255 455 L210 560 M345 455 L390 560" fill="none" stroke="#111827" stroke-width="9" stroke-linecap="round"/><text x="32" y="500" fill="#fff" font-family="monospace" font-size="24" font-weight="700">${safe(name)}</text><text x="32" y="530" fill="#fff" font-family="monospace" font-size="15">${safe(doll.title)} · ${pose.toUpperCase()}</text><text x="32" y="570" fill="#fff" font-family="monospace" font-size="14">PWR ${doll.power}   SPD ${doll.speed}   STL ${doll.style}</text></svg>`;
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d")?.drawImage(image, 0, 0);
      setCapturedCard(canvas.toDataURL("image/png"));
      setStatus("AVATAR CAPTURED TO CARD ✓");
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [doll, name, pose]);

  const downloadCapturedPng = () => {
    if (!capturedCard) return;
    const link = document.createElement("a");
    link.href = capturedCard;
    link.download = `${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "pacin-avatar"}.png`;
    link.click();
  };

  const makeupButtons = ["Foundation", "Contour", "Rosy Blush", "Highlighter", "Eyeshadow", "Graphic Liner", "Statement Lashes", "Lip", "Frosted Metallic", "Face Gems"];
  const clothButtons = ["Tee", "Tactical Jacket", "Cargo Pants", "Pleated Skirt", "Dress", "Hoodie"];
  const accessories = ["Smartphone 2026", "Headphones", "Ear Pods", "Smartwatch", "Cyber Shades", "BlackBerry Elite QWERTY"];
  const tattoos = ["★ Star", "Floral", "Moon", "Cyber"];
  const previewStyle = useMemo(() => ({
    "--doll-skin": doll.skin,
    "--doll-cloth": doll.clothColor,
    "--doll-waist": `${Math.max(72, Math.min(100, doll.waist))}%`,
    "--makeup-opacity": doll.makeupOpacity / 100,
    "--shape-x": (doll.shoulders + doll.hips) / 200,
    "--shape-y": doll.height / 168,
    "--head-size": doll.headSize / 100,
    "--avatar-height": avatarSpecs.height,
    "--avatar-leg-ratio": avatarSpecs.legRatio,
    "--avatar-head-scale": avatarSpecs.headScale,
  } as React.CSSProperties), [doll.skin, doll.clothColor, doll.waist, doll.makeupOpacity, doll.shoulders, doll.hips, doll.height, doll.headSize]);

  return (
    <main className="pacin-style-creator" style={previewStyle}>
      <header className="pacin-style-creator-header">
        <div>
          <div className="pacin-style-title-row"><Link href="/" className="pacin-style-back">← Universe</Link><img className="pacin-style-pacinpeople-logo" src={PACINPEOPLE_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><h1>Pacin<span>Style</span></h1><b>DIGITAL DOLL CREATOR · PACINPEOPLE AVATAR MATRIX</b></div>
          <p>Tap a body part to edit nearby · Face = Makeup Practice · Body = Dress + Piercings + Tattoos</p>
        </div>
        <div className="pacin-style-top-actions">
          <input value={doll.name} maxLength={28} placeholder="Name your doll..." onChange={(event) => { update("name", event.target.value); validatePG(event.target.value); }} />
          <button type="button" onClick={captureToCard}><Sparkles size={14} /> CAPTURE TO CARD</button>
          <button type="button" onClick={downloadCard} disabled={pgBlocked}><Download size={14} /> Trading card</button>
          <button type="button" onClick={() => window.print()}><Download size={14} /> Print/PDF</button>
        </div>
      </header>

      {pgBlocked && <div className="pacin-style-pg-alert">PG FILTER: Please keep it kind and safe for all ages. Blocked.</div>}

      {miniPreviewVisible && <div className="pacin-style-mini-preview" aria-label="Floating live mini preview">
        <header><span>MINI PREVIEW · LIVE</span><button type="button" onClick={() => setMiniPreviewVisible(false)} aria-label="Close mini preview">×</button></header>
        <div className="pacin-style-mini-stage"><img src={PACINPEOPLE_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div className="pacin-style-mini-human" style={{ transform: `scale(${doll.headSize / 100}, ${doll.height / 168})` }}><span className="head" /><span className="torso" /><span className="arms" /><span className="legs" /></div><b>{name}</b></div>
      </div>}

      <button type="button" className="pacin-style-float-control" onClick={() => setQuickPanelOpen((value) => !value)} aria-label="Open blank template controls">☰</button>
      {quickPanelOpen && <div className="pacin-style-quick-panel"><b>BLANK TEMPLATE CONTROLS</b><label>Chart type<select value={faceChartType} onChange={(event) => setFaceChartType(event.target.value)}><option>Standard Bald</option><option>With Neck</option><option>Full Body Croquis</option></select></label><label>Skin<input type="color" value={doll.skin} onChange={(event) => update("skin", event.target.value)} /></label><button type="button" onClick={randomizeDoll}>Randomize shape</button><button type="button" onClick={blankTemplate}>Reset blank face chart</button></div>}

      <section className="pacin-style-2d-card" aria-label="Live 2D blank generic doll preview">
        <div className="pacin-style-2d-header"><b>2D BLANK GENERIC DOLL · LIVE</b><span>{generatedFor3D ? "3D DESTINATION READY ✓" : "EDIT BEFORE GENERATE"}</span></div>
        <p>All changes appear here live, then <b>GENERATE TO 3D MANNEQUIN</b> sends the current design to the final destination.</p>
        <div ref={avatarRef} className="pacin-style-2d-stage pacin-style-avatar-builder-stage" onPointerMove={(event) => { if (event.buttons) { const box = event.currentTarget.getBoundingClientRect(); update("rotY", ((event.clientX - box.left) / box.width - 0.5) * 120); update("rotX", ((event.clientY - box.top) / box.height - 0.5) * -60); } }}>
          <svg viewBox="0 0 300 460" role="img" aria-label="PacinGuy Productions- PcinGame Universe blank generic doll">
            <ellipse cx="150" cy="105" rx={58 + doll.faceShape * 0.18} ry="70" fill={doll.skin} fillOpacity=".35" stroke="#111" strokeWidth="3" />
            <path d="M118 108 Q135 98 145 108 M155 108 Q165 98 182 108" fill="none" stroke="#111" strokeWidth="3" />
            <path d="M132 140 Q150 151 168 140" fill="none" stroke={doll.lipColor} strokeWidth="4" />
            <path d="M150 176 L150 275 M150 195 L82 255 M150 195 L218 255 M150 275 L100 390 M150 275 L200 390" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" />
            <path d="M108 180 L192 180 L205 270 L95 270 Z" fill={doll.clothColor} fillOpacity=".35" stroke="#111" strokeWidth="2" strokeDasharray="7 5" />
            {doll.hairCut !== "Bald (Blank Template)" && <path d="M92 86 Q150 28 208 86 L202 126 L98 126Z" fill="#4b2a1f" fillOpacity=".7" stroke="#111" strokeWidth="2" />}
          </svg>
          <div className="pacin-style-2d-label"><span>{name}</span><span>{doll.body} · {doll.cloth}</span></div>
        </div>
        <div className="pacin-style-2d-actions">
          <button type="button" onClick={() => setPose("idle")} className={pose === "idle" ? "active" : ""}>IDLE</button>
          <button type="button" onClick={() => setPose("action")} className={pose === "action" ? "active" : ""}>ACTION POSE</button>
          <button type="button" onClick={() => setPose("tpose")} className={pose === "tpose" ? "active" : ""}>T-POSE</button>
          <button type="button" onClick={captureToCard}>📸 CAPTURE TO CARD</button>
          <button type="button" onClick={generateFor3D} className="primary">★ GENERATE TO 3D MANNEQUIN</button>
        </div>
        <div className="pacin-style-avatar-readout">Drag to rotate 3D · ROT Y {doll.rotY.toFixed(0)}° · TILT X {doll.rotX.toFixed(0)}° · {doll.title}</div>
      </section>
      <PacinStyleBlankAvatar3D generated={generatedFor3D} pose={pose} name={name} />
      <PacinPersonPractice />

      <div className="pacin-style-creator-grid">
        <aside className="pacin-style-controls">
          <details className="pacin-style-cluster-overview"><summary>CLUSTER OVERVIEW <small>tap avatar to jump</small></summary><div className="pacin-style-cluster-grid">
            {([
              ["hair", "HAIR", "Cut · color · length"],
              ["face", "FACE", "Eyes · lips · makeup"],
              ["nails", "NAILS", "Shape · finish · art"],
              ["outfit", "OUTFIT", "Top · bottom · fabric"],
              ["shoes", "SHOES", "Heels · platforms · barefoot"],
            ] as const).map(([cluster, label, detail]) => <button type="button" key={cluster} className={activeCluster === cluster ? "active" : ""} onClick={() => selectCluster(cluster)}><b>{label}</b><small>{detail}</small></button>)}
          </div></details>
          <details><summary>1. NAME + METADATA <small>(Operator)</small></summary><div className="pacin-style-section-body">
            <input value={doll.name} placeholder="Doll Name" maxLength={28} onChange={(event) => { update("name", event.target.value); validatePG(event.target.value); }} />
            <input value={doll.title} placeholder="Avatar title" maxLength={32} onChange={(event) => { update("title", event.target.value); validatePG(event.target.value); }} />
            {fieldLabel("Coolness", String(doll.coolness), (value) => update("coolness", Number(value)), ["1", "2", "3", "4", "5"])}
            <input value={doll.tags} placeholder="Tags: cherry-cola, cyber, coquette" onChange={(event) => { update("tags", event.target.value); validatePG(event.target.value); }} />
            <textarea value={doll.description} placeholder="Description / style story / inspiration..." onChange={(event) => { update("description", event.target.value); validatePG(event.target.value); }} />
            <div className={pgBlocked ? "pacin-style-status bad" : "pacin-style-status"}>{status}</div>
          </div></details>

          <details><summary className="pink">2. FACE — MAKEUP PRACTICE STUDIO</summary><div className="pacin-style-section-body">
            <label>Face chart mode <input type="checkbox" checked={faceChartMode} onChange={(event) => setFaceChartMode(event.target.checked)} /> Standard blank guide</label>
            {fieldLabel("Chart type", faceChartType, setFaceChartType, ["Standard Bald", "With Neck", "Full Body Croquis"])}
            <label>Face shape <input type="range" min="0" max="100" value={doll.faceShape} onChange={(event) => update("faceShape", Number(event.target.value))} /></label>
            <label>Skin <input type="color" value={doll.skin} onChange={(event) => update("skin", event.target.value)} /></label>
            {fieldLabel("Eyes", doll.eye, (value) => update("eye", value), ["Almond", "Round", "Monolid", "Starry RyGan", "Cyber Slit"])}
            {fieldLabel("Lips", doll.lip, (value) => update("lip", value), ["Soft", "Full", "Heart", "Gloss Overline"])}
            <p className="pacin-style-mini-heading">Makeup layers — practice on face</p>
            <div className="pacin-style-chip-grid">{makeupButtons.map((button) => <button type="button" key={button} className={doll.makeup === button ? "active" : ""} onClick={() => update("makeup", button)}>{button}</button>)}</div>
            <label>Opacity <input type="range" min="0" max="100" value={doll.makeupOpacity} onChange={(event) => update("makeupOpacity", Number(event.target.value))} /></label>
            <label>Lip color <input type="color" value={doll.lipColor} onChange={(event) => update("lipColor", event.target.value)} /></label>
            <label>Lash drama <input type="range" min="0" max="100" value={doll.lashDrama} onChange={(event) => update("lashDrama", Number(event.target.value))} /></label>
          </div></details>

          <details><summary>3. BODY — LINE FIGURE MORPHS + DRESS</summary><div className="pacin-style-section-body">
            {fieldLabel("Body type", doll.body, (value) => update("body", value), ["Standard", "Petite", "Tall Slim", "Curvy", "Athletic", "Chibi RyGan", "Star Wide"])}
            <p className="pacin-style-morph-note">These sliders change the line-figure proportions, not just the colors.</p>
            <label>Height {doll.height}cm <input type="range" min="140" max="200" value={doll.height} onChange={(event) => update("height", Number(event.target.value))} /></label>
            <label>Shoulders {doll.shoulders} <input type="range" min="70" max="140" value={doll.shoulders} onChange={(event) => update("shoulders", Number(event.target.value))} /></label>
            <label>Waist {doll.waist} <input type="range" min="60" max="130" value={doll.waist} onChange={(event) => update("waist", Number(event.target.value))} /></label>
            <label>Hips {doll.hips} <input type="range" min="70" max="130" value={doll.hips} onChange={(event) => update("hips", Number(event.target.value))} /></label>
            <label>Torso length {doll.torso} <input type="range" min="70" max="130" value={doll.torso} onChange={(event) => update("torso", Number(event.target.value))} /></label>
            <label>Leg spread {doll.legSpread} <input type="range" min="10" max="80" value={doll.legSpread} onChange={(event) => update("legSpread", Number(event.target.value))} /></label>
            <label>Arm length {doll.armLength} <input type="range" min="70" max="130" value={doll.armLength} onChange={(event) => update("armLength", Number(event.target.value))} /></label>
            <label>Head size {doll.headSize} <input type="range" min="70" max="150" value={doll.headSize} onChange={(event) => update("headSize", Number(event.target.value))} /></label>
            <p className="pacin-style-mini-heading">Dress your body</p><div className="pacin-style-chip-grid">{clothButtons.map((button) => <button type="button" key={button} className={doll.cloth === button ? "active" : ""} onClick={() => update("cloth", button)}>{button}</button>)}</div>
            {fieldLabel("Fabric", doll.fabric, (value) => update("fabric", value), ["Tech-wear", "Denim", "Metallic Chrome", "Velvet Cherry-Cola", "Copper Satin"])}
            <label>Color <input type="color" value={doll.clothColor} onChange={(event) => update("clothColor", event.target.value)} /></label>
            {fieldLabel("Hair", doll.hairCut, (value) => update("hairCut", value), ["Bald (Blank Template)", "Natural", "Bob", "Butterfly Cut", "Long Layers", "Braids", "Locs", "RyGan Shag Long"])}
            {fieldLabel("Hair color", doll.hairColor, (value) => update("hairColor", value), ["Cherry-Cola", "Copper", "Neon Split", "Black"])}
            <div className="pacin-style-chip-grid">{tattoos.map((tattoo) => <button type="button" key={tattoo} className={doll.tattoos.includes(tattoo) ? "active" : ""} onClick={() => update("tattoos", doll.tattoos.includes(tattoo) ? doll.tattoos.filter((item) => item !== tattoo) : [...doll.tattoos, tattoo])}>{tattoo}</button>)}</div>
          </div></details>

          <details><summary>3A. AVATAR METRICS + 3D POSE</summary><div className="pacin-style-section-body">
            <div className="pacin-style-metric-grid">
              <label>Power {doll.power}<input type="range" min="0" max="99" value={doll.power} onChange={(event) => update("power", Number(event.target.value))} /></label>
              <label>Speed {doll.speed}<input type="range" min="0" max="99" value={doll.speed} onChange={(event) => update("speed", Number(event.target.value))} /></label>
              <label>Style {doll.style}<input type="range" min="0" max="99" value={doll.style} onChange={(event) => update("style", Number(event.target.value))} /></label>
            </div>
            <label>Rotate Y {doll.rotY.toFixed(0)}°<input type="range" min="-60" max="60" value={doll.rotY} onChange={(event) => update("rotY", Number(event.target.value))} /></label>
            <label>Tilt X {doll.rotX.toFixed(0)}°<input type="range" min="-30" max="30" value={doll.rotX} onChange={(event) => update("rotX", Number(event.target.value))} /></label>
            <p className="pacin-style-morph-note">Avatar metrics are carried into the trading card. Drag the live preview to rotate the 3D presentation.</p>
          </div></details>

          <details><summary>3B. SOLE AVATAR GENERATOR · {AVATAR_BUILDER_PARAM_COUNT} PARAMS</summary><div className="pacin-style-section-body pacin-style-sole-generator">
            <p className="pacin-style-coordinate-contract">{AVATAR_COORDINATE_SYSTEM}</p>
            <p className="pacin-style-morph-note">Anatomically plausible ranges are clamped live to reduce mesh intersections: waist ≥ chest × 0.65, shoulders ≤ waist × 1.3, arms ≤ height × 0.45.</p>
            <div className="pacin-style-sole-spec-grid">
              {AVATAR_METRIC_KEYS.map((key) => { const spec = SPECS[key]; const value = avatarSpecs[key]; return <label key={key}>{spec.label} <span>{value}{spec.unit}</span><input type="range" min={spec.min} max={spec.max} step={spec.inc} value={value} onChange={(event) => updateAvatarSpec(key, Number(event.target.value))} /><small>{spec.note}</small></label>; })}
            </div>
            <button type="button" onClick={() => setAvatarSpecs(clampAvatarSpecs({}))}>RESET ANATOMICAL DEFAULTS</button>
          </div></details>

          <details><summary>4. NAILS + SHOES CLUSTER</summary><div className="pacin-style-section-body">
            {fieldLabel("Nail style", doll.nailStyle, (value) => update("nailStyle", value), ["Bare", "Short Gloss", "Almond Chrome", "Square Tips", "Star Art"])}
            {fieldLabel("Shoes", doll.shoeStyle, (value) => update("shoeStyle", value), ["Barefoot", "Sneakers", "Platform Boots", "Heels", "Tech Runners"])}
          </div></details>

          <details><summary className="dark">5. ACCESSORIES + BLACKBERRY ELITE QWERTY</summary><div className="pacin-style-section-body">
            <div className="pacin-style-accessory-grid">{accessories.map((accessory) => <label key={accessory}><input type="checkbox" checked={doll.accessories.includes(accessory)} onChange={() => update("accessories", doll.accessories.includes(accessory) ? doll.accessories.filter((item) => item !== accessory) : [...doll.accessories, accessory])} /> {accessory}</label>)}</div>
            <label className="pacin-style-qwerty"><input type="checkbox" checked={doll.blackberry} onChange={(event) => update("blackberry", event.target.checked)} /> Equip Elite QWERTY</label>
            {fieldLabel("QWERTY color", doll.bbColor, (value) => update("bbColor", value), ["Classic Black", "Chrome Frost", "Cherry-Cola Red", "Copper Gold", "Pink Coquette"])}
          </div></details>
        </aside>

        <section className="pacin-style-doll-column">
          <div className="pacin-style-cluster-toolbar" aria-label="Avatar clusters">
            {(["hair", "face", "nails", "outfit", "shoes"] as StyleCluster[]).map((cluster) => <button type="button" key={cluster} className={activeCluster === cluster ? "active" : ""} onClick={() => selectCluster(cluster)}>{cluster.toUpperCase()}</button>)}
            <button type="button" onClick={() => { blankTemplate(); setQuickPanelOpen(false); }}>Blank template</button><button type="button" className={faceChartMode ? "active" : ""} onClick={() => setFaceChartMode((value) => !value)}>Face chart</button>
          </div>
          <div className="pacin-style-doll-stage">
            <img src={activeLogo.src} alt="PacinGuy Productions- PcinGame Universe" />
            {faceChartMode && <div className={`pacin-style-face-chart ${faceChartType === "Full Body Croquis" ? "croquis" : ""}`} aria-label="Standard blank face chart">
              <svg viewBox="0 0 380 680" aria-hidden="true"><path className="face-chart-head" d="M90 75 Q190 30 290 75 Q310 130 300 200 Q285 275 190 300 Q95 275 80 200 Q70 130 90 75Z" /><path d="M120 150 Q150 138 178 150 M202 150 Q230 138 260 150 M145 180 Q190 168 235 180 M170 225 Q190 235 210 225" /><path d="M165 300 L215 300 L220 340 L160 340" /></svg><span>FACE · EYES · LIPS</span></div>}
            <svg className="pacin-style-human-line-art" style={{ transform: `translateY(${(168 - doll.height) * 1.2}px) scale(${(doll.shoulders + doll.hips) / 200}, ${doll.torso / 100})` }} viewBox="0 0 380 720" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="190" cy="120" r="43" /><path d="M190 163 C160 188 151 225 158 285 L162 365 C166 404 178 430 190 454 C202 430 214 404 218 365 L222 285 C229 225 220 188 190 163 M158 205 L72 235 L25 220 M222 205 L308 235 L355 220 M162 365 C175 380 182 390 190 400 C198 390 205 380 218 365 M190 454 L137 560 L92 655 M190 454 L243 560 L288 655" />
              </g>
            </svg>
            <div className="pacin-style-doll-glow" style={{ background: doll.skin }} />
            <div className="pacin-style-doll-silhouette"><span className="hair" /><span className="face" /><span className="outfit" style={{ background: doll.clothColor, width: `calc(${doll.waist}% + 52px)` }} /><span className="accessory">{doll.blackberry ? "⌨" : "✦"}</span></div>
            <div className="pacin-style-hotspot-layer" aria-label="Proximity editor hotspots">
              <button type="button" className={`pacin-style-hotspot face ${selectedZone === "face" ? "selected" : ""}`} onClick={() => setSelectedZone("face")} aria-label="Edit face">FACE</button>
              <button type="button" className={`pacin-style-hotspot body ${selectedZone === "body" ? "selected" : ""}`} onClick={() => setSelectedZone("body")} aria-label="Edit body and clothing">BODY</button>
              <button type="button" className={`pacin-style-hotspot accessories ${selectedZone === "accessories" ? "selected" : ""}`} onClick={() => setSelectedZone("accessories")} aria-label="Edit accessories">OPS</button>
              {selectedZone && <div className="pacin-style-proximity-panel">
                <div className="pacin-style-proximity-header"><b>{selectedZone === "face" ? "FACE / MAKEUP" : selectedZone === "body" ? "BODY / FIT" : "ACCESSORIES / OPS"}</b><button type="button" onClick={() => setSelectedZone(null)} aria-label="Close proximity editor">×</button></div>
                {selectedZone === "face" && <div className="pacin-style-proximity-controls">
                  <label>Eye<select value={doll.eye} onChange={(event) => update("eye", event.target.value)}><option>Almond</option><option>Round</option><option>Monolid</option><option>Starry RyGan</option><option>Cyber Slit</option></select></label>
                  <label>Makeup<select value={doll.makeup} onChange={(event) => update("makeup", event.target.value)}>{makeupButtons.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label>Lip color<input type="color" value={doll.lipColor} onChange={(event) => update("lipColor", event.target.value)} /></label>
                </div>}
                {selectedZone === "body" && <div className="pacin-style-proximity-controls">
                  <label>Outfit<select value={doll.cloth} onChange={(event) => update("cloth", event.target.value)}>{clothButtons.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label>Body<select value={doll.body} onChange={(event) => update("body", event.target.value)}><option>Standard</option><option>Petite</option><option>Tall Slim</option><option>Curvy</option><option>Athletic</option><option>Chibi RyGan</option></select></label>
                  <label>Color<input type="color" value={doll.clothColor} onChange={(event) => update("clothColor", event.target.value)} /></label>
                </div>}
                {selectedZone === "accessories" && <div className="pacin-style-proximity-controls">
                  <label><input type="checkbox" checked={doll.blackberry} onChange={(event) => update("blackberry", event.target.checked)} /> Elite QWERTY</label>
                  <p>Quick-toggle accessories from the operator panel.</p>
                  <button type="button" onClick={() => update("accessories", doll.accessories.length ? [] : ["Smartphone 2026", "BlackBerry Elite QWERTY"])}> {doll.accessories.length ? "Clear accessories" : "Equip core kit"}</button>
                </div>}
              </div>}
            </div>
            <div className="pacin-style-doll-label"><span>{name}</span><span>{stars}</span></div>
            <div className="pacin-style-doll-meta">{doll.eye} · {doll.makeup} · {styleSummary}</div>
          </div>
          <div className="pacin-style-proximity-hint">Tap <b>FACE</b>, <b>BODY</b>, or <b>OPS</b> on the figure for proximity controls.</div>
          <div className="pacin-style-doll-actions"><button type="button" onClick={collapseAllDetails}><RefreshCw size={15} /> Collapse all</button><button type="button" onClick={() => setMiniPreviewVisible(true)}><Sparkles size={15} /> Show mini preview</button><button type="button" onClick={randomizeDoll}><WandSparkles size={15} /> Randomize doll</button><button type="button" onClick={saveDoll}><Save size={15} /> Save to registry</button><button type="button" onClick={randomizeLogo}><Dices size={15} /> Random logo</button></div>
        </section>

        <aside className="pacin-style-card-column">
          <div className="pacin-style-card-heading"><div><h2>Trading Card Export</h2><p>Your doll as a collectible card. JSON + print/PDF + share.</p></div><ShieldCheck size={20} /></div>
          <div className="pacin-style-trading-card">
            <div className="pacin-style-card-top"><span>PACINPEOPLE TRADING CARD // ELITE</span><span>{stars}</span></div>
            <div className="pacin-style-card-main"><img src={activeLogo.src} alt="PacinGuy Productions- PcinGame Universe" /><div><h3>{name}</h3><b>{styleSummary}</b><p>{doll.tags || "No tags yet"}</p><p>{doll.description || "A new PacinStyle identity is ready for its story."}</p><div className="pacin-style-card-bb">BLACKBERRY ELITE<br /><span>{doll.blackberry ? doll.bbColor : "Not equipped"}</span></div></div></div>
            <div className="pacin-style-card-footer"><span>ID: PACIN_{activeLogoIndex + 1}{doll.coolness}{doll.height}</span><span>PG SAFE · RYGAN</span></div>
          </div>
          {capturedCard && <div className="pacin-style-capture-card"><b>SCREENSHOT CAPTURED · TRADING CARD</b><img src={capturedCard} alt="PacinGuy Productions- PcinGame Universe" /><div><button type="button" onClick={downloadCapturedPng}>Download PNG</button><button type="button" onClick={() => setCapturedCard(null)}>Clear</button></div></div>}
          <div className="pacin-style-export-grid"><button type="button" onClick={downloadCard} disabled={pgBlocked}><Download size={13} /> Card JSON</button><button type="button" onClick={() => window.print()}><Download size={13} /> Card PDF</button><button type="button" onClick={() => navigator.share?.({ title: `PacinStyle: ${name}`, text: `${name} · ${styleSummary}` })}><Heart size={13} /> Share</button></div>
          <h3 className="pacin-style-registry-title">PacinPeople Registry ({registry.length})</h3>
          <div className="pacin-style-registry">{registry.length === 0 ? <p>No saved dolls yet. Build one and save it here.</p> : registry.map((saved) => <button type="button" key={saved.id} onClick={() => setDoll(saved)}><b>{saved.name || "Unnamed Doll"}</b><small>{saved.body} · {saved.cloth}</small></button>)}</div>
        </aside>
      </div>

      <footer className="pacin-style-creator-footer"><span><Sparkles size={13} /> Active logo: {activeLogo.label}</span><span>Random logo actions: {randomActionCount}</span><span><Heart size={13} /> Local-first creator workspace</span></footer>
    </main>
  );
}
