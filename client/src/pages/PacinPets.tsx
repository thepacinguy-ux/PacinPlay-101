import { useEffect, useRef, useState } from "react";
import { ArrowLeft, HeartPulse, Sparkles, Volume2, VolumeX, Zap } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { PACINPETS_LOGO, PACINPONG_OPPONENTS } from "@/const";
import { applyPacinPetAction, applyPacinPetTrick, createPacinPetState, PACINPET_ACTIONS, PACINPET_TRICKS, renamePacinPet, type PacinPetAction, type PacinPetState, type PacinPetTrick } from "@shared/pacinPets";

const ACTION_COLORS: Record<string, string> = { green: "#22c55e", gold: "#facc15", cyan: "#22d3ee", red: "#f87171", magenta: "#f0abfc", orange: "#fb923c", maroon: "#f43f5e" };
const VOCAB = ["Kinetic energy stable, Operator.", "Sludge detected. Requesting purge.", "Awaiting Riposte command.", "Capital reserves optimal.", "Scanning perimeter... all clear.", "Wag gwan, Operator?"];
const PET_PROFILES = PACINPONG_OPPONENTS.slice(0, 5).map((profile, index) => ({ id: profile.id, name: profile.name, image: profile.image, fallback: profile.fallback, role: ["Baseline Companion", "Kinetic Companion", "Perimeter Companion", "Positional Companion", "Gambit Companion"][index] }));
const getPetCondition = (stats: PacinPetState["stats"]) => stats.health < 40 ? { key: "injured", label: "MED-PATCH REQUIRED" } : stats.energy < 25 ? { key: "tired", label: "LOW ENERGY" } : stats.hygiene < 35 ? { key: "messy", label: "SLUDGE BUILDUP" } : stats.mood < 35 ? { key: "low-mood", label: "MOOD RECOVERY" } : { key: "healthy", label: "OPTIMAL CONDITION" };

export default function PacinPets() {
  const [, navigate] = useLocation();
  const [pet, setPet] = useState<PacinPetState>(() => {
    try { const stored = localStorage.getItem("pacingame:pacinpets"); return stored ? JSON.parse(stored) as PacinPetState : createPacinPetState(); } catch { return createPacinPetState(); }
  });
  const [muted, setMuted] = useState(() => localStorage.getItem("pacingame:sound") === "false");
  const [selectedPetId, setSelectedPetId] = useState(() => localStorage.getItem("pacingame:pacinpets-profile") ?? PET_PROFILES[0].id);
  const [animation, setAnimation] = useState<PacinPetTrick | "idle">("idle");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animationTimerRef = useRef<number | null>(null);

  useEffect(() => { localStorage.setItem("pacingame:pacinpets", JSON.stringify(pet)); }, [pet]);
  useEffect(() => { localStorage.setItem("pacingame:pacinpets-profile", selectedPetId); }, [selectedPetId]);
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
  const condition = getPetCondition(pet.stats);
  const performAction = (action: PacinPetAction) => { setPet((current) => applyPacinPetAction(current, action)); playTone(action === "heal" ? 720 : 420, 0.11); };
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
        <button type="button" className="pacinpets-sound" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacingame:sound", String(!next)); if (!next) playTone(520, 0.08); }} aria-label={muted ? "Enable PacinPets sound" : "Mute PacinPets sound"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
      </header>
      <section className="pacinpets-hud"><div><h1>Protocol: PacinPets</h1><p>Digital companionship as an operational anchor.</p></div><div className="pacinpets-stats"><span>ENG <b>{pet.stats.energy}%</b></span><span>MOOD <b>{pet.stats.mood}%</b></span><span>HYG <b>{pet.stats.hygiene}%</b></span><span>KIN <b>{pet.stats.kinetic}%</b></span><span>HP <b>{pet.stats.health}%</b></span><span>$KC <b>{pet.stats.capital}</b></span></div></section>
      <section className="pacinpets-selector" aria-label="Choose your PacinPets companion"><div className="pacinpets-selector-heading"><span>SELECT COMPANION AVATAR</span><small>Existing PacingChess roster available</small></div><div className="pacinpets-roster">{PET_PROFILES.map((profile) => <button key={profile.id} type="button" className={selectedPet.id === profile.id ? "selected" : ""} onClick={() => { setSelectedPetId(profile.id); setPet((current) => ({ ...current, chat: `${profile.name} companion online.`, log: [`> ${profile.name.toUpperCase()} AVATAR SELECTED.`, ...current.log].slice(0, 8) })); playTone(560); }} aria-label={`Choose ${profile.name}, ${profile.role}`}><img src={profile.image} alt="" /><span>{profile.name}</span><small>{profile.role}</small></button>)}</div></section>
      <section className="pacinpets-arena" aria-label="PacinPets companion arena">
        <div className={`pacinpets-pet-container pacinpets-anim-${animation} condition-${condition.key}`}>
          <div className="pacinpets-chat" role="status">{pet.chat}</div>
          <div className="pacinpets-condition" aria-live="polite">{condition.label}</div>
          <div className="pacinpets-condition-visual"><img className="pacinpets-sprite" src={selectedPet.image} alt={`${selectedPet.name} PacingChess companion avatar`} /><span className="pacinpets-avatar-fallback">{selectedPet.fallback}</span></div>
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
