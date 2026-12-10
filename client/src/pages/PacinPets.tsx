import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, HeartPulse, Info, Mail, Sparkles, Volume2, VolumeX, Zap } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { PACINPETS_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import { applyPacinPetAction, applyPacinPetTrick, createPacinPetState, PACINPET_ACTIONS, PACINPET_TRICKS, renamePacinPet, type PacinPetAction, type PacinPetState, type PacinPetTrick } from "@shared/pacinPets";

const ACTION_COLORS: Record<string, string> = { green: "#22c55e", gold: "#facc15", cyan: "#22d3ee", red: "#f87171", magenta: "#f0abfc", orange: "#fb923c", maroon: "#f43f5e" };
const CARE_DETAILS: Record<PacinPetAction, string> = { feed: "Hunger +35 · Energy +20", play: "Mood +20 · Energy −5", clean: "Hygiene 100 · Stink 0", heal: "Health 100", custom: "Mood +6 · Signature swap", train: "Kinetic +30", deploy: "$KC +5 · Energy −20", dream: "Energy +25 · Mood +8" };
const VOCAB = ["Kinetic energy stable, Operator.", "Sludge detected. Requesting purge.", "Awaiting Riposte command.", "Capital reserves optimal.", "Scanning perimeter... all clear.", "Wag gwan, Operator?"];
const PET_PROFILES = [
  { id: "nightshift", name: "NightShift", system: "BAT-07 // NIGHTSHIFT", role: "Dark-mode watcher", image: "/manus-storage/93226_1887ce44.jpg", eggImage: "/manus-storage/egg-nightshift_49b1ea8f.png", babyImage: "/manus-storage/baby-nightshift_5dd7718f.png", juvenileImage: "/manus-storage/juvenile-nightshift_50a14a63.png", spriteIndex: 0, fallback: "🦇", tips: ["Rest helps restore nocturnal energy.", "Dream Sync advances the night cycle."], hasMega: false },
  { id: "bearware", name: "Bearware", system: "BEAR-08 // BEARWARE", role: "Warm-base operator", image: "/manus-storage/93238_83ab79aa.jpg", eggImage: "/manus-storage/egg-bearware_61060bcb.png", babyImage: "/manus-storage/baby-bearware_168a5b8a.png", juvenileImage: "/manus-storage/juvenile-bearware_ab1aa774.png", spriteIndex: 1, fallback: "🐻", tips: ["Nurture actions reinforce base stability."], hasMega: false },
  { id: "mochi", name: "Mochi Mouse", system: "MOCHI-09 // MOCHI.OS", role: "Curious scanner", image: "/manus-storage/93237_94d4d484.jpg", eggImage: "/manus-storage/egg-mochi_2dbc50ca.png", babyImage: "/manus-storage/baby-mochi_3a55739a.png", juvenileImage: "/manus-storage/juvenile-mochi_ed046fe8.png", spriteIndex: 2, fallback: "🐱", tips: ["Explore care actions to raise mood."], hasMega: false },
  { id: "aqua", name: "Aqua Blob", system: "AQUA-10 // BLOB.BIN", role: "Fluid navigator", image: "/manus-storage/93236_fc861deb.jpg", eggImage: "/manus-storage/egg-aqua_d71a54cb.png", babyImage: "/manus-storage/baby-aqua_4c96d4ba.png", juvenileImage: "/manus-storage/juvenile-aqua_38f3e1e4.png", spriteIndex: 3, fallback: "💧", tips: ["Balanced care keeps the fluid core bright."], hasMega: true, megaImage: "/manus-storage/93262_86693e4d.jpg" },
  { id: "demmy", name: "DEMMY", system: "DEMMY-01 // PROFILE.BIN", role: "Balanced baseline", image: "/manus-storage/93229_f18e24fe.jpg", eggImage: "/manus-storage/egg-demmy_b9ea9322.png", babyImage: "/manus-storage/baby-demmy_4485fee8.png", juvenileImage: "/manus-storage/juvenile-demmy_0f79e807.png", spriteIndex: 4, fallback: "🧭", tips: ["Fundamentals first: feed, clean, then calibrate."], hasMega: true, megaImage: "/manus-storage/93263_b6011681.jpg" },
  { id: "blinky", name: "Blinky", system: "CORE-01 // BLINKY.BIN", role: "Original PacinCore", image: "/manus-storage/93229_f18e24fe.jpg", eggImage: "/manus-storage/egg-blinky_c5044c5b.png", babyImage: "/manus-storage/baby-blinky_22b3701c.png", juvenileImage: "/manus-storage/juvenile-blinky_edba1439.png", spriteIndex: 5, fallback: "🪐", tips: ["Tap edges for a secret Blinky dance."], hasMega: false },
  { id: "bun-bun", name: "Bun-Bun", system: "BUN-05 // HOPWARE", role: "Gentle jumper", image: "/manus-storage/93227_0bd957ba.jpg", eggImage: "/manus-storage/egg-bunbun_324c7f53.png", babyImage: "/manus-storage/baby-bunbun_ce802f7b.png", juvenileImage: "/manus-storage/juvenile-bunbun_9d45bfd6.png", spriteIndex: 6, fallback: "🐰", tips: ["Clean routines improve hop confidence."], hasMega: false },
  { id: "peep", name: "Peep", system: "CHIRP-04 // CHIRP.OS", role: "Signal scout", image: "/manus-storage/93228_64725f4e.jpg", eggImage: "/manus-storage/egg-peep_8b17e740.png", babyImage: "/manus-storage/baby-peep_a46bad6d.png", juvenileImage: "/manus-storage/juvenile-peep_20b16bbc.png", spriteIndex: 7, fallback: "🐥", tips: ["Use calm care to stabilize chirp frequency."], hasMega: false },
  { id: "chomp", name: "Chomp", system: "DINO-06 // DINOCACHE", role: "Heavy defender", image: "/manus-storage/93230_31292784.jpg", eggImage: "/manus-storage/egg-chomp_c46f7529.png", babyImage: "/manus-storage/baby-chomp_02cb16f9.png", juvenileImage: "/manus-storage/juvenile-chomp_c28dd9e7.png", spriteIndex: 8, fallback: "🦖", tips: ["Kinetic calibration unlocks sturdy movement."], hasMega: false },
  { id: "sparkle", name: "Sparkle.rom", system: "UNICORN-11 // SPARKLE.ROM", role: "Mythic signal", image: "/manus-storage/93234_ceb5d394.jpg", eggImage: "/manus-storage/egg-sparkle_71afbabb.png", babyImage: "/manus-storage/baby-sparkle_5f93937f.png", juvenileImage: "/manus-storage/juvenile-sparkle_e29b66b6.png", spriteIndex: 9, fallback: "🦄", tips: ["Tricks accelerate bond and sparkle output."], hasMega: true, megaImage: "/manus-storage/93267_b3cff6cc.jpg" },
  { id: "tera", name: "Tera Shell", system: "TERA-12 // SHELLWARE", role: "Armored slow-build", image: "/manus-storage/93262_86693e4d.jpg", eggImage: "/manus-storage/egg-tera_ec07afb5.png", babyImage: "/manus-storage/baby-tera_53502856.png", juvenileImage: "/manus-storage/juvenile-tera_b741e977.png", spriteIndex: 10, fallback: "🐢", tips: ["Slow, consistent care builds armor."], hasMega: true, megaImage: "/manus-storage/93257_32213290.jpg" },
  { id: "byte", name: "Byte Bot", system: "BYTE-13 // BOTWARE", role: "Kinetic machine", image: "/manus-storage/93263_b6011681.jpg", eggImage: "/manus-storage/egg-byte_d9530968.png", babyImage: "/manus-storage/baby-byte_0e1a7fd3.png", juvenileImage: "/manus-storage/juvenile-byte_014c6b22.png", spriteIndex: 11, fallback: "🤖", tips: ["Train the kinetic core before deploying."], hasMega: true, megaImage: "/manus-storage/93263_b6011681.jpg" },
  ] as const;
  const stockPhoto = (_animal: string, _stage: string, lock: number) => {
    const photos = [
      "photo-1552053831-71594a27632d", "photo-1518791841217-8f162f1e1131", "photo-1548550023-2bdb3c5beed7", "photo-1425082661705-1834bfd09dca", "photo-1587300003388-59208cc962cb",
    ];
    return `https://images.unsplash.com/${photos[lock % photos.length]}?auto=format&fit=crop&w=640&h=640&q=75&crop=faces&ixlib=rb-4.1.0`;
  };
  const REAL_PET_BREEDS = [
    { id: "labrador", name: "Labrador Retriever", group: "dogs", fallback: "🐕", stages: ["Puppy", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("labrador retriever", stage, 101 + i)) },
    { id: "golden-retriever", name: "Golden Retriever", group: "dogs", fallback: "🐕", stages: ["Puppy", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("golden retriever", stage, 105 + i)) },
    { id: "french-bulldog", name: "French Bulldog", group: "dogs", fallback: "🐕", stages: ["Puppy", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("french bulldog", stage, 109 + i)) },
    { id: "german-shepherd", name: "German Shepherd", group: "dogs", fallback: "🐕", stages: ["Puppy", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("german shepherd", stage, 113 + i)) },
    { id: "corgi", name: "Corgi", group: "dogs", fallback: "🐕", stages: ["Puppy", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("corgi dog", stage, 117 + i)) },
    { id: "tabby-cat", name: "Tabby Cat", group: "cats", fallback: "🐈", stages: ["Kitten", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("tabby cat", stage, 121 + i)) },
    { id: "siamese-cat", name: "Siamese Cat", group: "cats", fallback: "🐈", stages: ["Kitten", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("siamese cat", stage, 125 + i)) },
    { id: "orange-cat", name: "Orange / Ginger Cat", group: "cats", fallback: "🐈", stages: ["Kitten", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("orange ginger cat", stage, 129 + i)) },
    { id: "persian-cat", name: "Persian Cat", group: "cats", fallback: "🐈", stages: ["Kitten", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("persian cat", stage, 133 + i)) },
    { id: "budgie", name: "Budgie / Parakeet", group: "birds", fallback: "🐦", stages: ["Chick", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("budgie parakeet", stage, 137 + i)) },
    { id: "bearded-dragon", name: "Bearded Dragon", group: "lizards", fallback: "🦎", stages: ["Baby", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("bearded dragon", stage, 141 + i)) },
    { id: "hamster", name: "Hamster", group: "lizards", fallback: "🐹", stages: ["Baby", "Young", "Adult", "Senior"].map((stage, i) => stockPhoto("hamster", stage, 145 + i)) },
  ] as const;
  type RealBreed = (typeof REAL_PET_BREEDS)[number];
  const realStageIndex = (index: number) => index === 0 ? 0 : index <= 2 ? 1 : index <= 4 ? 2 : 3;
  const STAGES = [
  { name: "EGG", hours: 0, bond: 0, desc: "Simple egg with a visible sparkle." },
  { name: "BABY BLOB", hours: 4, bond: 10, desc: "Hatched: minimal blob stability online." },
  { name: "INFANT", hours: 12, bond: 30, desc: "Colour tint and larger eyes unlocked." },
  { name: "JUVENILE", hours: 30, bond: 70, desc: "Nubs, tail, and daily change routines begin." },
  { name: "TEEN", hours: 60, bond: 130, desc: "Brightening signal. Almost adult." },
  { name: "ADULT", hours: 120, bond: 220, desc: "Destination stage: companion fully online." },
  { name: "SUPER", hours: 240, bond: 360, desc: "SUPER extra tier with a stronger companion aura." },
  { name: "MEGA", hours: 420, bond: 540, desc: "MEGA extra tier: crystal shell, mecha, dragon, or alicorn output." },
  { name: "ULTRA", hours: 720, bond: 780, desc: "ULTRA tier: slow bright glow and high bond threshold." },
  { name: "MYTHIC", hours: 1080, bond: 1100, desc: "MYTHIC final signal: the last earned destination." },
] as const;
const getStageIndex = (state: PacinPetState, hasMega: boolean) => { let index = 0; for (let i = STAGES.length - 1; i >= 0; i -= 1) if ((state.ageHours ?? 0) >= STAGES[i].hours && (state.bond ?? 0) >= STAGES[i].bond) { index = i; break; } return hasMega ? index : Math.min(index, 5); };
const getPetCondition = (stats: PacinPetState["stats"]) => stats.health < 40 ? { key: "injured", label: "MED-PATCH REQUIRED" } : stats.energy < 25 ? { key: "tired", label: "LOW ENERGY" } : stats.hygiene < 35 ? { key: "messy", label: "SLUDGE BUILDUP" } : stats.mood < 35 ? { key: "low-mood", label: "MOOD RECOVERY" } : { key: "healthy", label: "OPTIMAL CONDITION" };

export default function PacinPets() {
  const [, navigate] = useLocation();
  const [pet, setPet] = useState<PacinPetState>(() => {
    try { const stored = localStorage.getItem("pacinplay:pacinpets"); return stored ? JSON.parse(stored) as PacinPetState : createPacinPetState(); } catch { return createPacinPetState(); }
  });
  const [muted, setMuted] = useState(() => localStorage.getItem("pacinplay:sound") === "false");
  const [selectedPetId, setSelectedPetId] = useState(() => localStorage.getItem("pacinplay:pacinpets-profile") ?? PET_PROFILES[0].id);
  const [adoptedBreedId, setAdoptedBreedId] = useState(() => localStorage.getItem("pacinplay:pacinpets-real-breed") ?? "");
  const [breedFilter, setBreedFilter] = useState("all");
  const [animation, setAnimation] = useState<PacinPetTrick | "idle">("idle");
  const [animationNonce, setAnimationNonce] = useState(0);
  const [showScareFlash, setShowScareFlash] = useState(false);
  const [showMallet, setShowMallet] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [careExpanded, setCareExpanded] = useState(false);
  const [playExpanded, setPlayExpanded] = useState(true);
  const [petBarPosition, setPetBarPosition] = useState(() => { try { const raw = localStorage.getItem("pacinplay:pacinpets-bar"); return raw ? JSON.parse(raw) as { x: number; y: number } : { x: 16, y: 118 }; } catch { return { x: 16, y: 118 }; } });
  const [petBarDragging, setPetBarDragging] = useState(false);
  const petBarRef = useRef<HTMLDivElement | null>(null);
  const petBarDragRef = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animationTimerRef = useRef<number | null>(null);

  useEffect(() => { localStorage.setItem("pacinplay:pacinpets", JSON.stringify(pet)); }, [pet]);
  useEffect(() => { localStorage.setItem("pacinplay:pacinpets-profile", selectedPetId); }, [selectedPetId]);
  useEffect(() => { if (adoptedBreedId) localStorage.setItem("pacinplay:pacinpets-real-breed", adoptedBreedId); else localStorage.removeItem("pacinplay:pacinpets-real-breed"); }, [adoptedBreedId]);
  useEffect(() => { localStorage.setItem("pacinplay:pacinpets-bar", JSON.stringify(petBarPosition)); }, [petBarPosition]);
  useEffect(() => {
    const clampBar = () => { const width = petBarRef.current?.offsetWidth ?? 340; const height = petBarRef.current?.offsetHeight ?? 58; setPetBarPosition((current) => ({ x: Math.max(8, Math.min(current.x, window.innerWidth - width - 8)), y: Math.max(70, Math.min(current.y, window.innerHeight - height - 12)) })); };
    window.addEventListener("resize", clampBar); return () => window.removeEventListener("resize", clampBar);
  }, []);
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
  const adoptedBreed = REAL_PET_BREEDS.find((breed) => breed.id === adoptedBreedId) as RealBreed | undefined;
  const petHunger = pet.stats.hunger ?? 90;
  const petStink = pet.stats.stink ?? 0;
  const stageIndex = getStageIndex(pet, selectedPet.hasMega); const stage = STAGES[stageIndex];
  const realStage = adoptedBreed ? realStageIndex(stageIndex) : 0;
  const nextStage = STAGES[Math.min(stageIndex + 1, STAGES.length - 1)];
  const condition = getPetCondition(pet.stats);
  const announcedStageRef = useRef(stageIndex);
  useEffect(() => {
    if (stageIndex > announcedStageRef.current) sounds.playWin();
    announcedStageRef.current = stageIndex;
  }, [stageIndex]);
  const spriteImage = adoptedBreed ? adoptedBreed.stages[realStage] : stageIndex === 0 ? selectedPet.eggImage : stageIndex <= 2 ? selectedPet.babyImage : stageIndex <= 4 ? selectedPet.juvenileImage : null;
  const adultImage = stageIndex >= 6 && selectedPet.hasMega && "megaImage" in selectedPet ? selectedPet.megaImage : selectedPet.image;
  const performAction = (action: PacinPetAction) => { setPet((current) => applyPacinPetAction(current, action)); playTone(action === "heal" ? 720 : action === "dream" ? 480 : 420, 0.11); };
  const handlePetBarPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => { const bar = petBarRef.current; if (!bar) return; const rect = bar.getBoundingClientRect(); petBarDragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, originX: rect.left, originY: rect.top }; event.currentTarget.setPointerCapture(event.pointerId); setPetBarDragging(true); };
  const handlePetBarPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => { const drag = petBarDragRef.current; if (!drag || drag.pointerId !== event.pointerId) return; const width = petBarRef.current?.offsetWidth ?? 340; const height = petBarRef.current?.offsetHeight ?? 58; setPetBarPosition({ x: Math.max(8, Math.min(drag.originX + event.clientX - drag.startX, window.innerWidth - width - 8)), y: Math.max(70, Math.min(drag.originY + event.clientY - drag.startY, window.innerHeight - height - 12)) }); };
  const handlePetBarPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => { if (petBarDragRef.current?.pointerId === event.pointerId) { petBarDragRef.current = null; setPetBarDragging(false); try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* pointer already released */ } } };
  const resetPet = () => { setPet(createPacinPetState()); setSelectedPetId(PET_PROFILES[0].id); setAdoptedBreedId(""); setAnimation("idle"); setAnimationNonce((current) => current + 1); setShowScareFlash(false); setShowMallet(false); setShowTips(false); playTone(330, 0.12); };
  const performTrick = (trick: PacinPetTrick) => {
    setPet((current) => applyPacinPetTrick(current, trick)); setAnimation("idle"); setAnimationNonce((current) => current + 1); window.requestAnimationFrame(() => setAnimation(trick)); setShowScareFlash(trick === "scare"); setShowMallet(trick === "slap"); playTone(trick === "purge" ? 840 : 560, 0.14);
    if (trick === "dance") { window.setTimeout(() => playTone(690, 0.12), 160); window.setTimeout(() => playTone(820, 0.12), 320); }
    if (trick === "echo") window.setTimeout(() => playTone(760, 0.1), 180);
    if (animationTimerRef.current !== null) window.clearTimeout(animationTimerRef.current);
    const animationDurations: Partial<Record<PacinPetTrick, number>> = { dance: 1500, roll: 1200, jump: 1000, spin: 800, scare: 800, slap: 600 };
    animationTimerRef.current = window.setTimeout(() => { setAnimation("idle"); setShowScareFlash(false); setShowMallet(false); }, animationDurations[trick] ?? 900);
  };

  return (
    <main className="pacinpets-shell">
      <header className="pacinpets-topbar">
        <button type="button" className="pacinpets-back" onClick={() => navigate("/")}><ArrowLeft size={16} /> PacinPlay Hub</button>
        <div className="pacinpets-brand"><img src={PACINPETS_LOGO} alt="PacinPlay" /><span>PACINPETS ENGINE</span></div>
        <button type="button" className="pacinpets-tip-trigger" onClick={() => setShowTips((current) => !current)} aria-label="Open companion tips"><Mail size={17} /><span className="pacinpets-tip-dot" /></button>
        <button type="button" className="pacinpets-info-trigger" onClick={() => setShowTips(true)} aria-label="Show companion info"><Info size={17} /></button>
        <button type="button" className="pacinpets-reset-trigger" onClick={resetPet} aria-label="Reset companion progress">↻</button>
        {showTips && <aside className="pacinpets-tip-box" role="status"><strong>{selectedPet.name} // FIELD TIPS</strong>{selectedPet.tips.map((tip) => <p key={tip}>{tip}</p>)}</aside>}
        <button type="button" className="pacinpets-sound" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacinplay:sound", String(!next)); if (!next) playTone(520, 0.08); }} aria-label={muted ? "Enable PacinPets sound" : "Mute PacinPets sound"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
      </header>
      <section className="pacinpets-hud"><div><h1>Protocol: PacinPets</h1><p>Digital companionship as an operational anchor.</p><div className="pacinpets-evo-label"><span>EVOLUTION CHAIN</span><b>{stage.name} · {Math.floor(pet.ageHours ?? 0)}h · Bond {pet.bond ?? 0}</b></div><p className="pacinpets-next-stage">NEXT: {stageIndex === STAGES.length - 1 ? "MYTHIC DESTINATION COMPLETE" : `${nextStage.name} at ${nextStage.hours}h + Bond ${nextStage.bond}`}</p><div className="pacinpets-evo-track" aria-label={`Evolution progress: ${stage.name}`}>{STAGES.map((item, index) => <span key={item.name} className={index <= stageIndex ? index >= 6 ? "filled mythic" : "filled" : ""} />)}</div></div><div className="pacinpets-stats"><span>HAPPY <b>{pet.stats.mood}%</b></span><span>HUNGER <b>{petHunger}%</b></span><span>STINK <b>{petStink}%</b></span><span>LVL <b>{pet.lvl ?? 1}</b></span><span>ENG <b>{pet.stats.energy}%</b></span><span>HYG <b>{pet.stats.hygiene}%</b></span><span>HP <b>{pet.stats.health}%</b></span><span>XP <b>{pet.xp ?? 0}</b></span><span>$KC <b>{pet.stats.capital}</b></span></div></section>
      <section className="pacinpets-real-adoptions" aria-label="Adopt a real animal">
        <div className="pacinpets-selector-heading"><span>ADOPT A REAL COMPANION</span><small>Real stock photos · four growth stages · your existing care flow stays the same</small></div>
        <div className="pacinpets-breed-tabs" role="tablist" aria-label="Animal categories">{[["all", "ALL"], ["dogs", "DOGS"], ["cats", "CATS"], ["birds", "BIRDS"], ["lizards", "LIZARDS"]].map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={breedFilter === value} className={breedFilter === value ? "active" : ""} onClick={() => setBreedFilter(value)}>[ {label} ]</button>)}</div>
        <div className="pacinpets-breed-grid">{REAL_PET_BREEDS.filter((breed) => breedFilter === "all" || breed.group === breedFilter).map((breed) => { const selected = adoptedBreedId === breed.id; return <article key={breed.id} className={`pacinpets-breed-card${selected ? " selected" : ""}`}><div className="pacinpets-breed-photo"><img src={breed.stages[0]} alt={`${breed.name} real photo`} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.nextElementSibling?.removeAttribute("hidden"); }} /><span className="pacinpets-photo-fallback" hidden>{breed.fallback}</span></div><strong>{breed.name}</strong><small>{selected ? `${breed.name} adopted` : "Real animal companion"}</small><button type="button" onClick={() => { setAdoptedBreedId(breed.id); setPet((current) => ({ ...current, chat: `${breed.name} adopted.`, log: [`> ${breed.name.toUpperCase()} ADOPTED.`, ...current.log].slice(0, 8) })); playTone(640); }}>[ ADOPT ]</button></article>; })}<article className="pacinpets-breed-card pacinpets-coming-soon"><div aria-hidden="true">🐾</div><strong>More Breeds Coming Soon</strong><small>New real companions will be added to the catalog.</small></article></div>
      </section>
      <section className="pacinpets-selector" aria-label="Choose your PacinPets companion"><div className="pacinpets-selector-heading"><span>LEGACY COMPANION AVATARS</span><small>{stageIndex === 0 ? "Existing PacinPets catalog · destination earned through care" : `Active companion locked · ${stage.name} destination in progress`}</small></div><div className="pacinpets-roster">{PET_PROFILES.map((profile) => { const locked = stageIndex > 0 && selectedPet.id !== profile.id; return <button key={profile.id} type="button" disabled={locked} className={`${selectedPet.id === profile.id ? "selected" : ""}${locked ? " locked" : ""}`} onClick={() => { if (locked) return; setAdoptedBreedId(""); setSelectedPetId(profile.id); setPet((current) => ({ ...current, chat: `${profile.name} companion online.`, log: [`> ${profile.name.toUpperCase()} EGG SELECTED.`, ...current.log].slice(0, 8) })); playTone(560); }} aria-label={`Choose ${profile.name}, ${profile.role}${locked ? ", locked until reset" : ", available egg"}`}><img src={profile.eggImage} alt="PacinPlay" /><span>{profile.name}</span><small>{locked ? "LOCKED · RESET TO CHOOSE" : profile.role}</small></button>; })}</div></section>
      <div ref={petBarRef} className={`pacinpets-float-bar${petBarDragging ? " is-dragging" : ""}`} style={{ left: petBarPosition.x, top: petBarPosition.y }} aria-label="Movable PacinPets quick controls"><div className="pacinpets-float-grip" onPointerDown={handlePetBarPointerDown} onPointerMove={handlePetBarPointerMove} onPointerUp={handlePetBarPointerEnd} onPointerCancel={handlePetBarPointerEnd} role="button" tabIndex={0} title="Drag quick controls" aria-label="Move PacinPets quick controls">MOVE</div>{PET_PROFILES.slice(0, 4).map((profile) => <button key={profile.id} type="button" className={selectedPet.id === profile.id ? "active" : ""} onClick={() => { if (stageIndex > 0 && selectedPet.id !== profile.id) return; setSelectedPetId(profile.id); setPet((current) => ({ ...current, chat: `${profile.name} companion online.`, log: [`> ${profile.name.toUpperCase()} PROFILE SELECTED.`, ...current.log].slice(0, 8) })); playTone(560); }} aria-label={`Select ${profile.name}`}><img src={profile.eggImage} alt="PacinPlay" /><span>{profile.name}</span></button>)}<button type="button" className="pacinpets-float-close" onClick={(event) => { event.currentTarget.closest(".pacinpets-float-bar")?.classList.add("is-collapsed"); }} aria-label="Collapse quick controls">−</button></div>
      <section className="pacinpets-care-metrics" aria-label="Companion care metrics">{([['health','Health','❤️'],['hygiene','Hygiene','🧼'],['hunger','Hunger','🍖'],['energy','Energy','⚡'],['mood','Mood','😊'],['stink','Stink','💩']] as const).map(([key, label, icon]) => { const value = key === 'hunger' ? petHunger : key === 'stink' ? petStink : pet.stats[key]; return <div className="pacinpets-care-metric" key={key}><div><span>{icon} {label}</span><b>{value}%</b></div><progress max="100" value={value} /></div>; })}</section>
      <section className="pacinpets-arena" aria-label="PacinPets companion arena">
        <div className="pacinpets-stage-flash" aria-hidden={!showScareFlash}>{showScareFlash ? "BOO!" : ""}</div><div className={`pacinpets-mallet-overlay${showMallet ? " show" : ""}`} aria-hidden="true">🏒</div>
        <div className={`pacinpets-pet-container condition-${condition.key}`}>
          <div className="pacinpets-chat" role="status">{pet.chat}</div>
          <div className="pacinpets-condition" aria-live="polite">{condition.label}</div><p className="pacinpets-stage-copy">{adoptedBreed ? `${adoptedBreed.name} · ${["Baby", "Young", "Adult", "Senior"][realStage] ?? "Adult"} stage` : stage.desc}</p><p className="pacinpets-destination-copy">{adoptedBreed ? `REAL PHOTO COMPANION — ${adoptedBreed.name}` : stageIndex >= 5 ? `ADULT FORM ACHIEVED — ${selectedPet.name} bright final` : `Keep caring to reach ADULT at ${STAGES[5].hours}h + Bond ${STAGES[5].bond}.`}</p>
          <div id="spriteWrap" className="pacinpets-condition-visual">{spriteImage ? <img key={`${selectedPet.id}-${stageIndex}-${animationNonce}`} id="petImg" className={`pacinpets-sprite pacinpets-anim-${animation}${stageIndex >= 5 ? " glow-pet" : ""}`} src={spriteImage} alt={adoptedBreed ? adoptedBreed.name : selectedPet.name} onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <img key={`${selectedPet.id}-${stageIndex}-${animationNonce}`} id="petImg" className={`pacinpets-sprite pacinpets-anim-${animation}${stageIndex >= 5 ? " glow-pet" : ""}`} src={adultImage} alt="PacinPlay" onError={(event) => { event.currentTarget.style.display = "none"; }} />}<span className="pacinpets-avatar-fallback">{adoptedBreed?.fallback ?? selectedPet.fallback}</span></div><div className={`pacinpets-stage-shadow${animation === "jump" ? " is-jumping" : ""}`} aria-hidden="true" />
          <label className="pacinpets-name"><span>DESIGNATION</span><input value={pet.name} maxLength={24} autoComplete="nickname" onChange={(event) => setPet((current) => renamePacinPet(current, event.target.value))} onBlur={() => { if (!pet.name.trim()) setPet((current) => ({ ...current, name: "NEON-ANANSI" })); }} aria-label="Rename PacinPets companion" /></label>
          <p className="pacinpets-role">{adoptedBreed ? `${adoptedBreed.name} · ${["Baby", "Young", "Adult", "Senior"][realStage]}` : `${selectedPet.name} · ${selectedPet.role}`}</p>
          <p className="pacinpets-theme"><Sparkles size={14} /> Signature: {pet.theme}</p>
        </div>
      </section>
      <section className={`pacinpets-care-box${careExpanded ? "" : " is-collapsed"}`} aria-label="Eight companion care interactions · maintenance and play"><button type="button" className="pacinpets-care-header" onClick={() => setCareExpanded((current) => !current)} aria-expanded={careExpanded}><span>MAINTENANCE // CARE <b className="pacinpets-care-count">8</b></span><span className="pacinpets-care-toggle">{careExpanded ? "COLLAPSE −" : "EXPAND +"}</span></button><div className="pacinpets-care-body"><div className="pacinpets-action-group">{PacinPetActions.map((item, index) => <button key={item.key} type="button" className="pacinpets-action" style={{ borderColor: ACTION_COLORS[item.color], color: ACTION_COLORS[item.color] }} onClick={() => performAction(item.key)}><b>{index + 1}.</b><span>{item.label}<small className="pacinpets-action-detail">{CARE_DETAILS[item.key]}</small></span></button>)}</div></div></section>
      <section className={`pacinpets-play-box${playExpanded ? "" : " is-collapsed"}`} aria-label="Companion play and tricks"><button type="button" className="pacinpets-play-header" onClick={() => setPlayExpanded((current) => !current)} aria-expanded={playExpanded}><span>PLAY // TRICKS</span><span className="pacinpets-care-toggle">{playExpanded ? "COLLAPSE −" : "EXPAND +"}</span></button><div className="pacinpets-play-body"><div className="pacinpets-action-group"><h2>SUPPLIED TRICKS</h2>{PacinPetTricks.filter((item) => item.category === "supplied").map((item) => <button key={item.key} type="button" className={`pacinpets-action pacinpets-trick-action${animation === item.key ? " playing" : ""}`} onClick={() => performTrick(item.key)}><Zap size={14} /> {item.label}</button>)}</div><div className="pacinpets-action-group"><h2>CORE TRICKS</h2>{PacinPetTricks.filter((item) => item.category === "core").map((item) => <button key={item.key} type="button" className={`pacinpets-action${animation === item.key ? " playing" : ""}`} onClick={() => performTrick(item.key)}><Zap size={14} /> {item.label}</button>)}</div><div className="pacinpets-presets"><button type="button" onClick={() => { setPet((current) => ({ ...current, stats: { ...current.stats, health: 15 } })); playTone(300); }}>🤒 Sick</button><button type="button" onClick={() => { setPet((current) => ({ ...current, stats: { ...current.stats, hygiene: 10, stink: 90 } })); playTone(300); }}>💩 Dirty</button><button type="button" onClick={() => { setPet((current) => ({ ...current, stats: { ...current.stats, health: 100, hygiene: 100, hunger: 100, energy: 100, mood: 100, stink: 0 } })); playTone(720); }}>✨ Heal All</button></div></div></section>
      <section className="pacinpets-log"><div className="pacinpets-log-title"><HeartPulse size={14} /> SYSTEM LOG</div>{pet.log.map((entry, index) => <div key={`${entry}-${index}`}>{entry}</div>)}</section>
      <p className="pacinpets-note">Offline local companion. Care interactions are a playful wellness-adjacent routine, not medical treatment.</p>
      <ProductionCredit />
    </main>
  );
}

const PacinPetActions = PACINPET_ACTIONS;
const PacinPetTricks = PACINPET_TRICKS;
