import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CircleHelp, Coins, Dice5, Drum, Gem, Volume2, VolumeX } from "lucide-react";
import { Link } from "wouter";
import { PACIN_GROUNDS_CARIBBEAN_LOGO } from "@/const";
import { advanceCricket, createCaribbeanState, playDomino, resolveCricket, returnToCaribbeanMenu, rollLudo, startCaribbeanProtocol, startCricketDelivery, tickDomino, type CaribbeanProtocol, type CaribbeanState } from "@shared/pacinGroundsCaribbean";

const pitchPositions = Array.from({ length: 12 }, (_, index) => index + 1);
const protocols: { id: Exclude<CaribbeanProtocol, "menu">; title: string; subtitle: string; cost: number; yieldText: string; icon: typeof Drum }[] = [
  { id: "cricket", title: "Calypso Strike", subtitle: "ANSI cricket timing", cost: 0, yieldText: "+$6 precision yield", icon: Drum },
  { id: "domino", title: "Kinetic Chain", subtitle: "Tactical domino match", cost: 10, yieldText: "+$20 chain yield", icon: Gem },
  { id: "ludo", title: "The Blockade", subtitle: "Ludo evasion protocol", cost: 15, yieldText: "+$8 per strike", icon: Dice5 },
];

function useCheesyTone(enabled: boolean) {
  return (kind: "tap" | "success" | "failure") => {
    if (!enabled || typeof window === "undefined") return;
    try {
      const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const ctx = new AudioCtor();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const settings = { tap: [240, 0.08], success: [620, 0.18], failure: [120, 0.2] }[kind];
      oscillator.type = kind === "failure" ? "square" : "triangle";
      oscillator.frequency.value = settings[0];
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + settings[1]);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(); oscillator.stop(ctx.currentTime + settings[1] + 0.02);
      window.setTimeout(() => ctx.close().catch(() => undefined), 350);
    } catch { /* browser audio is optional */ }
  };
}

export default function PacinGroundsCaribbean() {
  const [game, setGame] = useState<CaribbeanState>(() => createCaribbeanState());
  const [muted, setMuted] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const tone = useCheesyTone(!muted);
  const isActive = game.protocol !== "menu";

  useEffect(() => {
    if (game.protocol !== "domino" || !game.domino.active) return;
    const timer = window.setInterval(() => setGame((current) => tickDomino(current)), 1000);
    return () => window.clearInterval(timer);
  }, [game.protocol, game.domino.active]);

  useEffect(() => {
    if (game.protocol !== "cricket" || !game.cricket.active) return;
    const timer = window.setInterval(() => setGame((current) => advanceCricket(current)), 110);
    return () => window.clearInterval(timer);
  }, [game.protocol, game.cricket.active]);

  useEffect(() => {
    if (game.cricket.outcome === "success" || game.domino.outcome === "success" || game.ludo.outcome === "success") tone("success");
    if (game.cricket.outcome === "failure" || game.domino.outcome === "failure" || game.ludo.outcome === "failure") tone("failure");
    // Only react to outcome changes; the state objects remain deterministic and local.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.cricket.outcome, game.domino.outcome, game.ludo.outcome]);

  const start = (protocol: Exclude<CaribbeanProtocol, "menu">) => { const next = startCaribbeanProtocol(game, protocol); setGame(next); tone("tap"); };
  const back = () => { setGame(returnToCaribbeanMenu(game)); tone("tap"); };
  const beginCricket = () => { setGame(startCricketDelivery(game)); tone("tap"); };
  const swing = () => { const hit = game.cricket.position === 11 || game.cricket.position === 12; setGame(resolveCricket(game, hit, hit ? "BOUNDARY" : "MISS")); };
  const dominoMatches = (index: number) => { setGame(playDomino(game, index)); };
  const ludoRoll = () => { const die = Math.floor(Math.random() * 6) + 1; setGame(rollLudo(game, die)); tone("tap"); };
  const reset = () => { setGame(createCaribbeanState()); tone("tap"); };
  const currentProtocol = protocols.find((item) => item.id === game.protocol);

  const ludoCells = useMemo(() => Array.from({ length: 25 }, (_, index) => index), []);

  return <main className="caribbean-shell">
    <header className="caribbean-hud"><Link href="/" className="caribbean-back"><ArrowLeft size={16} /> Hub</Link><div className="caribbean-brand"><img src={PACIN_GROUNDS_CARIBBEAN_LOGO} alt="PacinGrounds Caribbean Hub" /><div><strong>PACIN<span>GROUNDS</span></strong><small>THE CARIBBEAN HUB</small></div></div><div className="caribbean-hud-actions"><button type="button" onClick={() => setShowRules((value) => !value)} aria-label="Toggle Caribbean Hub rules"><CircleHelp size={16} /></button><button type="button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Enable Caribbean Hub audio" : "Mute Caribbean Hub audio"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><div className="caribbean-capital"><Coins size={15} /> $<strong>{game.capital}</strong> KC</div></div></header>
    <section className="caribbean-hero"><div><span className="caribbean-kicker">PACIN GROUND STATION / ADD-ON 18</span><h1>Caribbean <strong>Hub.</strong></h1><p>Three lightweight protocols. One shared Kinetic Capital economy. Play for timing, pattern recognition, and controlled momentum.</p></div><img src={PACIN_GROUNDS_CARIBBEAN_LOGO} alt="PacinGrounds Caribbean Hub artwork" /></section>
    {showRules && <section className="caribbean-rules"><strong>Operator brief:</strong> Calypso Strike is free. Kinetic Chain costs $10 KC and The Blockade costs $15 KC. Audio is synthesized locally by the browser and can be muted at any time.</section>}
    {!isActive ? <section className="caribbean-protocol-grid">{protocols.map(({ id, title, subtitle, cost, yieldText, icon: Icon }) => <article className={`caribbean-protocol-card ${id}`} key={id}><Icon size={25} /><span className="caribbean-protocol-number">{id === "cricket" ? "01" : id === "domino" ? "02" : "03"}</span><h2>{title}</h2><p>{subtitle}. {yieldText}.</p><small>{cost ? `BUY-IN $${cost} KC` : "FREE PRACTICE"}</small><button type="button" onClick={() => start(id)}>{cost ? `Wager $${cost} & initiate` : "Initiate protocol"}</button></article>)}</section> : <section className="caribbean-game-panel"><div className="caribbean-panel-head"><div><span className="caribbean-kicker">ACTIVE PROTOCOL</span><h2>{currentProtocol?.title}</h2></div><button type="button" onClick={back}><ArrowLeft size={14} /> Menu</button></div>{game.protocol === "cricket" && <div className="caribbean-cricket"><div className="caribbean-ansi-stage"><pre><span className="wi-maroon">[AI]</span> {pitchPositions.map((position) => <span key={position} className={position === 11 || position === 12 ? "wi-zone" : position === game.cricket.position ? "wi-ball" : "wi-dash"}>{position === game.cricket.position ? "o" : position === 11 || position === 12 ? "|" : "-"} </span>)}<span className="wi-green">[OP]</span></pre><p>{game.cricket.active ? "Incoming payload — wait for the target zone." : game.cricket.outcome ? (game.cricket.outcome === "success" ? "BOUNDARY secured. Capital yield confirmed." : "Wicket compromised. Reset for another delivery.") : "ANSI cricket timing drill"}</p></div><div className="caribbean-actions"><button type="button" onClick={beginCricket} disabled={game.cricket.active || Boolean(game.cricket.outcome)}>Incoming delivery</button><button type="button" className="caribbean-alt-action" onClick={swing} disabled={!game.cricket.active}>Kinetic swing</button></div></div>}{game.protocol === "domino" && <div className="caribbean-domino"><div className="caribbean-timer"><span style={{ width: `${(game.domino.timeLeft / 7) * 100}%` }} /></div><div className="caribbean-domino-card"><small>TARGET BONE</small><div className="bone target"><b>{game.domino.target[0]}</b><b>{game.domino.target[1]}</b></div></div><div className="caribbean-domino-card"><small>OPERATOR HAND · SLAM TO MATCH</small><div className="caribbean-bone-row">{game.domino.hand.map((bone, index) => <button type="button" className="bone" key={`${bone.join("-")}-${index}`} onClick={() => dominoMatches(index)} disabled={!game.domino.active}><b>{bone[0]}</b><b>{bone[1]}</b></button>)}</div></div><p className="caribbean-result">{game.domino.active ? `${game.domino.timeLeft}s remaining — match either target side.` : game.domino.outcome === "success" ? "Chain complete. Capital yield confirmed." : "Chain collapsed. Reset for another run."}</p></div>}{game.protocol === "ludo" && <div className="caribbean-ludo"><div className="caribbean-ludo-grid">{ludoCells.map((cell) => <div key={cell} className={`caribbean-ludo-cell ${cell === game.ludo.playerPosition ? "operator" : ""} ${game.ludo.saboteurPositions.includes(cell) ? "saboteur" : ""}`}>{cell === game.ludo.playerPosition ? "●" : game.ludo.saboteurPositions.includes(cell) ? "×" : ""}</div>)}</div><div className="caribbean-die"><span>TACTICAL DIE</span><strong>{game.ludo.die ?? "—"}</strong></div><button type="button" className="caribbean-roll" onClick={ludoRoll} disabled={!game.ludo.active}><Dice5 size={18} /> Roll tactical die</button><p className="caribbean-result">{game.ludo.active ? "You are the cyan operator. Strike red saboteurs before they breach the core." : game.ludo.outcome === "success" ? "Blockade cleared. Capital yield confirmed." : "The blockade is closed. Reset for another run."}</p></div>}<button type="button" className="caribbean-reset" onClick={reset}>Reset Caribbean Hub</button></section>}
    <div className="caribbean-terminal" aria-live="polite">{game.log}</div><footer>pacingrounds // brought to you by the creative minds at PacinGuy Productions</footer>
  </main>;
}
