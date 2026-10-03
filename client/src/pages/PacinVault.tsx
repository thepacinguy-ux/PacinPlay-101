import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Clipboard, Eye, EyeOff, FileKey2, HeartPulse, LockKeyhole, Plus, RefreshCw, Save, ShieldCheck, Trash2, UnlockKeyhole, X } from "lucide-react";
import { Link } from "wouter";
import { PACINVAULT_LOGO } from "@/const";
import { calculateVaultStrength, decryptVault, encryptVault, generateVaultPassword, type GenOptions, type VaultItem, type VaultTier, type VaultView, validateVaultItems, vaultHealth, vaultLimits } from "@shared/pacinVault";

type StorageLike = Pick<Storage, "getItem" | "setItem">;
const STORAGE_KEY = "pacin_vault_db";
const DEFAULT_GEN: GenOptions = { length: 16, upper: true, lower: true, numbers: true, symbols: true };

export const PACIN_VAULT_CONFIG = { id: "pacinVault", name: "PacinVault", sector: "Mind & Puzzle", description: "Zero-cloud encrypted vault with local password generation and health checks.", icon: PACINVAULT_LOGO, tier: { free: ["3-items", "12-char-generator"], silver: ["unlimited-items", "32-char-generator", "health-scan"], gold: ["64-char-generator", "decoy-mode"] } } as const;

export const loadEncryptedVault = (storage: Pick<Storage, "getItem"> | undefined) => storage?.getItem(STORAGE_KEY) ?? null;
export const vaultItemCountAllowed = (tier: VaultTier, count: number) => count < vaultLimits(tier).maxItems;

const makeItem = (): VaultItem => ({ id: `vault_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, type: "password", title: "", username: "", content: "", strength: 0, updatedAt: Date.now() });

export default function PacinVault({ userTier = "silver" as VaultTier }: { userTier?: VaultTier; params?: Record<string, string | undefined> }) {
  const [view, setView] = useState<VaultView>("locked");
  const [pin, setPin] = useState("");
  const [vault, setVault] = useState<VaultItem[]>([]);
  const [activeItem, setActiveItem] = useState<VaultItem | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [generated, setGenerated] = useState("");
  const [copied, setCopied] = useState(false);
  const [genOptions, setGenOptions] = useState<GenOptions>(DEFAULT_GEN);
  const [clipboardTimer, setClipboardTimer] = useState<number | null>(null);
  const [copyTimer, setCopyTimer] = useState<number | null>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const limits = useMemo(() => vaultLimits(userTier), [userTier]);

  useEffect(() => () => {
    if (clipboardTimer) window.clearTimeout(clipboardTimer);
    if (copyTimer) window.clearTimeout(copyTimer);
  }, [clipboardTimer, copyTimer]);

  const storage = (): StorageLike | undefined => typeof window === "undefined" ? undefined : window.localStorage;

  const unlock = async () => {
    setError(""); setNotice("");
    if (pin.trim().length < 4) { setError("Use a master PIN with at least four characters."); return; }
    const serialized = loadEncryptedVault(storage());
    try {
      const next = serialized ? await decryptVault(serialized, pin) : [];
      setVault(validateVaultItems(next)); setView("dashboard"); setNotice(serialized ? "Vault decrypted locally on this device." : "New vault initialized. Your PIN cannot be recovered.");
    } catch { setError("Decryption failed. Check the Master PIN or the local vault record."); }
  };

  const persist = async (next: VaultItem[]) => {
    try {
      const serialized = await encryptVault(next, pin);
      storage()?.setItem(STORAGE_KEY, serialized);
      setVault(next); setNotice("Encrypted locally with AES-GCM. Nothing was uploaded."); setError("");
      return true;
    } catch { setError("Could not encrypt this vault record on the device."); return false; }
  };

  const startEntry = () => { if (!vaultItemCountAllowed(userTier, vault.length)) { setError(`The Free tier is limited to ${limits.maxItems} entries.`); return; } setActiveItem(makeItem()); setView("edit"); setError(""); };
  const updateActive = (patch: Partial<VaultItem>) => setActiveItem((item) => item ? { ...item, ...patch, strength: patch.content !== undefined ? calculateVaultStrength(patch.content) : item.strength } : item);
  const saveActive = async () => { if (!activeItem) return; const nextItem = { ...activeItem, title: activeItem.title.trim() || "Untitled Secure Entry", updatedAt: Date.now() }; const next = [nextItem, ...vault.filter((item) => item.id !== nextItem.id)]; if (await persist(next)) { setActiveItem(nextItem); setView("dashboard"); } };
  const deleteActive = async () => { if (!activeItem) return; if (await persist(vault.filter((item) => item.id !== activeItem.id))) { setActiveItem(null); setView("dashboard"); } };

  const generate = (nextOptions = genOptions) => { const bounded = { ...nextOptions, length: Math.min(nextOptions.length, limits.maxGenLength) }; setGenOptions(bounded); setGenerated(generateVaultPassword(bounded)); };
  const copySecret = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setCopied(true); setNotice("Copied. Clipboard clear is scheduled for 30 seconds; check third-party clipboard managers."); if (copyTimer) window.clearTimeout(copyTimer); if (clipboardTimer) window.clearTimeout(clipboardTimer); const clearTimer = window.setTimeout(() => { void navigator.clipboard.writeText("").catch(() => undefined); setNotice("Clipboard clear attempted. Third-party clipboard managers may retain copies."); }, 30_000); setClipboardTimer(clearTimer); const doneTimer = window.setTimeout(() => setCopied(false), 2_000); setCopyTimer(doneTimer); } catch { setError("Clipboard access is unavailable. Copy the value manually."); }
  };

  const uploadMedia = (file: File | undefined) => { if (!file || userTier === "free") { setError("Media entries require Silver tier or higher."); return; } const reader = new FileReader(); reader.onload = () => { setActiveItem({ ...makeItem(), type: "media", title: file.name, content: String(reader.result), updatedAt: Date.now() }); setView("edit"); }; reader.readAsDataURL(file); };

  return <main className="pacin-vault-page">
    <section className="pacin-vault-shell">
      <header className="pacin-vault-header"><Link href="/" className="pacin-vault-back"><ArrowLeft size={15} /> Hub</Link><img src={PACINVAULT_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><h1>PacinVault</h1><p>Encrypted local vault · Mind &amp; Puzzle</p></div>{view !== "locked" && <button type="button" className="pacin-vault-icon-btn" onClick={() => { setView("dashboard"); setActiveItem(null); }} aria-label="Return to vault dashboard"><X size={16} /></button>}</header>
      <div className="pacin-vault-body">
        <aside className="pacin-vault-advisory"><ShieldCheck size={18} /><div><b>Security advisory</b><p>Zero cloud means zero recovery. If the Master PIN is lost, encrypted entries are unrecoverable. A compromised device can still expose PINs or decrypted memory.</p></div></aside>
        {notice && <div className="pacin-vault-notice" role="status">{notice}</div>}{error && <div className="pacin-vault-error" role="alert">{error}</div>}
        {view === "locked" && <div className="pacin-vault-lock"><div className="pacin-vault-lock-mark"><LockKeyhole size={34} /></div><h2>VAULT LOCKED</h2><p>AES-256 local encryption. No cloud sync. No password recovery.</p><label>Master PIN<input autoFocus type={showPin ? "text" : "password"} value={pin} onChange={(event) => setPin(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void unlock(); }} placeholder="Enter your PIN" /></label><div className="pacin-vault-lock-actions"><button type="button" onClick={() => void unlock()}><UnlockKeyhole size={16} /> Decrypt</button><button type="button" className="pacin-vault-secondary" onClick={() => setShowPin((value) => !value)} aria-label={showPin ? "Hide master PIN" : "Show master PIN"}>{showPin ? <EyeOff size={17} /> : <Eye size={17} />}</button></div><small>Use a device you trust. Your PIN never leaves this browser.</small></div>}
        {view === "dashboard" && <div className="pacin-vault-dashboard"><div className="pacin-vault-title-row"><div><span>ENCRYPTED ENTRIES</span><h2>Your local vault</h2></div><b>{vault.length} / {limits.maxItems === Infinity ? "∞" : limits.maxItems}</b></div><div className="pacin-vault-actions"><button type="button" onClick={() => { generate(); setView("generator"); }}><FileKey2 size={17} /> Generator</button><button type="button" onClick={() => { if (limits.canHealthScan) setView("health"); else setError("Health Scan requires Silver tier."); }}><HeartPulse size={17} /> Health Scan</button><button type="button" onClick={startEntry}><Plus size={17} /> Add Entry</button></div><div className="pacin-vault-list">{vault.length === 0 ? <div className="pacin-vault-empty"><LockKeyhole size={26} /><b>Vault is empty</b><span>Add a password, note, or secure media entry.</span></div> : vault.map((item) => <button type="button" className="pacin-vault-entry" key={item.id} onClick={() => { setActiveItem(item); setView("edit"); }}><span className="pacin-vault-entry-icon">{item.type === "password" ? "🔑" : item.type === "media" ? "📎" : "📝"}</span><span><b>{item.title || "Untitled Secure Entry"}</b><small>{item.username || item.type} · updated {new Date(item.updatedAt).toLocaleDateString()}</small></span></button>)}</div><button type="button" className="pacin-vault-lock-button" onClick={() => { setPin(""); setVault([]); setView("locked"); }}><LockKeyhole size={15} /> Lock Vault</button></div>}
        {view === "generator" && <div className="pacin-vault-panel"><div className="pacin-vault-title-row"><div><span>PASSWORD PROTOCOL</span><h2>Generate a strong key</h2></div><button type="button" onClick={() => setView("dashboard")} className="pacin-vault-link-btn">Back</button></div><div className="pacin-vault-generated"><code>{generated || "Generate a key"}</code><button type="button" onClick={() => void copySecret(generated)} disabled={!generated} aria-label="Copy generated password">{copied ? <Check size={17} /> : <Clipboard size={17} />}</button></div><div className="pacin-vault-strength"><span style={{ width: `${calculateVaultStrength(generated)}%` }} /><b>{calculateVaultStrength(generated)}%</b></div><label>Length <strong>{genOptions.length}</strong><input type="range" min={8} max={limits.maxGenLength} value={genOptions.length} onChange={(event) => generate({ ...genOptions, length: Number(event.target.value) })} /></label><div className="pacin-vault-checks">{(["upper", "lower", "numbers", "symbols"] as const).map((key) => <label key={key}><input type="checkbox" checked={genOptions[key]} onChange={() => generate({ ...genOptions, [key]: !genOptions[key] })} /> {key}</label>)}</div><button type="button" className="pacin-vault-primary" onClick={() => generate()}><RefreshCw size={16} /> Regenerate</button></div>}
        {view === "health" && <div className="pacin-vault-panel"><div className="pacin-vault-title-row"><div><span>LOCAL AUDIT</span><h2>Vault health</h2></div><button type="button" onClick={() => setView("dashboard")} className="pacin-vault-link-btn">Back</button></div>{(() => { const health = vaultHealth(vault); return <div className="pacin-vault-health-grid"><div><b>{health.total}</b><span>Passwords</span></div><div><b>{health.weak}</b><span>Weak keys</span></div><div><b>{health.old}</b><span>Older than 90d</span></div><div><b>{health.duplicates}</b><span>Duplicates</span></div></div>; })()}<p className="pacin-vault-health-note">Health metrics run locally against decrypted memory and are never uploaded.</p></div>}
        {view === "edit" && activeItem && <div className="pacin-vault-panel"><div className="pacin-vault-title-row"><div><span>SECURE ENTRY</span><h2>{activeItem.id.startsWith("vault_") && !activeItem.title ? "New entry" : "Edit entry"}</h2></div><button type="button" onClick={() => setView("dashboard")} className="pacin-vault-link-btn">Back</button></div><label>Type<select value={activeItem.type} onChange={(event) => updateActive({ type: event.target.value as VaultItem["type"] })}><option value="password">Password</option><option value="note">Secure note</option><option value="media" disabled={userTier === "free"}>Media</option></select></label><label>Title<input value={activeItem.title} onChange={(event) => updateActive({ title: event.target.value })} placeholder="Entry title" /></label>{activeItem.type === "password" && <label>Username<input value={activeItem.username ?? ""} onChange={(event) => updateActive({ username: event.target.value })} placeholder="Username or email" /></label>}<label>Secret content<textarea value={activeItem.content} onChange={(event) => updateActive({ content: event.target.value })} placeholder={activeItem.type === "password" ? "Paste or generate a password" : "Encrypted note content"} /></label>{activeItem.type === "password" && <div className="pacin-vault-entry-strength">Strength {activeItem.strength ?? calculateVaultStrength(activeItem.content)}%</div>}<div className="pacin-vault-form-actions"><button type="button" className="pacin-vault-primary" onClick={() => void saveActive()}><Save size={16} /> Save encrypted entry</button><button type="button" className="pacin-vault-danger" onClick={() => void deleteActive()}><Trash2 size={16} /> Delete</button></div></div>}
      </div>
      <footer className="pacin-vault-footer"><span>LOCAL ONLY · AES-GCM 256</span><label className="pacin-vault-media">{userTier === "free" ? "Media requires Silver" : "Attach media"}<input ref={mediaInputRef} type="file" accept="image/*,video/*,audio/*" onChange={(event) => uploadMedia(event.target.files?.[0])} /></label></footer>
    </section>
  </main>;
}
