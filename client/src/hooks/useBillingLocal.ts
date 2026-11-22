import { useEffect, useMemo, useState } from "react";

export type BillingMode = "solo" | "local-pass-and-play" | "online";
export type LocalPurchase = { bundleId: string; price: string; date: string; deviceId: string; players: string[]; demo: boolean };
const MODE_KEY = "pacinPlay_billingMode";
const PURCHASE_KEY = "pacinPlay_purchases_local";
const DEVICE_KEY = "pacinPlay_local_device_id";
const modeLabel: Record<BillingMode, string> = { solo: "Solo - Just Me", "local-pass-and-play": "Local Pass-and-Play - Share Tablet", online: "Online - With Account" };
function deviceId() { const existing = localStorage.getItem(DEVICE_KEY); if (existing) return existing; const id = `tablet-${crypto.randomUUID().slice(0, 8)}`; localStorage.setItem(DEVICE_KEY, id); return id; }
export function readLocalPurchases(): LocalPurchase[] { try { const value = JSON.parse(localStorage.getItem(PURCHASE_KEY) || "[]"); return Array.isArray(value) ? value : []; } catch { return []; } }
export function useBillingLocal() {
  const [mode, setMode] = useState<BillingMode>(() => (localStorage.getItem(MODE_KEY) as BillingMode) || (window.innerWidth >= 768 ? "local-pass-and-play" : "solo"));
  const [demo, setDemo] = useState(() => localStorage.getItem("pacinPlay_demo_billing") !== "false");
  const [purchases, setPurchases] = useState<LocalPurchase[]>(readLocalPurchases);
  useEffect(() => { localStorage.setItem(MODE_KEY, mode); }, [mode]);
  useEffect(() => { localStorage.setItem("pacinPlay_demo_billing", String(demo)); }, [demo]);
  const purchase = async (bundleId: string, price: string, players: string[] = []) => {
    const receipt: LocalPurchase = { bundleId, price, date: new Date().toISOString(), deviceId: deviceId(), players, demo };
    const next = [...purchases.filter((item) => item.bundleId !== bundleId), receipt];
    localStorage.setItem(PURCHASE_KEY, JSON.stringify(next)); setPurchases(next);
    try { const request = indexedDB.open("pacinPlay-billing", 1); request.onupgradeneeded = () => request.result.createObjectStore("receipts", { keyPath: "bundleId" }); request.onsuccess = () => { const db = request.result; const tx = db.transaction("receipts", "readwrite"); tx.objectStore("receipts").put(receipt); }; } catch { /* localStorage remains the fallback */ }
    return receipt;
  };
  const restore = () => { const restored = readLocalPurchases(); setPurchases(restored); return restored; };
  const clear = (pin: string) => { if (pin !== (localStorage.getItem("pacinPlay_operator_pin") || "0000")) return false; localStorage.removeItem(PURCHASE_KEY); setPurchases([]); return true; };
  return useMemo(() => ({ mode, setMode, modeLabel, demo, setDemo, purchases, purchase, restore, clear, isUnlocked: (bundleId: string) => purchases.some((item) => item.bundleId === bundleId) }), [mode, demo, purchases]);
}
