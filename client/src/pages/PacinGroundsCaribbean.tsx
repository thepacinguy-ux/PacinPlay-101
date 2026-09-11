import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CircleHelp, Coins, Dice5, Drum, Gem, Music, Volume2, VolumeX } from "lucide-react";
import { Link } from "wouter";
import { PACINYARD_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import { advanceCricket, beginNextDominoRound, createCaribbeanState, getDominoValidMoves, passDominoTurn, playDominoAI, playDominoTile, resolveCricket, returnToCaribbeanMenu, rollLudo, selectDominoTile, startCaribbeanProtocol, startCricketDelivery, type CaribbeanProtocol, type CaribbeanState, type DominoAIMode, type DominoSide } from "@shared/pacinGroundsCaribbean";

const pitchPositions = Array.from({ length: 12 }, (_, index) => index + 1);
const PIP_MAP: Record<number, Array<[number, number]>> = { 0: [], 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] };
function PipFace({ value, style = "pips", tone = "ivory", spinner = true }: { value: number; style?: "pips" | "numbers"; tone?: "ivory" | "obsidian"; spinner?: boolean }) { return <div className={`domino-pip-face domino-face-${tone}`} aria-label={`${value} ${style === "numbers" ? "number" : "pips"}`}>{style === "numbers" ? <span className="domino-number-value">{value}</span> : Array.from({ length: 9 }, (_, index) => { const row = Math.floor(index / 3); const column = index % 3; const on = PIP_MAP[value].some(([pipRow, pipColumn]) => pipRow === row && pipColumn === column); return <span key={index} className={on ? "domino-pip on" : "domino-pip"} />; })}{spinner && <span className="domino-spinner" aria-hidden="true" />}</div>; }
const protocols: { id: Exclude<CaribbeanProtocol, "menu">; title: string; subtitle: string; cost: number; yieldText: string; icon: typeof Drum }[] = [
  { id: "cricket", title: "Calypso Strike", subtitle: "ANSI cricket timing", cost: 0, yieldText: "+$6 precision yield", icon: Drum },
  { id: "domino", title: "PacinYard Dominoes", subtitle: "Caribbean dominoes cricket", cost: 10, yieldText: "28-tile tactical matrix", icon: Gem },
  { id: "ludo", title: "The Blockade", subtitle: "Ludo evasion protocol", cost: 15, yieldText: "+$8 per strike", icon: Dice5 },
];

function useCheesyTone(enabled: boolean) {
  return (kind: "tap" | "success" | "failure" | "music") => {
    if (!enabled || typeof window === "undefined") return;
    try {
      const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const context = new AudioCtor();
      const notes = kind === "music" ? [262, 330, 392] : [{ tap: 240, success: 620, failure: 120 }[kind]];
      notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator(); const gain = context.createGain(); const start = context.currentTime + index * (kind === "music" ? .16 : 0);
        oscillator.type = kind === "failure" ? "square" : kind === "music" ? "sine" : "triangle"; oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(kind === "music" ? .035 : .08, start + .01); gain.gain.exponentialRampToValueAtTime(.0001, start + (kind === "music" ? .14 : .12));
        oscillator.connect(gain).connect(context.destination); oscillator.start(start); oscillator.stop(start + .22);
      });
      window.setTimeout(() => context.close().catch(() => undefined), 800);
    } catch { /* optional browser audio */ }
  };
}

export default function PacinGroundsCaribbean() {
  const [game, setGame] = useState<CaribbeanState>(() => {
    try { const saved = JSON.parse(localStorage.getItem("pacinrounds-domino-save") ?? "null"); if (saved?.domino?.hands?.length === 4) return saved as CaribbeanState; } catch { /* clean start */ }
    return createCaribbeanState();
  });
  const [theme, setTheme] = useState<"classic" | "ice" | "gold" | "rose">(() => (localStorage.getItem("pacinyard-domino-theme") as "classic" | "ice" | "gold" | "rose") || (localStorage.getItem("pacinrounds-domino-theme") as "classic" | "ice" | "gold" | "rose") || "classic");
  const [dominoStyle, setDominoStyle] = useState<"pips" | "numbers">(() => (localStorage.getItem("pacinyard-domino-style") as "pips" | "numbers") || "pips");
  const [hasSpinner, setHasSpinner] = useState(() => localStorage.getItem("pacinyard-domino-spinner") !== "off");
  const [dominoColor, setDominoColor] = useState<"ivory" | "obsidian">(() => (localStorage.getItem("pacinyard-domino-color") as "ivory" | "obsidian") || "ivory");
  const [aiDifficulty, setAiDifficulty] = useState<DominoAIMode>(() => (localStorage.getItem("pacinyard-domino-ai") as DominoAIMode) || "greedy");
  const [muted, setMuted] = useState(false); const [musicOn, setMusicOn] = useState(true); const [showRules, setShowRules] = useState(false);
  const celebratedOutcomeRef = useState<{ marker: string | null }>({ marker: null })[0];
  const tone = useCheesyTone(!muted); const music = useCheesyTone(!muted && musicOn); const isActive = game.protocol !== "menu";
  const currentProtocol = protocols.find((item) => item.id === game.protocol); const ludoCells = useMemo(() => Array.from({ length: 25 }, (_, index) => index), []);
  const dominoFaceProps = { style: dominoStyle, tone: dominoColor, spinner: hasSpinner };

  useEffect(() => {
    const outcome = game.cricket.outcome ?? game.domino.outcome ?? game.ludo.outcome;
    if (!outcome) return;
    const marker = `${game.protocol}:${outcome}`;
    if (celebratedOutcomeRef.marker === marker) return;
    celebratedOutcomeRef.marker = marker;
    if (outcome === "success") sounds.playWin();
    else sounds.playLoss();
  }, [game.cricket.outcome, game.domino.outcome, game.ludo.outcome, game.protocol, celebratedOutcomeRef]);

  useEffect(() => {
    if (game.protocol !== "domino" || !game.domino.active || game.domino.turn === 0) return;
    const timer = window.setTimeout(() => setGame((current) => playDominoAI(current, aiDifficulty)), 1200);
    return () => window.clearTimeout(timer);
  }, [game.protocol, game.domino.active, game.domino.turn, aiDifficulty]);

  useEffect(() => {
    if (game.protocol !== "domino" || !game.domino.active || game.domino.turn !== 0 || !musicOn) return;
    music("music");
  }, [game.protocol, game.domino.active, game.domino.turn, musicOn]);

  useEffect(() => {
    try { localStorage.setItem("pacinrounds-domino-save", JSON.stringify(game)); localStorage.setItem("pacinyard-domino-theme", theme); localStorage.setItem("pacinyard-domino-style", dominoStyle); localStorage.setItem("pacinyard-domino-spinner", hasSpinner ? "on" : "off"); localStorage.setItem("pacinyard-domino-color", dominoColor); localStorage.setItem("pacinyard-domino-ai", aiDifficulty); } catch { /* offline storage is optional */ }
  }, [game, theme, dominoStyle, hasSpinner, dominoColor, aiDifficulty]);

  useEffect(() => {
    if (game.protocol !== "cricket" || !game.cricket.active) return;
    const timer = window.setInterval(() => setGame((current) => advanceCricket(current)), 110);
    return () => window.clearInterval(timer);
  }, [game.protocol, game.cricket.active]);

  const start = (protocol: Exclude<CaribbeanProtocol, "menu">) => { setGame(startCaribbeanProtocol(game, protocol)); tone("tap"); if (protocol === "domino") music("music"); };
  const back = () => { setGame(returnToCaribbeanMenu(game)); tone("tap"); };
  const beginCricket = () => { setGame(startCricketDelivery(game)); tone("tap"); };
  const swing = () => { const hit = game.cricket.position === 11 || game.cricket.position === 12; setGame(resolveCricket(game, hit)); tone(hit ? "success" : "failure"); };
  const playHumanTile = (index: number, side: DominoSide) => { setGame(playDominoTile(game, 0, index, side)); tone("tap"); };
  const ludoRoll = () => { setGame(rollLudo(game, Math.floor(Math.random() * 6) + 1)); tone("tap"); };
  const reset = () => { setGame(createCaribbeanState()); tone("tap"); };
  const newDominoGame = () => { setGame(startCaribbeanProtocol(createCaribbeanState(), "domino")); tone("tap"); music("music"); };
  const passOperator = () => { setGame(passDominoTurn(game)); tone("tap"); };

  const themeColors = { classic: "#fff8e7", ice: "#e0f2fe", gold: "#fef08a", rose: "#fecaca" };
  return <main className={`caribbean-shell caribbean-theme-${theme}`}>
    <header className="caribbean-hud"><Link href="/" className="caribbean-back"><ArrowLeft size={16} /> Hub</Link><div className="caribbean-brand"><img src={PACINYARD_LOGO} alt="PacinYard Caribbean Dominoes Cricket" /><div><strong>PACIN<span>YARD</span></strong><small>CARIBBEAN DOMINOES CRICKET</small></div></div><div className="caribbean-hud-actions"><button type="button" onClick={() => setShowRules((value) => !value)} aria-label="Toggle PacinYard rules"><CircleHelp size={16} /></button><button type="button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Enable PacinYard audio" : "Mute PacinYard audio"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><button type="button" onClick={() => setMusicOn((value) => !value)} aria-label={musicOn ? "Turn off PacinYard music" : "Turn on PacinYard music"}><Music size={16} /></button><div className="caribbean-capital"><Coins size={15} /> $<strong>{game.capital}</strong> KC</div></div></header>
    <section className="caribbean-hero"><div><span className="caribbean-kicker">PACIN YARD / CARIBBEAN PROTOCOL</span><h1>Pacin<strong>Yard.</strong></h1><p>Three lightweight protocols. One shared Kinetic Capital economy. Play for timing, pattern recognition, and controlled momentum.</p></div><img src={PACINYARD_LOGO} alt="PacinYard Caribbean Dominoes Cricket artwork" /></section>
    {showRules && <section className="caribbean-rules"><strong>Operator brief:</strong> Calypso Strike is free. PacinYard Dominoes costs $10 KC and uses four players, a 28-tile deal, highest-double opening, legal end placement, and pass logic. The Blockade costs $15 KC. Audio and music are synthesized locally and can be muted.</section>}
    <div className="caribbean-domino-tools" aria-label="PacinYard appearance and match controls"><span>COLOUR</span>{(Object.keys(themeColors) as Array<keyof typeof themeColors>).map((name) => <button type="button" key={name} className={`caribbean-color-dot ${theme === name ? "active" : ""}`} style={{ background: themeColors[name] }} onClick={() => setTheme(name)} aria-label={`Use ${name} domino tile colour`} />)}<label className="pacinyard-control"><span>FACE</span><select value={dominoStyle} onChange={(event) => setDominoStyle(event.target.value as "pips" | "numbers")}><option value="pips">Pips</option><option value="numbers">Numbers</option></select></label><label className="pacinyard-control"><span>TONE</span><select value={dominoColor} onChange={(event) => setDominoColor(event.target.value as "ivory" | "obsidian")}><option value="ivory">Ivory</option><option value="obsidian">Obsidian</option></select></label><label className="pacinyard-check"><input type="checkbox" checked={hasSpinner} onChange={(event) => setHasSpinner(event.target.checked)} /> Spinner</label><label className="pacinyard-control"><span>AI</span><select value={aiDifficulty} onChange={(event) => setAiDifficulty(event.target.value as DominoAIMode)}><option value="greedy">Greedy</option><option value="tactical">Tactical</option></select></label><button type="button" onClick={newDominoGame}>New 4-player game</button><button type="button" className="pacinyard-audio-test pacinyard-audio-win" onClick={() => { if (!muted) sounds.playWin(); }} aria-label="Test PacinYard operator win music">Test Win Music</button><button type="button" className="pacinyard-audio-test pacinyard-audio-loss" onClick={() => { if (!muted) sounds.playLoss(); }} aria-label="Test PacinYard operator loss music">Test Loss Music</button></div>
    {!isActive ? <section className="caribbean-protocol-grid">{protocols.map(({ id, title, subtitle, cost, yieldText, icon: Icon }) => <article className={`caribbean-protocol-card ${id}`} key={id}><Icon size={25} /><span className="caribbean-protocol-number">{id === "cricket" ? "01" : id === "domino" ? "02" : "03"}</span><h2>{title}</h2><p>{subtitle}. {yieldText}.</p><small>{cost ? `BUY-IN $${cost} KC` : "FREE PRACTICE"}</small><button type="button" onClick={() => start(id)}>{cost ? `Wager $${cost} & initiate` : "Initiate protocol"}</button></article>)}</section> : <section className="caribbean-game-panel"><div className="caribbean-panel-head"><div><span className="caribbean-kicker">ACTIVE PROTOCOL</span><h2>{currentProtocol?.title}</h2></div><button type="button" onClick={back}><ArrowLeft size={14} /> Menu</button></div>
      {game.protocol === "cricket" && <div className="caribbean-cricket"><div className="caribbean-ansi-stage"><pre><span className="wi-maroon">[AI]</span> {pitchPositions.map((position) => <span key={position} className={position === 11 || position === 12 ? "wi-zone" : position === game.cricket.position ? "wi-ball" : "wi-dash"}>{position === game.cricket.position ? "o" : position === 11 || position === 12 ? "|" : "-"} </span>)}<span className="wi-green">[OP]</span></pre><p>{game.cricket.active ? "Incoming payload — wait for the target zone." : game.cricket.outcome ? (game.cricket.outcome === "success" ? "BOUNDARY secured. Capital yield confirmed." : "Wicket compromised. Reset for another delivery.") : "ANSI cricket timing drill"}</p></div><div className="caribbean-actions"><button type="button" onClick={beginCricket} disabled={game.cricket.active || Boolean(game.cricket.outcome)}>Incoming delivery</button><button type="button" className="caribbean-alt-action" onClick={swing} disabled={!game.cricket.active}>Kinetic swing</button></div></div>}
      {game.protocol === "domino" && <div className="caribbean-domino"><div className="caribbean-four-player-hud"><div><span>ACTIVE TURN</span><strong>PLAYER {game.domino.turn + 1}</strong></div><div><span>OPEN ENDS</span><strong>{game.domino.boardEnds ? `[ ${game.domino.boardEnds[0]} ] ... [ ${game.domino.boardEnds[1]} ]` : "—"}</strong></div><div><span>CHAIN</span><strong>{game.domino.chain.length} bones</strong></div><div><span>PASSES</span><strong>{game.domino.passes} / 4</strong></div><button type="button" className="caribbean-pass" onClick={passOperator} disabled={game.domino.turn !== 0 || getDominoValidMoves(game.domino).length > 0}>Pass</button></div><div className="caribbean-chain-board" aria-label="Domino chain">{game.domino.chain.map((bone, index) => <div className={`placed-domino ${bone.a === bone.b ? "double" : ""}`} key={`${bone.a}-${bone.b}-${index}`}><PipFace {...dominoFaceProps} value={bone.a} /><PipFace {...dominoFaceProps} value={bone.b} /></div>)}</div><div className="caribbean-four-hands">{game.domino.hands.map((hand, player) => <div className={`caribbean-player-hand ${game.domino.turn === player ? "active" : ""}`} key={player}><div><span>PLAYER {player + 1} {game.domino.turn === player ? "●" : ""}</span><strong>{hand.length} tiles {game.domino.winner === player ? "— WINNER" : ""}</strong></div>{player === 0 && <div className="caribbean-bone-row">{hand.map((bone, index) => { const moves = getDominoValidMoves(game.domino).filter((move) => move.index === index); const selected = game.domino.selectedTile?.index === index; return <div className="caribbean-tile-choice" key={`${bone.join("-")}-${index}`}><button type="button" className={`bone ${selected ? "selected" : ""}`} onClick={() => setGame(selectDominoTile(game, index))} disabled={game.domino.turn !== 0 || moves.length === 0}><PipFace {...dominoFaceProps} value={bone[0]} /><PipFace {...dominoFaceProps} value={bone[1]} /></button>{selected && moves.map((move) => <button type="button" className="caribbean-side-pick" key={move.side} onClick={() => playHumanTile(index, move.side)}>Play {move.side}</button>)}</div>; })}</div>}</div>)}</div>{game.domino.outcome ? <div className="caribbean-result">{game.domino.winner === 0 ? "Player 1 cleared the hand. Round secured." : `Player ${(game.domino.winner ?? 0) + 1} wins the round.`}<button type="button" onClick={() => setGame(beginNextDominoRound(game))}>Begin next round</button></div> : <p className="caribbean-result">{game.domino.turn === 0 ? "Select a tile, then choose the LEFT or RIGHT end. If blocked, use Pass." : `Player ${game.domino.turn + 1} is selecting a legal end match...`}</p>}</div>}
      {game.protocol === "ludo" && <div className="caribbean-ludo"><div className="caribbean-ludo-grid">{ludoCells.map((cell) => <div key={cell} className={`caribbean-ludo-cell ${cell === game.ludo.playerPosition ? "operator" : ""} ${game.ludo.saboteurPositions.includes(cell) ? "saboteur" : ""}`}>{cell === game.ludo.playerPosition ? "●" : game.ludo.saboteurPositions.includes(cell) ? "×" : ""}</div>)}</div><div className="caribbean-die"><span>TACTICAL DIE</span><strong>{game.ludo.die ?? "—"}</strong></div><button type="button" className="caribbean-roll" onClick={ludoRoll} disabled={!game.ludo.active}><Dice5 size={18} /> Roll tactical die</button><p className="caribbean-result">{game.ludo.active ? "You are the cyan operator. Strike red saboteurs before they breach the core." : game.ludo.outcome === "success" ? "Blockade cleared. Capital yield confirmed." : "The blockade is closed. Reset for another run."}</p></div>}
      <button type="button" className="caribbean-reset" onClick={reset}>Reset PacinYard</button></section>}
    <div className="caribbean-terminal" aria-live="polite">{game.log}</div><footer>pacinyard // brought to you by the creative minds at PacinGuy Productions</footer>
  </main>;
}
