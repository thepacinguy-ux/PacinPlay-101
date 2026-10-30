import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CircleHelp, Coins, Dice5, Gem, Music, Volume2, VolumeX } from "lucide-react";
import { Link } from "wouter";
import { PACINYARD_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import { beginNextDominoRound, createCaribbeanState, getDominoValidMoves, passDominoTurn, playDominoAI, playDominoTile, revealLady, rollCeeLo, rollLudi, selectDominoTile, startCaribbeanProtocol, startFindLady, type CaribbeanProtocol, type CaribbeanState, type DominoAIMode, type DominoSide } from "@shared/pacinGroundsCaribbean";

const PIP_MAP: Record<number, Array<[number, number]>> = { 0: [], 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] };
const ludiCells = Array.from({ length: 24 }, (_, index) => index);

function PipFace({ value, style = "pips", tone = "ivory", spinner = true }: { value: number; style?: "pips" | "numbers"; tone?: "ivory" | "obsidian"; spinner?: boolean }) {
  return <div className={`domino-pip-face domino-face-${tone}`} aria-label={`${value} ${style === "numbers" ? "number" : "pips"}`}>{style === "numbers" ? <span className="domino-number-value">{value}</span> : Array.from({ length: 9 }, (_, index) => { const row = Math.floor(index / 3); const column = index % 3; const on = PIP_MAP[value].some(([pipRow, pipColumn]) => pipRow === row && pipColumn === column); return <span key={index} className={on ? "domino-pip on" : "domino-pip"} />; })}{spinner && <span className="domino-spinner" aria-hidden="true" />}</div>;
}

const protocols: { id: Exclude<CaribbeanProtocol, "menu">; title: string; subtitle: string; cost: number; yieldText: string; icon: typeof Gem }[] = [
  { id: "domino", title: "PacinYard Dominoes", subtitle: "Caribbean dominoes cricket", cost: 10, yieldText: "28-tile tactical matrix", icon: Gem },
  { id: "ludi", title: "Ludi Circuit", subtitle: "Four-corner token race", cost: 15, yieldText: "+$8 at three laps", icon: Dice5 },
  { id: "ceelo", title: "Street Dice (Cee-lo)", subtitle: "Point, trips, and 4-5-6", cost: 5, yieldText: "+$12 for an automatic win", icon: Dice5 },
  { id: "lady", title: "Find the Lady", subtitle: "Three-card memory test", cost: 5, yieldText: "+$10 for the queen", icon: CircleHelp },
];

function useCheesyTone(enabled: boolean) {
  return (kind: "music") => {
    if (!enabled || typeof window === "undefined") return;
    try {
      const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const context = new AudioCtor();
      [262, 330, 392].forEach((frequency, index) => {
        const oscillator = context.createOscillator(); const gain = context.createGain(); const start = context.currentTime + index * .16;
        oscillator.type = "sine"; oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(.035, start + .01); gain.gain.exponentialRampToValueAtTime(.0001, start + .14);
        oscillator.connect(gain).connect(context.destination); oscillator.start(start); oscillator.stop(start + .22);
      });
      window.setTimeout(() => context.close().catch(() => undefined), 800);
    } catch { /* optional browser audio */ }
    void kind;
  };
}

export default function PacinGroundsCaribbean() {
  const [game, setGame] = useState<CaribbeanState>(() => {
    try { const saved = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("pacinyard-hub-save") ?? "null") : null; if (saved?.domino?.hands?.length === 4 && saved?.ceelo && saved?.lady) return saved as CaribbeanState; } catch { /* clean start */ }
    return createCaribbeanState();
  });
  const [theme, setTheme] = useState<"classic" | "ice" | "gold" | "rose">(() => (typeof window !== "undefined" && ((localStorage.getItem("pacinyard-domino-theme") as "classic" | "ice" | "gold" | "rose") || (localStorage.getItem("pacinrounds-domino-theme") as "classic" | "ice" | "gold" | "rose"))) || "classic");
  const [dominoStyle, setDominoStyle] = useState<"pips" | "numbers">(() => (typeof window !== "undefined" && (localStorage.getItem("pacinyard-domino-style") as "pips" | "numbers")) || "pips");
  const [hasSpinner, setHasSpinner] = useState(() => typeof window === "undefined" || localStorage.getItem("pacinyard-domino-spinner") !== "off");
  const [dominoColor, setDominoColor] = useState<"ivory" | "obsidian">(() => (typeof window !== "undefined" && (localStorage.getItem("pacinyard-domino-color") as "ivory" | "obsidian")) || "ivory");
  const [aiDifficulty, setAiDifficulty] = useState<DominoAIMode>(() => (typeof window !== "undefined" && (localStorage.getItem("pacinyard-domino-ai") as DominoAIMode)) || "greedy");
  const [muted, setMuted] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const celebratedOutcomeRef = useRef<string | null>(null);
  const tone = useCheesyTone(!muted && musicOn);
  const isActive = game.protocol !== "menu";
  const currentProtocol = protocols.find((item) => item.id === game.protocol);
  const dominoFaceProps = { style: dominoStyle, tone: dominoColor, spinner: hasSpinner };
  const activeOutcome = game.protocol === "domino" ? game.domino.outcome : game.protocol === "ludi" ? game.ludi.outcome : game.protocol === "ceelo" ? game.ceelo.outcome : game.protocol === "lady" ? game.lady.outcome : null;

  const playCue = (cue: "tap" | "move" | "win" | "loss") => { if (muted) return; if (cue === "tap") sounds.playPieceSelect(); else if (cue === "move") sounds.playMove(); else if (cue === "win") sounds.playWin(); else sounds.playLoss(); };

  useEffect(() => {
    if (!activeOutcome) return;
    const marker = `${game.protocol}:${activeOutcome}`;
    if (celebratedOutcomeRef.current === marker) return;
    celebratedOutcomeRef.current = marker;
    if (!muted) activeOutcome === "success" ? sounds.playWin() : sounds.playLoss();
  }, [activeOutcome, game.protocol, muted]);

  useEffect(() => {
    if (game.protocol !== "domino" || !game.domino.active || game.domino.turn === 0) return;
    const timer = window.setTimeout(() => setGame((current) => playDominoAI(current, aiDifficulty)), 1200);
    return () => window.clearTimeout(timer);
  }, [game.protocol, game.domino.active, game.domino.turn, aiDifficulty]);

  useEffect(() => {
    if (game.protocol !== "domino" || !game.domino.active || game.domino.turn !== 0 || !musicOn) return;
    tone("music");
  }, [game.protocol, game.domino.active, game.domino.turn, musicOn, tone]);

  useEffect(() => {
    try { localStorage.setItem("pacinyard-hub-save", JSON.stringify(game)); localStorage.setItem("pacinyard-domino-theme", theme); localStorage.setItem("pacinyard-domino-style", dominoStyle); localStorage.setItem("pacinyard-domino-spinner", hasSpinner ? "on" : "off"); localStorage.setItem("pacinyard-domino-color", dominoColor); localStorage.setItem("pacinyard-domino-ai", aiDifficulty); } catch { /* offline storage is optional */ }
  }, [game, theme, dominoStyle, hasSpinner, dominoColor, aiDifficulty]);

  const start = (protocol: Exclude<CaribbeanProtocol, "menu">) => {
    let next = startCaribbeanProtocol(game, protocol);
    if (protocol === "lady") next = startFindLady(next);
    celebratedOutcomeRef.current = null;
    setGame(next);
    playCue("tap");
    if (protocol === "domino") tone("music");
  };
  const back = () => { celebratedOutcomeRef.current = null; setGame((current) => ({ ...current, protocol: "menu", domino: { ...current.domino, active: false }, ludi: { ...current.ludi, active: false }, lady: { ...current.lady, active: false }, log: "> RETURNED TO PACINYARD ROOT MENU." })); playCue("tap"); };
  const playHumanTile = (index: number, side: DominoSide) => { setGame((current) => playDominoTile(current, 0, index, side)); playCue("move"); };
  const ludiRoll = () => { setGame((current) => rollLudi(current, Math.floor(Math.random() * 6) + 1)); playCue("move"); };
  const ceeloRoll = () => { setGame((current) => rollCeeLo(current)); playCue("move"); };
  const ladyPick = (index: number) => { setGame((current) => revealLady(current, index)); playCue("tap"); };
  const reset = () => { celebratedOutcomeRef.current = null; setGame(createCaribbeanState()); playCue("tap"); };
  const newDominoGame = () => { celebratedOutcomeRef.current = null; const next = startCaribbeanProtocol(createCaribbeanState(), "domino"); setGame(next); playCue("tap"); tone("music"); };
  const passOperator = () => { setGame((current) => passDominoTurn(current)); playCue("tap"); };
  const themeColors = { classic: "#fff8e7", ice: "#e0f2fe", gold: "#fef08a", rose: "#fecaca" };

  return <main className={`caribbean-shell caribbean-theme-${theme}`}>
    <header className="caribbean-hud"><Link href="/" className="caribbean-back"><ArrowLeft size={16} /> Hub</Link><div className="caribbean-brand"><img src={PACINYARD_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><strong>PACIN<span>YARD</span></strong><small>CARIBBEAN GAME HUB</small></div></div><div className="caribbean-hud-actions"><button type="button" onClick={() => setShowRules((value) => !value)} aria-label="Toggle PacinYard rules"><CircleHelp size={16} /></button><button type="button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Enable PacinYard audio" : "Mute PacinYard audio"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><button type="button" onClick={() => setMusicOn((value) => !value)} aria-label={musicOn ? "Turn off PacinYard music" : "Turn on PacinYard music"}><Music size={16} /></button><div className="caribbean-capital"><Coins size={15} /> $<strong>{game.capital}</strong> KC</div></div></header>
    <section className="caribbean-hero"><div><span className="caribbean-kicker">PACIN YARD / CARIBBEAN GAME HUB</span><h1>Pacin<strong>Yard.</strong></h1><p>Four lightweight games. One shared Kinetic Capital economy. Play Dominoes, Ludi, Cee-lo, or Find the Lady for timing, pattern recognition, and controlled momentum.</p></div><img src={PACINYARD_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></section>
    {showRules && <section className="caribbean-rules"><strong>Operator brief:</strong> Choose one of four working games. PacinYard Dominoes uses four players, a 28-tile deal, highest-double opening, legal end placement, and pass logic. Ludi is a three-lap token circuit. Cee-lo evaluates 4-5-6, 1-2-3, points, and trips. Find the Lady shuffles one queen with two jacks. Audio and music are synthesized locally and can be muted.</section>}
    <div className="caribbean-domino-tools" aria-label="PacinYard appearance and match controls"><span>DOMINO COLOUR</span>{(Object.keys(themeColors) as Array<keyof typeof themeColors>).map((name) => <button type="button" key={name} className={`caribbean-color-dot ${theme === name ? "active" : ""}`} style={{ background: themeColors[name] }} onClick={() => setTheme(name)} aria-label={`Use ${name} domino tile colour`} />)}<label className="pacinyard-control"><span>FACE</span><select value={dominoStyle} onChange={(event) => setDominoStyle(event.target.value as "pips" | "numbers")}><option value="pips">Pips</option><option value="numbers">Numbers</option></select></label><label className="pacinyard-control"><span>TONE</span><select value={dominoColor} onChange={(event) => setDominoColor(event.target.value as "ivory" | "obsidian")}><option value="ivory">Ivory</option><option value="obsidian">Obsidian</option></select></label><label className="pacinyard-check"><input type="checkbox" checked={hasSpinner} onChange={(event) => setHasSpinner(event.target.checked)} /> Spinner</label><label className="pacinyard-control"><span>Virtual Opponent</span><select value={aiDifficulty} onChange={(event) => setAiDifficulty(event.target.value as DominoAIMode)}><option value="greedy">Greedy</option><option value="tactical">Tactical</option></select></label><button type="button" onClick={newDominoGame}>New Domino game</button><button type="button" className="pacinyard-audio-test pacinyard-audio-win" onClick={() => playCue("win")} aria-label="Test PacinYard operator win music">Test Win Music</button><button type="button" className="pacinyard-audio-test pacinyard-audio-loss" onClick={() => playCue("loss")} aria-label="Test PacinYard operator loss music">Test Loss Music</button></div>
    {!isActive ? <section className="caribbean-protocol-grid">{protocols.map(({ id, title, subtitle, cost, yieldText, icon: Icon }, index) => <article className={`caribbean-protocol-card ${id}`} key={id}><Icon size={25} /><span className="caribbean-protocol-number">{String(index + 1).padStart(2, "0")}</span><h2>{title}</h2><p>{subtitle}. {yieldText}.</p><small>BUY-IN ${cost} KC</small><button type="button" onClick={() => start(id)}>Wager ${cost} &amp; initiate</button></article>)}</section> : <section className="caribbean-game-panel"><div className="caribbean-panel-head"><div><span className="caribbean-kicker">ACTIVE GAME</span><h2>{currentProtocol?.title}</h2></div><button type="button" onClick={back}><ArrowLeft size={14} /> Menu</button></div>
      {game.protocol === "domino" && <div className="caribbean-domino"><div className="caribbean-four-player-hud"><div><span>ACTIVE TURN</span><strong>PLAYER {game.domino.turn + 1}</strong></div><div><span>OPEN ENDS</span><strong>{game.domino.boardEnds ? `[ ${game.domino.boardEnds[0]} ] ... [ ${game.domino.boardEnds[1]} ]` : "—"}</strong></div><div><span>CHAIN</span><strong>{game.domino.chain.length} bones</strong></div><div><span>PASSES</span><strong>{game.domino.passes} / 4</strong></div><button type="button" className="caribbean-pass" onClick={passOperator} disabled={game.domino.turn !== 0 || getDominoValidMoves(game.domino).length > 0}>Pass</button></div><div className="caribbean-chain-board" aria-label="Domino chain">{game.domino.chain.map((bone, index) => <div className={`placed-domino ${bone.a === bone.b ? "double" : ""}`} key={`${bone.a}-${bone.b}-${index}`}><PipFace {...dominoFaceProps} value={bone.a} /><PipFace {...dominoFaceProps} value={bone.b} /></div>)}</div><div className="caribbean-four-hands">{game.domino.hands.map((hand, player) => <div className={`caribbean-player-hand ${game.domino.turn === player ? "active" : ""}`} key={player}><div><span>PLAYER {player + 1} {game.domino.turn === player ? "●" : ""}</span><strong>{hand.length} tiles {game.domino.winner === player ? "— WINNER" : ""}</strong></div>{player === 0 && <div className="caribbean-bone-row">{hand.map((bone, index) => { const moves = getDominoValidMoves(game.domino).filter((move) => move.index === index); const selected = game.domino.selectedTile?.index === index; return <div className="caribbean-tile-choice" key={`${bone.join("-")}-${index}`}><button type="button" className={`bone ${selected ? "selected" : ""}`} onClick={() => setGame((current) => selectDominoTile(current, index))} disabled={game.domino.turn !== 0 || moves.length === 0}><PipFace {...dominoFaceProps} value={bone[0]} /><PipFace {...dominoFaceProps} value={bone[1]} /></button>{selected && moves.map((move) => <button type="button" className="caribbean-side-pick" key={move.side} onClick={() => playHumanTile(index, move.side)}>Play {move.side}</button>)}</div>; })}</div>}</div>)}</div>{game.domino.outcome ? <div className="caribbean-result">{game.domino.winner === 0 ? "Player 1 cleared the hand. Round secured." : `Player ${(game.domino.winner ?? 0) + 1} wins the round.`}<button type="button" onClick={() => setGame((current) => beginNextDominoRound(current))}>Begin next round</button></div> : <p className="caribbean-result">{game.domino.turn === 0 ? "Select a tile, then choose the LEFT or RIGHT end. If blocked, use Pass." : `Player ${game.domino.turn + 1} is selecting a legal end match...`}</p>}</div>}
      {game.protocol === "ludi" && <div className="caribbean-ludi"><div className="caribbean-ludi-grid">{ludiCells.map((cell) => <div key={cell} className={`caribbean-ludi-cell ${cell === game.ludi.playerPosition ? "operator" : ""}`}>{cell === game.ludi.playerPosition ? "●" : cell === 0 ? "START" : cell === 23 ? "HOME" : ""}</div>)}</div><div className="caribbean-die"><span>LUDI CIRCUIT</span><strong>{game.ludi.die ?? "—"}</strong><small>{game.ludi.laps} / 3 laps complete</small></div><button type="button" className="caribbean-roll" onClick={ludiRoll} disabled={!game.ludi.active}><Dice5 size={18} /> Roll Ludi die</button><p className="caribbean-result">{game.ludi.active ? "Advance the cyan token around the 24-node circuit. Complete three laps." : "Ludi circuit secured. Return to the menu for another wager."}</p></div>}
      {game.protocol === "ceelo" && <div className="caribbean-ceelo"><p className={`ceelo-message ${game.ceelo.outcome ?? ""}`}>{game.ceelo.message}</p><div className="caribbean-dice-container" aria-label="Cee-lo dice">{game.ceelo.dice.map((die, index) => <div className="caribbean-die-face" key={index}>{die || "—"}</div>)}</div><button type="button" className="caribbean-roll" onClick={ceeloRoll} disabled={Boolean(game.ceelo.outcome)}><Dice5 size={18} /> Roll Cee-lo</button><p className="caribbean-result">4-5-6 wins immediately. 1-2-3 loses. Matching dice set the point; trips are strong.</p></div>}
      {game.protocol === "lady" && <div className="caribbean-lady"><p className={`lady-message ${game.lady.outcome ?? ""}`}>{game.lady.active ? "Where is the Lady? Pick a card." : game.lady.outcome ? (game.lady.outcome === "success" ? "You found her. Operator wins." : "Wrong card. The house wins.") : "Follow the Queen of Hearts."}</p><div className="caribbean-card-container" aria-label="Find the Lady cards">{(game.lady.cards ?? ["?", "?", "?"]).map((card, index) => <button type="button" className={`caribbean-lady-card ${game.lady.revealed ? "revealed" : ""} ${card === "Q♥" ? "lady" : "dummy"}`} key={index} onClick={() => ladyPick(index)} disabled={!game.lady.active}>{game.lady.revealed ? card : "??"}</button>)}</div>{game.lady.revealed && <button type="button" className="caribbean-roll" onClick={() => setGame((current) => startFindLady(current))}>Shuffle another hand</button>}</div>}
      <button type="button" className="caribbean-reset" onClick={reset}>Reset PacinYard</button></section>}
    <div className="caribbean-terminal" aria-live="polite">{game.log}</div><footer>pacinyard // brought to you by the creative minds at PacinGuy Productions</footer>
  </main>;
}
