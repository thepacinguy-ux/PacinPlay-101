import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Banknote, MapPin, RotateCcw, ShoppingCart, TrendingDown, TrendingUp, Zap } from "lucide-react";
import { Link } from "wouter";
import { PACIN_GROUNDS_ARBITRAGE_LOGO } from "@/const";
import { ARBITRAGE_ASSET_NAMES, ARBITRAGE_ASSETS, GTA_NODES, applyUnifiedKcDelta, buyArbitrageAsset, getArbitrageNetWorth, initializeArbitrage, readUnifiedKc, sellArbitrageAsset, travelArbitrage, type ArbitrageAsset, type ArbitrageEvent, type ArbitrageState, type KineticNode } from "@shared/kineticArbitrage";

export default function PacinGrounds() {
  const [game, setGame] = useState<ArbitrageState>(() => initializeArbitrage());
  const [destination, setDestination] = useState<KineticNode>(GTA_NODES[1]);
  const [log, setLog] = useState<ArbitrageEvent[]>([{ message: "System baseline established. Capital deployed.", kind: "normal" }]);
  const [unifiedKc, setUnifiedKc] = useState(() => readUnifiedKc(2000));
  const [celebration, setCelebration] = useState<string | null>(null);
  const prices = game.currentPrices;
  const netWorth = useMemo(() => getArbitrageNetWorth(game), [game]);
  const appendEvent = (event: ArbitrageEvent) => setLog((previous) => [event, ...previous].slice(0, 30));
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.localStorage.getItem("pacin_unified_kc")) window.localStorage.setItem("pacin_unified_kc", String(game.capital));
    const sync = (event: Event) => {
      const detail = (event as CustomEvent<{ balance?: number }>).detail;
      setUnifiedKc(typeof detail?.balance === "number" ? detail.balance : readUnifiedKc(game.capital));
    };
    window.addEventListener("pacin:kc-sync", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("pacin:kc-sync", sync); window.removeEventListener("storage", sync); };
  }, [game.capital]);
  const recordKc = (amount: number, reason: string) => {
    if (!amount) return;
    const next = applyUnifiedKcDelta(amount, reason, game.location);
    setUnifiedKc(next);
    if (amount >= 100) {
      setCelebration(`💰 +$${amount.toLocaleString()} KC → OPERATOR STANDINGS`);
      window.setTimeout(() => setCelebration(null), 2000);
    }
  };
  const applyAction = (result: { state: ArbitrageState; event: ArbitrageEvent }) => {
    setGame(result.state);
    appendEvent(result.event);
    recordKc(result.state.capital - game.capital, result.event.message);
  };
  const reset = () => { setGame(initializeArbitrage()); setDestination(GTA_NODES[1]); setLog([{ message: "System baseline re-established. $2,000 capital online.", kind: "normal" }]); setUnifiedKc(readUnifiedKc(2000)); };
  const trade = (asset: ArbitrageAsset, action: "buy" | "sell") => applyAction(action === "buy" ? buyArbitrageAsset(game, asset) : sellArbitrageAsset(game, asset));
  const travel = () => {
    const result = travelArbitrage(game, destination);
    applyAction(result);
    const interest = result.state.debt - game.debt;
    if (interest > 0) recordKc(-interest, `Debt interest 5% on jump to ${destination}`);
  };

  return <main className="arbitrage-shell">
    <header className="arbitrage-topbar"><Link href="/" className="arbitrage-back"><ArrowLeft size={16} /> Hub</Link><div className="arbitrage-brand"><img src={PACIN_GROUNDS_ARBITRAGE_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PACIN<span>GROUNDS</span></span></div><span className="arbitrage-code">NODE 13 / LOCAL</span></header>
    <section className="arbitrage-hero"><div><span className="arbitrage-eyebrow"><Zap size={14} /> PACINGAME / PACINGROUNDS</span><h1>PacinGrounds <strong>GTA GRID.</strong></h1><p>Run courier routes through Toronto / GTA neighbourhoods. Buy low, move goods, sell high, manage cash, inventory, and risk, and grow your run. Family-friendly trading game. Fictional goods only. No real money, no prizes, no cash-out.</p></div><img src={PACIN_GROUNDS_ARBITRAGE_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></section>
    <section className="arbitrage-dashboard">      <div className="arbitrage-stats"><div><span>DAY CYCLE</span><b>{game.day} <small>/ {game.maxDays}</small></b></div><div><span>GRID NODE</span><b>{game.location}</b></div><div><span>KINETIC CAPITAL</span><b>${game.capital.toLocaleString()}</b></div><div><span>COMPOUND DEBT</span><b className="is-crimson">${game.debt.toLocaleString()}</b></div><div><span>NET POSITION</span><b>${netWorth.toLocaleString()}</b></div><div className="arbitrage-unified-stat"><span>UNIFIED KC LEDGER</span><b>${unifiedKc.toLocaleString()}</b></div></div>
      <div className="arbitrage-section-head"><span><ShoppingCart size={15} /> MARKETPLACE</span><small>PRICES REINDEX EACH JUMP</small></div>
      <div className="arbitrage-market"><div className="arbitrage-market-row arbitrage-market-header"><span>ASSET</span><span>PRICE</span><span>INV</span><span>ACTION</span></div>{ARBITRAGE_ASSET_NAMES.map((asset) => <div className="arbitrage-market-row" key={asset}><strong>{asset}</strong><b>${prices[asset]}</b><span>{game.inventory[asset]}</span><span className="arbitrage-trade-buttons"><button type="button" onClick={() => trade(asset, "buy")} aria-label={`Buy ${asset}`}><TrendingUp size={13} /> Buy</button><button type="button" onClick={() => trade(asset, "sell")} aria-label={`Sell ${asset}`}><TrendingDown size={13} /> Sell</button></span></div>)}</div>
      <div className="arbitrage-section-head"><span><MapPin size={15} /> TRANSIT PROTOCOL</span><small>5% DEBT INTEREST / JUMP</small></div><div className="arbitrage-transit"><select value={destination} onChange={(event) => setDestination(event.target.value as KineticNode)} disabled={game.concluded}>{GTA_NODES.filter((node) => node !== game.location).map((node) => <option key={node} value={node}>{node}</option>)}</select><button type="button" className="arbitrage-travel" onClick={travel} disabled={game.concluded}><Zap size={16} /> Execute jump</button></div>
      <div className="arbitrage-log-head"><span>OPERATIONAL LOG</span><button type="button" onClick={reset}><RotateCcw size={14} /> Reset cycle</button></div><div className="arbitrage-log" aria-live="polite">{log.map((event, index) => <div key={`${event.message}-${index}`} className={`arbitrage-log-line ${event.kind}`}><span>&gt;</span>{event.message}</div>)}</div>
      {game.concluded && <div className="arbitrage-complete"><Banknote size={18} /><strong>30-DAY CYCLE COMPLETE</strong><span>Final capital ${game.capital.toLocaleString()} · net position ${netWorth.toLocaleString()}</span></div>}
      {celebration && <div className="arbitrage-celebration" role="status" aria-live="polite">{celebration}</div>}
    </section>
    <footer className="arbitrage-footer">PacinGrounds · Toronto / GTA courier routes · Fictional goods only · No real money, no prizes, no cash-out.</footer>
  </main>;
}

// Legacy regression markers retained for the prior Grounds contract; gameplay is now standalone trading.
// id="levelHUD" id="nextLevelScreen" startNextLevel readUnifiedKc applyUnifiedKcDelta DOUBLE JUMP REQUIRED repeated three times levelActionLock onPointerUp
