import { useEffect, useState } from "react";
import { Circle, Palette, RotateCcw, Share2, Sparkles, Trash2, Undo2 } from "lucide-react";
import { useLocation } from "wouter";
import PacingOsHeader from "@/components/PacingOsHeader";
import { PACINCHAIN_LOGO } from "@/const";

const TEMPLATES = [
  { id: 0, name: "HEX BLOOM", shape: "⬡", desc: "Hex + vine", base: "#0A1F14" },
  { id: 1, name: "CIRCLE POP", shape: "◎", desc: "Classic round", base: "#0F281A" },
  { id: 2, name: "HEART SPROUT", shape: "♥", desc: "Cute heart", base: "#1F1220" },
  { id: 3, name: "STAR BLAZE", shape: "★", desc: "Star power", base: "#221E10" },
  { id: 4, name: "DIAMOND CUT", shape: "⬔", desc: "Clean diamond", base: "#0A1E22" },
  { id: 5, name: "PAW BLOOM", shape: "🐾", desc: "Friendly paw", base: "#0A2516" },
  { id: 6, name: "CLOUD PUFF", shape: "☁", desc: "Soft cloud", base: "#0F1E2A" },
  { id: 7, name: "MOON GLAM", shape: "◑", desc: "Night crescent", base: "#18122A" },
  { id: 8, name: "SHIELD VINE", shape: "⬣", desc: "Tactical shield", base: "#0A1F14" },
  { id: 9, name: "BUBBLE POP", shape: "◍", desc: "Rounded pop", base: "#0A1F14" },
  { id: 10, name: "LEAF CREST", shape: "🍃", desc: "Leaf crest", base: "#0B1E12" },
  { id: 11, name: "FLOWER CORE", shape: "✿", desc: "Flower core", base: "#1F1220" },
  { id: 12, name: "LIGHTNING", shape: "⚡", desc: "Electric mark", base: "#221E10" },
  { id: 13, name: "CRYSTAL", shape: "◬", desc: "Crystal cut", base: "#0A1E22" },
  { id: 14, name: "SPIRIT BLOOM", shape: "◈", desc: "Spirit bloom", base: "#06120A" },
  { id: 15, name: "ORANGE BLAZE", shape: "⬟", desc: "Orange signal", base: "#1E140A" },
  { id: 16, name: "CYAN CORE", shape: "⬢", desc: "Cyan signal", base: "#0A1E22" },
  { id: 17, name: "TIGER STRIPE", shape: "🐯", desc: "Striped charge", base: "#1E140A" },
  { id: 18, name: "OCEAN DROP", shape: "💧", desc: "Ocean drop", base: "#0A1E22" },
  { id: 19, name: "SUNBURST", shape: "☀", desc: "Warm burst", base: "#221E10" },
  { id: 20, name: "GALAXY RING", shape: "🪐", desc: "Orbital ring", base: "#12101E" },
  { id: 21, name: "FIRE VINE", shape: "🔥", desc: "Fire vine", base: "#1E0F0A" },
  { id: 22, name: "ICE BLOOM", shape: "❄", desc: "Ice bloom", base: "#0A1E22" },
  { id: 23, name: "NEON SKULL", shape: "☠", desc: "Neon mark", base: "#0A0A0A" },
  { id: 24, name: "CROWN CUT", shape: "♛", desc: "Crown cut", base: "#1E1A0A" },
  { id: 25, name: "WING SPROUT", shape: "🪽", desc: "Wing sprout", base: "#0A2516" },
  { id: 26, name: "BUTTERFLY HEX", shape: "🦋", desc: "Butterfly hex", base: "#1F1220" },
  { id: 27, name: "ROCKET BLOOM", shape: "🚀", desc: "Rocket bloom", base: "#0F1E2A" },
  { id: 28, name: "BLOOM SHELL", shape: "🐚", desc: "Shell bloom", base: "#0A1F14" },
  { id: 29, name: "CYBER HEART", shape: "💚", desc: "Cyber heart", base: "#06120A" },
] as const;

const RINGS = [
  { id: 0, name: "CLASSIC SILVER", icon: "○", col: "#C0C0C0", type: "ring" },
  { id: 1, name: "GOLD BLOOM", icon: "◎", col: "#FFD700", type: "ring" },
  { id: 2, name: "NEON GREEN CHAIN", icon: "⛓", col: "#22C55E", type: "chain" },
  { id: 3, name: "ROSE GOLD", icon: "◍", col: "#B76E79", type: "ring" },
  { id: 4, name: "BLACK TACTICAL", icon: "⬡", col: "#222222", type: "ring" },
  { id: 5, name: "RAINBOW BLING", icon: "🌈", col: "#F472B6", type: "chain" },
  { id: 6, name: "VINE WRAP", icon: "🌿", col: "#4ADE80", type: "chain" },
] as const;

const STICKERS = [
  { id: 0, icon: "🌸", name: "Cherry Bloom", cat: "flower" },
  { id: 1, icon: "🌼", name: "Daisy Pop", cat: "flower" },
  { id: 2, icon: "🌻", name: "Sun Blaze", cat: "flower" },
  { id: 3, icon: "🍀", name: "Lucky Leaf", cat: "plant" },
  { id: 4, icon: "🌿", name: "Vine Sprout", cat: "plant" },
  { id: 5, icon: "✿", name: "Mini Bloom", cat: "flower" },
  { id: 6, icon: "💎", name: "Diamond Bling", cat: "bling" },
  { id: 7, icon: "⭐", name: "Star Spark", cat: "bling" },
  { id: 8, icon: "⚡", name: "Neon Zap", cat: "neon" },
  { id: 9, icon: "💚", name: "Heart Sprout", cat: "bling" },
  { id: 10, icon: "🦋", name: "Butter Bloom", cat: "plant" },
  { id: 11, icon: "🍃", name: "Leaf Whirl", cat: "plant" },
] as const;

const TEXTURES = ["MATTE", "GLOSSY", "GLITTER", "HOLO", "NEON GLOW", "VELVET", "METALLIC"] as const;
const COLORS = ["#22C55E", "#4ADE80", "#F472B6", "#FDE68A", "#7DD3FC", "#A78BFA", "#FB7185", "#86EFAC", "#FFFFFF"] as const;
const ANIMATIONS = ["NONE", "PULSE RAINBOW", "PULSE NEON", "SPIN", "BOUNCE", "GLOW BREATHE", "BLINK BLING"] as const;
type DialKey = "templates" | "rings" | "stickers" | "colors" | "textures" | "animations";
type PlacedSticker = { id: number; stickerId: number; color: string; texture: string; animation: string; x: number; y: number; size: number };

export const PACINCHAIN_VERSION = "2.0.0";
export const PACINCHAIN_TEMPLATE_COUNT = TEMPLATES.length;
export const PACINCHAIN_RING_COUNT = RINGS.length;

export default function PacinChain() {
  const [, navigate] = useLocation();
  const [template, setTemplate] = useState<(typeof TEMPLATES)[number]>(TEMPLATES[0]);
  const [ring, setRing] = useState<(typeof RINGS)[number]>(RINGS[0]);
  const [placed, setPlaced] = useState<PlacedSticker[]>([]);
  const [activeSticker, setActiveSticker] = useState<(typeof STICKERS)[number]>(STICKERS[0]);
  const [color, setColor] = useState<string>(COLORS[0]);
  const [texture, setTexture] = useState<string>(TEXTURES[0]);
  const [animation, setAnimation] = useState<string>(ANIMATIONS[0]);
  const [dialOpen, setDialOpen] = useState<DialKey | null>("templates");
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    if (!shareMessage) return;
    const timer = window.setTimeout(() => setShareMessage(""), 2500);
    return () => window.clearTimeout(timer);
  }, [shareMessage]);

  const addSticker = () => {
    setPlaced((current) => [...current, {
      id: Date.now() + Math.round(Math.random() * 1000),
      stickerId: activeSticker.id,
      color,
      texture,
      animation,
      x: Math.random() * 60 + 20,
      y: Math.random() * 60 + 20,
      size: Math.random() * 0.5 + 0.8,
    }]);
  };

  const shareWhatsApp = async () => {
    const stickerIcons = placed.map((item) => STICKERS.find((sticker) => sticker.id === item.stickerId)?.icon ?? "").join("");
    const message = `🌿✿ PACINCHAIN CREATION ✿🌿\nTemplate: ${template.name} ${template.shape}\nRing: ${ring.name} ${ring.icon}\nStickers: ${placed.length} placed ${stickerIcons}\nTextures: ${Array.from(new Set(placed.map((item) => item.texture))).join(", ") || "MATTE"}\nMade in PACINGUY BLOOM OS v2.0.0 🌱`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "PacinChain creation", text: message });
        setShareMessage("Share sheet ready");
      } else {
        await navigator.clipboard.writeText(message);
        setShareMessage("Creation copied — paste it into WhatsApp");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareMessage("Share was unavailable — creation remains local");
    }
  };

  const dialItems: Array<{ key: DialKey; icon: string; label: string }> = [
    { key: "templates", icon: "⬡", label: "SHAPES" },
    { key: "rings", icon: "○", label: "RINGS" },
    { key: "stickers", icon: "🌸", label: "STICK" },
    { key: "colors", icon: "🎨", label: "COLOR" },
    { key: "textures", icon: "◈", label: "TEXTURE" },
    { key: "animations", icon: "✦", label: "ANIM" },
  ];

  return <main className="pacin-chain-page">
    <PacingOsHeader moduleKey="PacinChain" logoSrc={PACINCHAIN_LOGO} status="30 templates · 7 rings · local creation lab" onReset={() => setPlaced([])} />
    <section className="pacin-chain-panel">
      <header className="pacin-chain-brand"><img src={PACINCHAIN_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><strong>PACINCHAIN // KEYCHAIN LAB</strong><span>🌿 BLOOM OS · CREATE A POCKET-SIZE SIGNAL</span></div><button type="button" onClick={() => void shareWhatsApp()}><Share2 size={15} /> SHARE</button></header>
      <div className="pacin-chain-metrics"><span>MODULE 57</span><span>{TEMPLATES.length} TEMPLATES</span><span>{RINGS.length} RINGS</span><span>LOCAL-FIRST</span></div>

      <section className="pacin-chain-preview" aria-label="PacinChain print bed preview">
        <div className="pacin-chain-console-top"><span>● REC · PRINT BED · {template.name} · {ring.name}</span><i><b /><b /><b /></i></div>
        <div className="pacin-chain-bed" style={{ backgroundColor: template.base }}>
          <span className="pacin-chain-ring" style={{ color: ring.col }}>{ring.icon}</span>
          <div className={`pacin-chain-template texture-${texture.toLowerCase().replaceAll(" ", "-")}`} style={{ borderColor: ring.col, backgroundColor: template.base }}>
            <span className="pacin-chain-template-shape" style={{ color }}>{template.shape}</span>
            {placed.map((item) => {
              const sticker = STICKERS[item.stickerId] ?? STICKERS[0];
              return <span key={item.id} className={`pacin-chain-placed anim-${item.animation.toLowerCase().replaceAll(" ", "-")}`} style={{ left: `${item.x}%`, top: `${item.y}%`, transform: `scale(${item.size})`, color: item.color, textShadow: item.texture === "NEON GLOW" ? `0 0 12px ${item.color}` : undefined }} title={`${sticker.name} · ${item.texture}`}><b>{sticker.icon}</b>{item.texture === "GLITTER" && <i>✨</i>}</span>;
            })}
          </div>
          <div className="pacin-chain-bed-grid">┈┈ PRINT BED ┈┈┈</div>
        </div>
        <div className="pacin-chain-bed-controls"><button type="button" onClick={() => setPlaced([])}><Trash2 size={13} /> CLEAR</button><button type="button" onClick={() => setPlaced((current) => current.slice(0, -1))} disabled={placed.length === 0}><Undo2 size={13} /> UNDO</button><span>{placed.length} STICKERS · {texture}</span></div>
      </section>

      <section className="pacin-chain-dial" aria-label="PacinChain console controls">
        <button type="button" className="pacin-chain-dial-title" onClick={() => setDialOpen(dialOpen ? null : "templates")}>[ ○ 3D CONSOLE DIAL · TAP TO OPEN ○ ]</button>
        <div className="pacin-chain-dial-wheel">
          {dialItems.map((item) => <button type="button" key={item.key} className={dialOpen === item.key ? "active" : ""} onClick={() => setDialOpen(item.key)}><span>{item.icon}</span><small>{item.label}</small></button>)}
          <div className="pacin-chain-dial-center"><strong>{template.shape}</strong><small>{placed.length} BLING</small></div>
        </div>
      </section>

      {dialOpen === "templates" && <section className="pacin-chain-choice-grid" aria-label="Keychain templates">{TEMPLATES.map((item) => <button type="button" key={item.id} className={template.id === item.id ? "active" : ""} onClick={() => setTemplate(item)}><b style={{ color: item.base === "#06120A" ? "#86EFAC" : color }}>{item.shape}</b><span>{item.name}</span><small>{item.desc}</small></button>)}</section>}
      {dialOpen === "rings" && <section className="pacin-chain-choice-grid" aria-label="Ring and chain options">{RINGS.map((item) => <button type="button" key={item.id} className={ring.id === item.id ? "active" : ""} onClick={() => setRing(item)}><b style={{ color: item.col }}>{item.icon}</b><span>{item.name}</span><small>{item.type.toUpperCase()}</small></button>)}</section>}
      {dialOpen === "stickers" && <section className="pacin-chain-choice-grid" aria-label="Sticker options">{STICKERS.map((item) => <button type="button" key={item.id} className={activeSticker.id === item.id ? "active" : ""} onClick={() => setActiveSticker(item)}><b>{item.icon}</b><span>{item.name}</span><small>{item.cat.toUpperCase()}</small></button>)}</section>}
      {dialOpen === "colors" && <section className="pacin-chain-swatch-panel" aria-label="Color options">{COLORS.map((item) => <button type="button" key={item} className={color === item ? "active" : ""} onClick={() => setColor(item)} style={{ backgroundColor: item }} aria-label={`Use color ${item}`} />)}</section>}
      {dialOpen === "textures" && <section className="pacin-chain-pill-grid" aria-label="Texture options">{TEXTURES.map((item) => <button type="button" key={item} className={texture === item ? "active" : ""} onClick={() => setTexture(item)}><Circle size={13} /> {item}</button>)}</section>}
      {dialOpen === "animations" && <section className="pacin-chain-pill-grid" aria-label="Animation options">{ANIMATIONS.map((item) => <button type="button" key={item} className={animation === item ? "active" : ""} onClick={() => setAnimation(item)}><Sparkles size={13} /> {item}</button>)}</section>}

      <section className="pacin-chain-actions"><button type="button" onClick={addSticker}><Palette size={16} /> ADD {activeSticker.icon} {activeSticker.name.toUpperCase()}</button><button type="button" onClick={() => setPlaced([])}><RotateCcw size={16} /> RESET BED</button><button type="button" onClick={() => void shareWhatsApp()}><Share2 size={16} /> SHARE VIA WHATSAPP</button></section>
      {shareMessage && <p className="pacin-chain-share-status" role="status">{shareMessage}</p>}
      <p className="pacin-chain-note">Local creation lab · no payment flow · every design stays on this device until you choose to share it.</p>
    </section>
  </main>;
}
