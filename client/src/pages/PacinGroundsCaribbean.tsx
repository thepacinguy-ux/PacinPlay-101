import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CircleHelp, Coins, Dice5, Drum, Gem, Music, Volume2, VolumeX } from "lucide-react";
import { Link } from "wouter";
import { PACIN_GROUNDS_CARIBBEAN_LOGO } from "@/const";
import { advanceCricket, beginNextDominoRound, createCaribbeanState, drawDominoForPlayer, getDominoValidMoves, passDominoTurn, playDominoAI, playDominoTile, resolveCricket, returnToCaribbeanMenu, rollLudo, startCaribbeanProtocol, startCricketDelivery, tickDomino, type CaribbeanProtocol, type CaribbeanState, type DominoSide } from "@shared/pacinGroundsCaribbean";

const pitchPositions = Array.from({ length: 12 }, (_, index) => index + 1);
const protocols: { id: Exclude<CaribbeanProtocol, "menu">; title: string; subtitle: string; cost: number; yieldText: string; icon: typeof Drum }[] = [
  { id: "cricket", title: "Calypso Strike", subtitle: "ANSI cricket timing", cost: 0, yieldText: "+$6 precision yield", icon: Drum },
  { id: "domino", title: "Kinetic Chain", subtitle: "6-Love Cutthroat dominoes", cost: 10, yieldText: "All Fives scoring", icon: Gem },
  { id: "ludo", title: "The Blockade", subtitle: "Ludo evasion protocol", cost: 15, yieldText: "+$8 per strike", icon: Dice5 },
];

function useCheesyTone(enabled: boolean) {
  return (kind: "tap" | "success" | "failure" | "music") => {
    if (!enabled || typeof window === "undefined") return;
    try {
      const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const ctx = new AudioCtor();
      const notes = kind === "music" ? [262, 330, 392] : [{ tap: 240, success: 620, failure: 120 }[kind]];
      notes.forEach((frequency, index) => {
        const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
        oscillator.type = kind === "failure" ? "square" : kind === "music" ? "sine" : "triangle";
        oscillator.frequency.value = frequency;
        const start = ctx.currentTime + index * (kind === "music" ? 0.16 : 0);
        gain.gain.setValueAtTime(0.0001, start); gain.gain.exponentialRampToValueAtTime(kind === "music" ? 0.035 : 0.08, start + 0.01); gain.gain.exponentialRampToValueAtTime(0.0001, start + (kind === "music" ? 0.14 : kind === "failure" ? 0.2 : 0.12));
        oscillator.connect(gain).connect(ctx.destination); oscillator.start(start); oscillator.stop(start + 0.22);
      });
      window.setTimeout(() => ctx.close().catch(() => undefined), 800);
    } catch { /* optional browser audio */ }
  };
}

export default function PacinGroundsCaribbean() {
  const [game, setGame] = useState<CaribbeanState>(() => createCaribbeanState());
  const [muted, setMuted] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const tone = useCheesyTone(!muted);
  const music = useCheesyTone(!muted && musicOn);
  const isActive = game.protocol !== "menu";
  const currentProtocol = protocols.find((item) => item.id === game.protocol);
  const ludoCells = useMemo(() => Array.from({ length: 25 }, (_, index) => index), []);

  useEffect(() => {
    if (game.protocol !== "domino" || !game.domino.active || game.domino.turn === 0) return;
    const timer = window.setTimeout(() => setGame((current) => playDominoAI(current)), 1200);
    return () => window.clearTimeout(timer);
  }, [game.protocol, game.domino.active, game.domino.turn]);

  useEffect(() => {
    if (game.protocol !== "domino" || !game.domino.active || game.domino.turn !== 0) return;
    if (getDominoValidMoves(game.domino).length > 0) return;
    if (game.domino.boneyard.length > 0) {
      const timer = window.setTimeout(() => setGame((current) => drawDominoForPlayer(current)), 350);
      return () => window.clearTimeout(timer);
    }
    setGame((current) => passDominoTurn(current));
  }, [game.protocol, game.domino.active, game.domino.turn, game.domino.boneyard.length, game.domino.hands[0].length, game.domino.boardEnds]);

  useEffect(() => {
    if (game.protocol !== "domino" || !game.domino.active || game.domino.turn !== 0 || !musicOn) return;
    music("music");
  }, [game.protocol, game.domino.active, game.domino.turn, musicOn]);

  useEffect(() => {
    if (game.protocol !== "domino" || !game.domino.active) return;
    const timer = window.setTimeout(() => setGame((current) => {
      const next = tickDomino(current);
      return next.domino.timeLeft < current.domino.timeLeft ? next : current;
    }), 1000);
    return () => window.clearTimeout(timer);
  }, [game.protocol, game.domino.active, game.domino.turn, game.domino.boneyard.length, game.domino.hands[0].length, game.domino.hands[1].length, game.domino.hands[2].length, game.domino.timeLeft]);

  useEffect(() => {
    if (game.protocol !== "cricket" || !game.cricket.active) return;
    const timer = window.setInterval(() => setGame((current) => advanceCricket(current)), 110);
    return () => window.clearInterval(timer);
  }, [game.protocol, game.cricket.active]);

  const start = (protocol: Exclude<CaribbeanProtocol, "menu">) => { const next = startCaribbeanProtocol(game, protocol); setGame(next); tone("tap"); if (protocol === "domino") music("music"); };
  const back = () => { setGame(returnToCaribbeanMenu(game)); tone("tap"); };
  const beginCricket = () => { setGame(startCricketDelivery(game)); tone("tap"); };
  const swing = () => { const hit = game.cricket.position === 11 || game.cricket.position === 12; setGame(resolveCricket(game, hit, hit ? "BOUNDARY" : "MISS")); };
  const playHumanTile = (index: number, side: DominoSide) => { setGame(playDominoTile(game, 0, index, side)); tone("tap"); };
  const ludoRoll = () => { setGame(rollLudo(game, Math.floor(Math.random() * 6) + 1)); tone("tap"); };
  const reset = () => { setGame(createCaribbeanState()); tone("tap"); };

  return <main className="caribbean-shell">
    <header className="caribbean-hud"><Link href="/" className="caribbean-back"><ArrowLeft size={16} /> Hub</Link><div className="caribbean-brand"><img src={PACIN_GROUNDS_CARIBBEAN_LOGO} alt="PacinGrounds Caribbean Hub" /><div><strong>PACIN<span>GROUNDS</span></strong><small>THE CARIBBEAN HUB</small></div></div><div className="caribbean-hud-actions"><button type="button" onClick={() => setShowRules((value) => !value)} aria-label="Toggle Caribbean Hub rules"><CircleHelp size={16} /></button><button type="button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Enable Caribbean Hub audio" : "Mute Caribbean Hub audio"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><button type="button" onClick={() => setMusicOn((value) => !value)} aria-label={musicOn ? "Turn off Kinetic Chain music" : "Turn on Kinetic Chain music"}><Music size={16} /></button><div className="caribbean-capital"><Coins size={15} /> $<strong>{game.capital}</strong> KC</div></div></header>
    <section className="caribbean-hero"><div><span className="caribbean-kicker">PACIN GROUND STATION / ADD-ON 18</span><h1>Caribbean <strong>Hub.</strong></h1><p>Three lightweight protocols. One shared Kinetic Capital economy. Play for timing, pattern recognition, and controlled momentum.</p></div><img src={PACIN_GROUNDS_CARIBBEAN_LOGO} alt="PacinGrounds Caribbean Hub artwork" /></section>
    {showRules && <section className="caribbean-rules"><strong>Operator brief:</strong> Calypso Strike is free. Kinetic Chain costs $10 KC and The Blockade costs $15 KC. Kinetic Chain now uses three players, a 28-tile boneyard, legal end matching, All Fives scoring, and the 6-Love streak. Audio and music are synthesized locally and can be muted.</section>}
    {!isActive ? <section className="caribbean-protocol-grid">{protocols.map(({ id, title, subtitle, cost, yieldText, icon: Icon }) => <article className={`caribbean-protocol-card ${id}`} key={id}><Icon size={25} /><span className="caribbean-protocol-number">{id === "cricket" ? "01" : id === "domino" ? "02" : "03"}</span><h2>{title}</h2><p>{subtitle}. {yieldText}.</p><small>{cost ? `BUY-IN $${cost} KC` : "FREE PRACTICE"}</small><button type="button" onClick={() => start(id)}>{cost ? `Wager $${cost} & initiate` : "Initiate protocol"}</button></article>)}</section> : <section className="caribbean-game-panel"><div className="caribbean-panel-head"><div><span className="caribbean-kicker">ACTIVE PROTOCOL</span><h2>{currentProtocol?.title}</h2></div><button type="button" onClick={back}><ArrowLeft size={14} /> Menu</button></div>
      {game.protocol === "cricket" && <div className="caribbean-cricket"><div className="caribbean-ansi-stage"><pre><span className="wi-maroon">[AI]</span> {pitchPositions.map((position) => <span key={position} className={position === 11 || position === 12 ? "wi-zone" : position === game.cricket.position ? "wi-ball" : "wi-dash"}>{position === game.cricket.position ? "o" : position === 11 || position === 12 ? "|" : "-"} </span>)}<span className="wi-green">[OP]</span></pre><p>{game.cricket.active ? "Incoming payload — wait for the target zone." : game.cricket.outcome ? (game.cricket.outcome === "success" ? "BOUNDARY secured. Capital yield confirmed." : "Wicket compromised. Reset for another delivery.") : "ANSI cricket timing drill"}</p></div><div className="caribbean-actions"><button type="button" onClick={beginCricket} disabled={game.cricket.active || Boolean(game.cricket.outcome)}>Incoming delivery</button><button type="button" className="caribbean-alt-action" onClick={swing} disabled={!game.cricket.active}>Kinetic swing</button></div></div>}
      {game.protocol === "domino" && <div className="caribbean-domino"><div className="caribbean-cutthroat-hud"><div><span>6-LOVE STREAK</span><strong>{game.domino.sixLoveStreak} / 6</strong></div><div><span>SLUDGE PILE</span><strong>{game.domino.boneyard.length}</strong></div><div><span>OPEN ENDS</span><strong>{game.domino.boardEnds ? `[ ${game.domino.boardEnds[0]} ] ... [ ${game.domino.boardEnds[1]} ]` : "EMPTY"}</strong></div></div><div className="caribbean-score-grid">{["OPERATOR", "SABOTEUR 1", "SABOTEUR 2"].map((label, index) => <div key={label}><span>{label}</span><strong>{game.domino.hands[index as 0 | 1 | 2].length} bones · {game.domino.scores[index as 0 | 1 | 2]} pts</strong></div>)}</div><div className="caribbean-domino-card"><small>OPERATOR TACTICAL HAND · {game.domino.turn === 0 ? "YOUR TURN" : `SABOTEUR ${game.domino.turn} THINKING`}</small><div className="caribbean-bone-row">{game.domino.hands[0].map((bone, index) => { const moves = getDominoValidMoves(game.domino).filter((move) => move.index === index); return <div className="caribbean-tile-choice" key={`${bone.join("-")}-${index}`}><button type="button" className="bone" onClick={() => moves[0] && playHumanTile(index, moves[0].side)} disabled={game.domino.turn !== 0 || moves.length === 0}><b>{bone[0]}</b><b>{bone[1]}</b></button>{moves.length > 1 && <div className="caribbean-side-picks"><button type="button" onClick={() => playHumanTile(index, "left")}>L</button><button type="button" onClick={() => playHumanTile(index, "right")}>R</button></div>}</div>; })}</div></div>{game.domino.outcome ? <div className="caribbean-result">{game.domino.outcome === "success" ? `Round secured. 6-Love streak: ${game.domino.sixLoveStreak}/6.` : "Saboteur round win. The 6-Love streak has reset."}<button type="button" onClick={() => setGame(beginNextDominoRound(game))}>Begin next round</button></div> : <p className="caribbean-result">{game.domino.turn === 0 ? "Match an open end. If blocked, the Sludge Pile draws automatically." : "Saboteur AI is selecting a legal end match..."}</p>}</div>}
      {game.protocol === "ludo" && <div className="caribbean-ludo"><div className="caribbean-ludo-grid">{ludoCells.map((cell) => <div key={cell} className={`caribbean-ludo-cell ${cell === game.ludo.playerPosition ? "operator" : ""} ${game.ludo.saboteurPositions.includes(cell) ? "saboteur" : ""}`}>{cell === game.ludo.playerPosition ? "●" : game.ludo.saboteurPositions.includes(cell) ? "×" : ""}</div>)}</div><div className="caribbean-die"><span>TACTICAL DIE</span><strong>{game.ludo.die ?? "—"}</strong></div><button type="button" className="caribbean-roll" onClick={ludoRoll} disabled={!game.ludo.active}><Dice5 size={18} /> Roll tactical die</button><p className="caribbean-result">{game.ludo.active ? "You are the cyan operator. Strike red saboteurs before they breach the core." : game.ludo.outcome === "success" ? "Blockade cleared. Capital yield confirmed." : "The blockade is closed. Reset for another run."}</p></div>}
      <button type="button" className="caribbean-reset" onClick={reset}>Reset Caribbean Hub</button></section>}
    <div className="caribbean-terminal" aria-live="polite">{game.log}</div><footer>pacingrounds // brought to you by the creative minds at PacinGuy Productions</footer>
  </main>;
}
