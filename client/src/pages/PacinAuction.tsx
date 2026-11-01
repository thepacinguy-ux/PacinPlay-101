import React, { useEffect, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";
import { PACINAUCTION_LOGO } from "@/const";

export type AuctionLot = { items: string[]; value: number };
export const AUCTION_START_BID = 50;
const LOTS = [["🎁", "💎", "🧸"], ["🎁", "📦", "🪙"], ["🎨", "📚", "🎧"], ["🧩", "🕹️", "💿"]];
export function nextAuctionLot(seed = Math.random()): AuctionLot { const items = LOTS[Math.floor(seed * LOTS.length) % LOTS.length]; return { items, value: Math.floor(80 + seed * 100) }; }

export default function PacinAuction() {
  const { vibrate } = useHaptics();
  const [bid, setBid] = useState(AUCTION_START_BID);
  const [inventory, setInventory] = useState<string[]>([]);
  const [lot, setLot] = useState<AuctionLot>(() => nextAuctionLot());
  const [message, setMessage] = useState("Raise the bid or turbo-buy at 70% value.");
  const buy = () => { if (bid < lot.value * .7) { setMessage("Bid too low — reach 70% of the lot value."); vibrate("error"); return; } setInventory(value => [...value, ...lot.items]); setLot(nextAuctionLot()); setBid(AUCTION_START_BID); setMessage("Lot secured. New vault lot loaded."); vibrate("complete"); };
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key.toLowerCase() === "gas") setBid(value => value + 5); if (event.key.toLowerCase() === "brake") setBid(value => Math.max(0, value - 5)); if (event.key.toLowerCase() === "turbo") buy(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); });
  return <main className="mx-auto min-h-[75vh] w-full max-w-2xl rounded-3xl border-2 border-orange-400 bg-[#0A1931] p-5 font-mono text-white"><header className="flex items-center gap-3"><img src={PACINAUCTION_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-20 w-20 rounded-2xl border-2 border-orange-400 object-cover" /><div><h1 className="text-2xl font-black text-orange-400">PacinAUCTION // MASTER VAULT</h1><p className="mt-1 text-xs text-cyan-300">Lot flipping · bid, secure, and grow the operator vault.</p></div></header><div className="mt-5 rounded-2xl border-2 border-orange-400 bg-[#132a4a] p-5"><div className="text-4xl">{lot.items.join(" ")}</div><div className="mt-4 grid grid-cols-3 gap-2 text-xs"><span>VALUE ${lot.value}</span><span>BID ${bid}</span><span>PROFIT ${lot.value - bid}</span></div><div className="mt-4 h-3 overflow-hidden rounded-full bg-[#0A1931]"><div className="h-full bg-cyan-300 transition-all" style={{ width: `${Math.min(100, bid / lot.value * 100)}%` }} /></div></div><div className="mt-4 grid grid-cols-2 gap-3"><button type="button" onClick={() => { setBid(value => value + 5); vibrate("progress"); }} className="rounded-xl bg-orange-400 p-4 font-black text-[#0A1931]">GAS · BID +5</button><button type="button" onClick={buy} className="rounded-xl bg-cyan-300 p-4 font-black text-[#0A1931]">TURBO BUY</button></div><p aria-live="polite" className="mt-3 rounded-xl border border-cyan-800 p-3 text-xs text-cyan-200">{message}</p><div className="mt-4 rounded-2xl border border-orange-400/60 p-4"><h2 className="text-sm font-black text-orange-300">VAULT · {inventory.length} ITEMS</h2><div className="mt-2 text-2xl">{inventory.length ? inventory.join(" ") : "— empty —"}</div></div></main>;
}
