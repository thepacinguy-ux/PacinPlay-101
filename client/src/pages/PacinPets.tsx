import { useEffect, useRef, useState } from "react";
import { ArrowLeft, HeartPulse, Info, Mail, Sparkles, Volume2, VolumeX, Zap } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { PACINPETS_LOGO, PACINPETS_PIXEL_ROSTER } from "@/const";
import { applyPacinPetAction, applyPacinPetTrick, createPacinPetState, PACINPET_ACTIONS, PACINPET_TRICKS, renamePacinPet, type PacinPetAction, type PacinPetState, type PacinPetTrick } from "@shared/pacinPets";

const ACTION_COLORS: Record<string, string> = { green: "#22c55e", gold: "#facc15", cyan: "#22d3ee", red: "#f87171", magenta: "#f0abfc", orange: "#fb923c", maroon: "#f43f5e" };
const VOCAB = ["Kinetic energy stable, Operator.", "Sludge detected. Requesting purge.", "Awaiting Riposte command.", "Capital reserves optimal.", "Scanning perimeter... all clear.", "Wag gwan, Operator?"];
const PET_PROFILES = [
  { id: "nightshift-evo", name: "NightShift", system: "BAT-07 // NIGHTSHIFT", role: "Dark-mode watcher", image: "/manus-storage/93264_67becd01.jpg", evolutionImages: ["/manus-storage/93266_b0f9593a.jpg", "/manus-storage/93264_67becd01.jpg"], fallback: "🦇", tips: ["Rest helps restore nocturnal energy.", "Dream Sync advances the night cycle."] },
  { id: "bearware-evo", name: "Bearware", system: "BEAR-08 // BEARWARE", role: "Warm-base operator", image: "/manus-storage/93257_32213290.jpg", evolutionImages: ["/manus-storage/93266_b0f9593a.jpg", "/manus-storage/93257_32213290.jpg"], fallback: "🐻", tips: ["Nurture actions reinforce base stability."] },
  { id: "mochi-evo", name: "Mochi", system: "MOCHI-09 // MOCHI.OS", role: "Curious scanner", image: "/manus-storage/93267_b3cff6cc.jpg", evolutionImages: ["/manus-storage/93266_b0f9593a.jpg", "/manus-storage/93267_b3cff6cc.jpg"], fallback: "🐱", tips: ["Explore care actions to raise mood."] },
  { id: "aqua-evo", name: "Aqua Blob", system: "AQUA-10 // BLOB.BIN", role: "Fluid navigator", image: "/manus-storage/93262_86693e4d.jpg", evolutionImages: ["/manus-storage/93264_67becd01.jpg", "/manus-storage/93262_86693e4d.jpg"], fallback: "💧", tips: ["Balanced care keeps the fluid core bright."] },
  { id: "demmy-evo", name: "DEMMY", system: "DEMMY-01 // PROFILE.BIN", role: "Balanced baseline", image: "/manus-storage/93263_b6011681.jpg", evolutionImages: ["/manus-storage/93266_b0f9593a.jpg", "/manus-storage/93263_b6011681.jpg"], fallback: "🧭", tips: ["Fundamentals first: feed, clean, then calibrate."] },
  { id: "sparkle-evo", name: "Sparkle.rom", system: "UNICORN-11 // SPARKLE.ROM", role: "Mythic signal", image: "/manus-storage/93267_b3cff6cc.jpg", evolutionImages: ["/manus-storage/93266_b0f9593a.jpg", "/manus-storage/93267_b3cff6cc.jpg"], fallback: "🦄", tips: ["Tricks accelerate bond and sparkle output."] },
] as const;
const STAGES = [
  { name: "EGG", hours: 0, bond: 0, desc: "Simple egg with a visible sparkle." },
  { name: "BABY BLOB", hours: 1, bond: 5, desc: "Hatched: minimal blob stability online." },
  { name: "INFANT", hours: 3, bond: 15, desc: "Colour tint and larger eyes unlocked." },
  { name: "JUVENILE", hours: 6, bond: 30, desc: "Nubs, tail, and daily change routines begin." },
  { name: "TEEN", hours: 12, bond: 50, desc: "Brightening signal. Almost adult." },
  { name: "ADULT", hours: 24, bond: 75, desc: "Destination stage: companion fully online." },
  { name: "SUPER", hours: 48, bond: 120, desc: "Extra evolution tier with stronger aura." },
  { name: "MEGA", hours: 72, bond: 180, desc: "Mega tier: high-output companion mode." },
  { name: "MYTHIC", hours: 120, bond: 260, desc: "Mythic tier: final signal and slow glow." },
] as const;
const getStageIndex = (state: PacinPetState) => { let index = 0; for (let i = STAGES.length - 1; i >= 0; i -= 1) if ((state.ageHours ?? 0) >= STAGES[i].hours && (state.bond ?? 0) >= STAGES[i].bond) { index = i; break; } return index; };
const getPetCondition = (stats: PacinPetState["stats"]) => stats.health < 40 ? { key: "injured", label: "MED-PATCH REQUIRED" } : stats.energy < 25 ? { key: "tired", label: "LOW ENERGY" } : stats.hygiene < 35 ? { key: "messy", label: "SLUDGE BUILDUP" } : stats.mood < 35 ? { key: "low-mood", label: "MOOD RECOVERY" } : { key: "healthy", label: "OPTIMAL CONDITION" };

export default function PacinPets() {
  const [, navigate] = useLocation();
  const [pet, setPet] = useState<PacinPetState>(() => {
    try { const stored = localStorage.getItem("pacingame:pacinpets"); return stored ? JSON.parse(stored) as PacinPetState : createPacinPetState(); } catch { return createPacinPetState(); }
  });
  const [muted, setMuted] = useState(() => localStorage.getItem("pacingame:sound") === "false");
  const [selectedPetId, setSelectedPetId] = useState(() => localStorage.getItem("pacingame:pacinpets-profile") ?? PET_PROFILES[0].id);
  const [animation, setAnimation] = useState<PacinPetTrick | "idle">("idle");
  const [showTips, setShowTips] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animationTimerRef = useRef<number | null>(null);

  useEffect(() => { localStorage.setItem("pacingame:pacinpets", JSON.stringify(pet)); }, [pet]);
  useEffect(() => { localStorage.setItem("pacingame:pacinpets-profile", selectedPetId); }, [selectedPetId]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { const actionByKey: Record<string, PacinPetAction> = { f: "feed", p: "play", c: "clean", s: "heal" }; const action = actionByKey[event.key.toLowerCase()]; if (action && document.activeElement?.tagName !== "INPUT") performActionRef.current(action); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const performActionRef = useRef<(action: PacinPetAction) => void>(() => undefined);
  useEffect(() => { performActionRef.current = performAction; });
  useEffect(() => {
    const timer = window.setInterval(() => {
      setPet((current) => current.chat ? current : { ...current, chat: VOCAB[Math.floor(Math.random() * VOCAB.length)] });
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => () => { if (animationTimerRef.current !== null) window.clearTimeout(animationTimerRef.current); audioCtxRef.current?.close().catch(() => undefined); }, []);

  const playTone = (frequency: number, duration = 0.12) => {
    if (muted || typeof window === "undefined") return;
    try {
      const Ctor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = audioCtxRef.current ?? new Ctor(); audioCtxRef.current = ctx;
      if (ctx.state === "suspended") void ctx.resume();
      const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
      oscillator.type = "sine"; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.075, ctx.currentTime + 0.01); gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      oscillator.connect(gain).connect(ctx.destination); oscillator.start(); oscillator.stop(ctx.currentTime + duration + 0.02);
    } catch { /* Audio is optional and may be unavailable. */ }
  };

  const selectedPet = PET_PROFILES.find((profile) => profile.id === selectedPetId) ?? PET_PROFILES[0];
  const stageIndex = getStageIndex(pet); const stage = STAGES[stageIndex];
  const petImage = selectedPet.evolutionImages[Math.min(stageIndex, selectedPet.evolutionImages.length - 1)] ?? selectedPet.image;
  const condition = getPetCondition(pet.stats);
  const performAction = (action: PacinPetAction) => { setPet((current) => applyPacinPetAction(current, action)); playTone(action === "heal" ? 720 : action === "dream" ? 480 : 420, 0.11); };
  const resetPet = () => { setPet(createPacinPetState()); setAnimation("idle"); playTone(330, 0.12); };
  const performTrick = (trick: PacinPetTrick) => {
    setPet((current) => applyPacinPetTrick(current, trick)); setAnimation(trick); playTone(trick === "purge" ? 840 : 560, 0.14);
    if (trick === "dance") { window.setTimeout(() => playTone(690, 0.12), 160); window.setTimeout(() => playTone(820, 0.12), 320); }
    if (trick === "echo") window.setTimeout(() => playTone(760, 0.1), 180);
    if (animationTimerRef.current !== null) window.clearTimeout(animationTimerRef.current);
    animationTimerRef.current = window.setTimeout(() => setAnimation("idle"), trick === "dance" ? 2000 : 700);
  };

  return (
    <main className="pacinpets-shell">
      <header className="pacinpets-topbar">
        <button type="button" className="pacinpets-back" onClick={() => navigate("/")}><ArrowLeft size={16} /> PacinGame Hub</button>
        <div className="pacinpets-brand"><img src={PACINPETS_LOGO} alt="PacinPets" /><span>PACINPETS ENGINE</span></div>
        <button type="button" className="pacinpets-tip-trigger" onClick={() => setShowTips((current) => !current)} aria-label="Open companion tips"><Mail size={17} /><span className="pacinpets-tip-dot" /></button>
        <button type="button" className="pacinpets-info-trigger" onClick={() => setShowTips(true)} aria-label="Show companion info"><Info size={17} /></button>
        <button type="button" className="pacinpets-reset-trigger" onClick={resetPet} aria-label="Reset companion progress">↻</button>
        {showTips && <aside className="pacinpets-tip-box" role="status"><strong>{selectedPet.name} // FIELD TIPS</strong>{selectedPet.tips.map((tip) => <p key={tip}>{tip}</p>)}</aside>}
        <button type="button" className="pacinpets-sound" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacingame:sound", String(!next)); if (!next) playTone(520, 0.08); }} aria-label={muted ? "Enable PacinPets sound" : "Mute PacinPets sound"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
      </header>
      <section className="pacinpets-hud"><div><h1>Protocol: PacinPets</h1><p>Digital companionship as an operational anchor.</p><div className="pacinpets-evo-label"><span>EVOLUTION CHAIN</span><b>{stage.name} · {Math.floor(pet.ageHours ?? 0)}h · Bond {pet.bond ?? 0}</b></div><div className="pacinpets-evo-track" aria-label={`Evolution progress: ${stage.name}`}>{STAGES.map((item, index) => <span key={item.name} className={index <= stageIndex ? index >= 6 ? "filled mythic" : "filled" : ""} />)}</div></div><div className="pacinpets-stats"><span>HAPPY <b>{pet.stats.mood}%</b></span><span>HUNGER <b>{100 - pet.stats.energy}%</b></span><span>LVL <b>{pet.lvl ?? 1}</b></span><span>ENG <b>{pet.stats.energy}%</b></span><span>HYG <b>{pet.stats.hygiene}%</b></span><span>HP <b>{pet.stats.health}%</b></span><span>XP <b>{pet.xp ?? 0}</b></span><span>$KC <b>{pet.stats.capital}</b></span></div></section>
      <section className="pacinpets-selector" aria-label="Choose your PacinPets companion"><div className="pacinpets-selector-heading"><span>SELECT COMPANION AVATAR</span><small>Existing PacingChess roster available</small></div><div className="pacinpets-roster">{PET_PROFILES.map((profile) => <button key={profile.id} type="button" className={selectedPet.id === profile.id ? "selected" : ""} onClick={() => { setSelectedPetId(profile.id); setPet((current) => ({ ...current, chat: `${profile.name} companion online.`, log: [`> ${profile.name.toUpperCase()} AVATAR SELECTED.`, ...current.log].slice(0, 8) })); playTone(560); }} aria-label={`Choose ${profile.name}, ${profile.role}`}><img src={profile.image} alt="" /><span>{profile.name}</span><small>{profile.role}</small></button>)}</div></section>
      <section className="pacinpets-arena" aria-label="PacinPets companion arena">
        <div className={`pacinpets-pet-container pacinpets-anim-${animation} condition-${condition.key}`}>
          <div className="pacinpets-chat" role="status">{pet.chat}</div>
          <div className="pacinpets-condition" aria-live="polite">{condition.label}</div><p className="pacinpets-stage-copy">{stage.desc}</p>
          <div className="pacinpets-condition-visual"><img className="pacinpets-sprite" src={petImage} alt={`${selectedPet.name} evolution stage ${stage.name} companion avatar`} /><span className="pacinpets-avatar-fallback">{selectedPet.fallback}</span></div>
          <label className="pacinpets-name"><span>DESIGNATION</span><input value={pet.name} maxLength={24} onChange={(event) => setPet((current) => renamePacinPet(current, event.target.value))} aria-label="Rename PacinPets companion" /></label>
          <p className="pacinpets-role">{selectedPet.name} · {selectedPet.role}</p>
          <p className="pacinpets-theme"><Sparkles size={14} /> Signature: {pet.theme}</p>
        </div>
      </section>
      <section className="pacinpets-controls" aria-label="Seven companion care interactions">
        {PacinPetActions.map((item, index) => <button key={item.key} type="button" className="pacinpets-action" style={{ borderColor: ACTION_COLORS[item.color], color: ACTION_COLORS[item.color] }} onClick={() => performAction(item.key)}><b>{index + 1}.</b> {item.label}</button>)}
      </section>
      <section className="pacinpets-tricks" aria-label="Companion tricks"><h2>Four kinetic tricks</h2><div>{PacinPetTricks.map((item) => <button key={item.key} type="button" className="pacinpets-trick" onClick={() => performTrick(item.key)}><Zap size={14} /> {item.label}</button>)}</div></section>
      <section className="pacinpets-log"><div className="pacinpets-log-title"><HeartPulse size={14} /> SYSTEM LOG</div>{pet.log.map((entry, index) => <div key={`${entry}-${index}`}>{entry}</div>)}</section>
      <p className="pacinpets-note">Offline local companion. Care interactions are a playful wellness-adjacent routine, not medical treatment.</p>
      <ProductionCredit />
    </main>
  );
}

const PacinPetActions = PACINPET_ACTIONS;
const PacinPetTricks = PACINPET_TRICKS;
