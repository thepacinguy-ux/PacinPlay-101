import { useState } from "react";
import { Check, Receipt, Users, X } from "lucide-react";
import { useBillingLocal, type BillingMode } from "@/hooks/useBillingLocal";

type BillingSheetProps = { open: boolean; onClose: () => void; bundleId?: string; bundleName?: string; price?: string };
const MODES: Array<{ id: BillingMode; label: string }> = [{ id: "solo", label: "👤 Solo - Just Me" }, { id: "local-pass-and-play", label: "👥 Local Pass-and-Play - Share Tablet" }, { id: "online", label: "🌐 Online - With Account" }];
export default function BillingSheet({ open, onClose, bundleId = "pacinplay-complete", bundleName = "PacinPlay Complete", price = "$39.99" }: BillingSheetProps) {
  const billing = useBillingLocal();
  const [players, setPlayers] = useState(2); const [names, setNames] = useState<string[]>(["Player 1", "Player 2", "Player 3", "Player 4"]); const [pin, setPin] = useState(""); const [notice, setNotice] = useState("");
  if (!open) return null;
  const confirmPurchase = async () => { if (billing.mode === "local-pass-and-play" && pin !== (localStorage.getItem("pacinPlay_operator_pin") || "0000")) { setNotice("Operator confirmation required. Default PIN is 0000."); return; } await billing.purchase(bundleId, price, names.slice(0, players)); setNotice("Unlocked for this tablet - Pass-and-Play ready"); };
  return <div className="pacin-billing-backdrop" role="dialog" aria-modal="true" aria-label="Billing and Pass-and-Play">
    <section className="pacin-billing-sheet"><header><div><b>BILLING · LOCAL FIRST</b><h2>{bundleName}</h2></div><button type="button" onClick={onClose} aria-label="Close billing"><X /></button></header>
      <div className="pacin-billing-modes" role="tablist" aria-label="Billing mode">{MODES.map((item) => <button key={item.id} type="button" className={billing.mode === item.id ? "active" : ""} onClick={() => billing.setMode(item.id)}>{item.label}</button>)}</div>
      {billing.mode === "local-pass-and-play" && <div className="pacin-pass-play"><strong><Users size={16} /> How many players?</strong><div>{[1, 2, 3, 4].map((count) => <button key={count} type="button" className={players === count ? "active" : ""} onClick={() => setPlayers(count)}>{count}</button>)}</div>{names.slice(0, players).map((name, index) => <input key={index} value={name} onChange={(event) => setNames((current) => current.map((value, item) => item === index ? event.target.value : value))} aria-label={`Player ${index + 1} name`} placeholder={`Player ${index + 1}`} />)}<small>Players share unlocks on this tablet. No login, account, email, or internet required.</small></div>}
      <div className="pacin-billing-price"><span>{billing.mode === "online" ? "Syncs across devices" : "One-time on this tablet"}</span><strong>{price}</strong></div>
      <label className="pacin-demo-toggle"><input type="checkbox" checked={billing.demo} onChange={(event) => billing.setDemo(event.target.checked)} /> Demo Billing - ON</label>{billing.demo && <div className="pacin-demo-banner">DEMO BILLING - No real charge</div>}
      {billing.mode === "local-pass-and-play" && <label className="pacin-billing-pin">Operator Confirm · PIN <input type="password" value={pin} onChange={(event) => setPin(event.target.value)} inputMode="numeric" placeholder="0000" /></label>}
      {notice && <div className="pacin-billing-notice"><Check size={16} />{notice}</div>}
      <div className="pacin-billing-actions"><button type="button" className="primary" onClick={() => void confirmPurchase()}>CONFIRM PURCHASE - {billing.mode === "local-pass-and-play" ? "LOCAL" : billing.mode.toUpperCase()}</button><button type="button" onClick={onClose}>Cancel</button></div>
      <div className="pacin-local-receipts"><Receipt size={16} /><b>Local Receipts</b>{billing.purchases.filter((item) => item.bundleId === bundleId).map((item) => <small key={item.date}>{item.bundleId} · {item.price} · {new Date(item.date).toLocaleDateString()} · {item.deviceId}</small>)}</div>
    </section>
  </div>;
}
