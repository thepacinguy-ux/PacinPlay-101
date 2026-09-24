import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, LockKeyhole, Plus, ShieldCheck, UnlockKeyhole, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import { LOADOUT_MODULES, type LoadoutModule } from "@shared/userProfile";
import { useHaptics } from "@/contexts/HapticsContext";

type OperatorRecord = { id: string; name: string; avatar: string; badge: string; secure: "none" | "pin" | "password"; pinHash: string; loadout: string[] };
const STORAGE_KEY = "pacin_users_v4_secure";
const AVATARS = ["🦊", "🦁", "🐼", "🐯", "🦅", "🐺", "🐙", "🤖", "🧠", "🔥"];
const BADGES = ["#f97316", "#0ea5e9", "#8b5cf6", "#10b981", "#ec4899", "#eab308"];
const SECTORS = ["ALL", "ARCADE", "BOARDROOM", "BRAIN & PUZZLE", "CARD TABLE", "LIFE & WELLNESS"];

const MODULE_SECTORS: Record<string, string> = {
  conquest: "BOARDROOM", garden: "LIFE & WELLNESS", words: "BRAIN & PUZZLE", shadow: "ARCADE", pets: "LIFE & WELLNESS", chef: "LIFE & WELLNESS", pulse: "LIFE & WELLNESS", fit: "LIFE & WELLNESS",
  ark: "ARCADE", chess: "BOARDROOM", drop: "ARCADE", hockey: "ARCADE", path: "ARCADE", pong: "ARCADE", riposte: "ARCADE", car: "ARCADE", rc: "ARCADE", hopper: "ARCADE", auction: "ARCADE", drone: "ARCADE", truck: "ARCADE",
  grid: "BOARDROOM", grounds: "BOARDROOM", leap: "BOARDROOM", perimeter: "BOARDROOM", point: "BOARDROOM", poly: "BOARDROOM", flow: "BOARDROOM", portal: "BOARDROOM",
  crypt: "BRAIN & PUZZLE", graph: "BRAIN & PUZZLE", pacin3: "BRAIN & PUZZLE", memo: "BRAIN & PUZZLE", sort: "BRAIN & PUZZLE", doodle: "BRAIN & PUZZLE", bounce: "BRAIN & PUZZLE", drum: "BRAIN & PUZZLE", scribe: "BRAIN & PUZZLE",
  poker: "CARD TABLE", trio: "CARD TABLE", gin: "CARD TABLE", spades: "CARD TABLE", solitaire: "CARD TABLE", cantina: "CARD TABLE",
  patch: "LIFE & WELLNESS", track: "LIFE & WELLNESS", log: "LIFE & WELLNESS", breathe: "LIFE & WELLNESS", yard: "LIFE & WELLNESS",
};

function hash(value: string) {
  let hashValue = 2166136261;
  for (let index = 0; index < value.length; index += 1) hashValue = Math.imul(hashValue ^ value.charCodeAt(index), 16777619);
  return (hashValue >>> 0).toString(16);
}

function readOperators(): OperatorRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.id === "string") : [];
  } catch { return []; }
}

function makeDefaultOperator(): OperatorRecord {
  return { id: "operator-default", name: "Player", avatar: "🦊", badge: "#f97316", secure: "none", pinHash: "", loadout: ["conquest", "words", "garden"] };
}

export default function LoadoutPage() {
  const [, navigate] = useLocation();
  const { vibrate } = useHaptics();
  const [operators, setOperators] = useState<OperatorRecord[]>(() => { const saved = readOperators(); return saved.length ? saved : [makeDefaultOperator()]; });
  const [activeId, setActiveId] = useState<string>(() => readOperators()[0]?.id || "operator-default");
  const [unlockId, setUnlockId] = useState<string | null>(null);
  const [unlockValue, setUnlockValue] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [edit, setEdit] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState(AVATARS[0]);
  const [newBadge, setNewBadge] = useState(BADGES[0]);
  const [newSecurity, setNewSecurity] = useState<OperatorRecord["secure"]>("none");
  const [newSecret, setNewSecret] = useState("");

  const active = operators.find((operator) => operator.id === activeId) || null;
  const visibleModules = useMemo(() => LOADOUT_MODULES.filter((module) => filter === "ALL" || MODULE_SECTORS[module.id] === filter), [filter]);

  useEffect(() => {
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify(operators));
  }, [operators]);

  const selectOperator = (operator: OperatorRecord) => {
    vibrate("tap");
    setError("");
    if (operator.secure === "none") { setActiveId(operator.id); setUnlockId(null); return; }
    setUnlockId(operator.id); setUnlockValue("");
  };

  const unlock = () => {
    const operator = operators.find((item) => item.id === unlockId);
    if (!operator) return;
    if (hash(unlockValue) !== operator.pinHash) { setError(`Incorrect ${operator.secure}. Try again.`); vibrate("error"); return; }
    setActiveId(operator.id); setUnlockId(null); setUnlockValue(""); setError(""); vibrate("complete");
  };

  const toggleFavorite = (moduleId: string) => {
    if (!active) return;
    const current = active.loadout || [];
    const next = current.includes(moduleId) ? current.filter((id) => id !== moduleId) : current.length < 10 ? [...current, moduleId] : current;
    if (next.length === current.length && !current.includes(moduleId)) { setError("Maximum 10 shortcuts. Remove one before adding another."); vibrate("error"); return; }
    setOperators((items) => items.map((operator) => operator.id === active.id ? { ...operator, loadout: next } : operator));
    setError(""); vibrate("tap");
  };

  const createOperator = () => {
    const trimmed = newName.trim().slice(0, 32);
    if (!trimmed) { setError("Enter an operator name first."); return; }
    if (newSecurity !== "none" && newSecret.length < 4) { setError(`${newSecurity === "pin" ? "PIN" : "Password"} must be at least 4 characters.`); return; }
    const operator: OperatorRecord = { id: `operator-${Date.now()}`, name: trimmed, avatar: newAvatar, badge: newBadge, secure: newSecurity, pinHash: newSecurity === "none" ? "" : hash(newSecret), loadout: [] };
    setOperators((items) => [...items, operator]); setActiveId(operator.id); setShowNew(false); setNewName(""); setNewSecret(""); setError(""); vibrate("complete");
  };

  const moduleWithSector = (module: LoadoutModule) => ({ ...module, sector: MODULE_SECTORS[module.id] || "ARCADE" });

  return <main className="loadout-page">
    <header className="loadout-page-header"><Link href="/" className="loadout-back"><ArrowLeft size={16} /> HOME</Link><div><strong>⚡ PACINGUY LOADOUT</strong><small>Favorite shortcuts · {active?.loadout.length || 0}/10 · device-local</small></div><button type="button" onClick={() => setEdit((value) => !value)} className={edit ? "active" : ""}>{edit ? "DONE" : "EDIT"}</button></header>

    <section className="loadout-operators"><div className="loadout-section-heading"><span>OPERATOR PROFILES · MULTI-USER</span><button type="button" onClick={() => setShowNew((value) => !value)}><Plus size={13} /> NEW OPERATOR</button></div><div className="loadout-operator-strip">{operators.map((operator) => <button type="button" key={operator.id} onClick={() => selectOperator(operator)} className={operator.id === activeId ? "active" : ""} style={{ borderColor: operator.badge }}><span>{operator.avatar}</span><b>{operator.name}</b><small>{operator.secure === "none" ? <><UnlockKeyhole size={10} /> OPEN</> : <><LockKeyhole size={10} /> {operator.secure.toUpperCase()}</>}</small></button>)}</div>
      {showNew && <div className="loadout-new-operator"><strong>NEW OPERATOR</strong><input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Display name" maxLength={32} autoComplete="nickname" /> <div className="loadout-avatar-row">{AVATARS.map((avatar) => <button type="button" key={avatar} onClick={() => setNewAvatar(avatar)} className={newAvatar === avatar ? "selected" : ""}>{avatar}</button>)}</div><div className="loadout-badge-row">{BADGES.map((badge) => <button type="button" key={badge} style={{ background: badge }} onClick={() => setNewBadge(badge)} className={newBadge === badge ? "selected" : ""} aria-label={`Badge color ${badge}`} />)}</div><div className="loadout-security-row"><select value={newSecurity} onChange={(event) => setNewSecurity(event.target.value as OperatorRecord["secure"])}><option value="none">No lock</option><option value="pin">PIN</option><option value="password">Password</option></select>{newSecurity !== "none" && <input type="password" value={newSecret} onChange={(event) => setNewSecret(event.target.value)} placeholder={newSecurity === "pin" ? "4+ character PIN" : "Password"} />}</div><button type="button" className="loadout-save-operator" onClick={createOperator}>SAVE OPERATOR LOCALLY</button></div>}
      {unlockId && <div className="loadout-unlock"><strong><ShieldCheck size={15} /> UNLOCK {operators.find((operator) => operator.id === unlockId)?.name}</strong><input type="password" autoFocus value={unlockValue} onChange={(event) => setUnlockValue(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") unlock(); }} placeholder="PIN or password" /><div><button type="button" onClick={unlock}>UNLOCK</button><button type="button" onClick={() => setUnlockId(null)}>CANCEL</button></div></div>}
    </section>

    {error && <div className="loadout-error" role="alert">{error}</div>}
    <section className="loadout-current"><div className="loadout-section-heading"><span>YOUR LOADOUT · {active?.avatar} {active?.name} · {active?.loadout.length || 0}/10</span><small>TAP A MODULE TO LAUNCH</small></div><div className="loadout-current-grid">{active?.loadout.map((id) => { const module = LOADOUT_MODULES.find((item) => item.id === id); if (!module) return null; return <button type="button" key={id} onClick={() => navigate(module.route)} style={{ borderColor: module.color }}><span>{module.icon}</span><span><b>{module.name}</b><small>{module.description}</small></span><ArrowLeft size={13} className="loadout-launch-arrow" />{edit && <span className="loadout-remove" onClick={(event) => { event.stopPropagation(); toggleFavorite(id); }}><X size={12} /></span>}</button>; })}</div></section>

    <section className="loadout-catalog"><div className="loadout-filter-row">{SECTORS.map((sector) => <button type="button" key={sector} onClick={() => setFilter(sector)} className={filter === sector ? "active" : ""}>{sector}</button>)}</div><div className="loadout-catalog-list">{visibleModules.map((module) => { const item = moduleWithSector(module); const pinned = active?.loadout.includes(module.id); return <div key={module.id} className="loadout-catalog-item" style={{ borderColor: `${module.color}88` }}><span className="loadout-catalog-icon" style={{ borderColor: module.color, background: `${module.color}22` }}>{module.icon}</span><span className="loadout-catalog-copy"><b>{module.name} <small>· {item.sector}</small></b><span>{module.description}</span></span><button type="button" disabled={!active} onClick={() => toggleFavorite(module.id)} className={pinned ? "pinned" : ""}>{pinned ? <><Check size={13} /> PINNED</> : "☆ PIN"}</button></div>; })}</div></section>
  </main>;
}
