import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronDown, Settings2, Users } from "lucide-react";
import { useLocation } from "wouter";
import { PACINKING_LOGO } from "@/const";
import { actKing, advanceKingStreet, claimKingSeat, dealKing, evaluateKingHand, removeKingSeat, startPacinKing, type KingAction, type KingEnvironment, type KingState, type KingSuit } from "@shared/pacinKing";
import { KING_BETTING, KING_RULES, KING_TABLE_MODES, PACINKING_ENVIRONMENTS } from "@shared/pacinKingConfig";

const opponentNames = ["MyMy","Rygan","Pip","Momo","Kiki","Zed","Lulu","Max"];
const safeName = (seat: KingState["seats"][number]) => seat.name || `Seat ${seat.id + 1}`;

export default function PacinKing() {
  const [, navigate] = useLocation();
  const [state, setState] = useState(() => startPacinKing());
  const [warningOpen, setWarningOpen] = useState(() => localStorage.getItem("pacinKing_understood") !== "1");
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [environment, setEnvironment] = useState<KingEnvironment>("casino");
  const [seatMenu, setSeatMenu] = useState<number | null>(null);
  const skin = PACINKING_ENVIRONMENTS[environment];
  const you = state.seats.find((seat) => seat.operator);
  const canAct = state.activeSeat >= 0 && state.seats[state.activeSeat]?.operator && state.street !== "showdown";
  const helper = you && state.board.length >= 3 ? evaluateKingHand([...you.hole, ...state.board]) : null;

  useEffect(() => { document.title = "PacinKing · Play Chips Only"; }, []);
  const configure = (patch: Partial<KingState>) => setState(startPacinKing({ environment, rules: patch.rules || state.rules, betting: patch.betting || state.betting, tableMode: patch.tableMode || state.tableMode, seatCount: patch.seatCount || state.seatCount }));
  const understand = () => { localStorage.setItem("pacinKing_understood", "1"); setWarningOpen(false); };
  const chooseOpponent = (id: number, name: string) => { setState((current) => claimKingSeat(current, id, false, name)); setSeatMenu(null); };
  const action = (move: KingAction) => { if (state.activeSeat >= 0) setState((current) => actKing(current, current.activeSeat, move)); };
  const dealOrAdvance = () => setState((current) => current.street === "preflop" && current.board.length === 0 ? dealKing(current) : advanceKingStreet(current));
  const activeLabel = state.street === "showdown" ? "SHOWDOWN" : state.street.toUpperCase();
  const visibleBoard = useMemo(() => state.board, [state.board]);

  return <main className={`pacinking-page pacinking-${environment}`} style={{ "--king-felt": skin.felt, "--king-rail": skin.rail } as React.CSSProperties}>
    <div className="pacinking-shell">
      <header className="pacinking-header"><button className="pacinking-icon" onClick={() => navigate("/")} aria-label="Back to PacinGame hub"><ArrowLeft size={17} /></button><img src={PACINKING_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><h1>PacinKing</h1><p>TEXAS HOLD'EM · PLAY CHIPS ONLY</p></div><div className="pacinking-points">⭐ POINTS <b>{you?.chips.toLocaleString() || "1,000"}</b></div><select value={environment} onChange={(event) => { const next = event.target.value as KingEnvironment; setEnvironment(next); configure({ environment: next }); }} aria-label="PacinKing environment"><option value="casino">CASINO ROOM</option><option value="home">HOME GAME</option><option value="garage">FILTHY GARAGE</option></select><button className="pacinking-icon" onClick={() => setSettingsOpen((value) => !value)} aria-label="Open PacinKing settings"><Settings2 size={17} /></button></header>
      <div className="pacinking-warning">SIMULATED PLAY ONLY · PLAY CHIPS HAVE NO CASH VALUE · NO REAL MONEY · NO PRIZES · 18+ EDUCATIONAL GAME</div>
      <section className="pacinking-table"><div className="pacinking-table-label">{skin.label} · {activeLabel} · {skin.card} · {skin.chips}</div><div className="pacinking-opponents">{state.seats.filter((seat) => !seat.operator).map((seat) => <Seat key={seat.id} seat={seat} hidden={state.street !== "showdown"} onOpen={() => setSeatMenu(seat.id)} onRemove={() => setState((current) => removeKingSeat(current, seat.id))} menuOpen={seatMenu === seat.id} onChoose={(name) => chooseOpponent(seat.id, name)} />)}</div><div className="pacinking-center"><div className="pacinking-board-label">COMMUNITY CARDS · POT {state.pot} ⭐ · DEALER D {state.dealerButton + 1}</div><div className="pacinking-board">{[0,1,2,3,4].map((index) => <Card key={state.board[index]?.id || index} card={state.board[index]} />)}</div><p>{skin.note}</p>{state.winner && <strong className="pacinking-winner">🏆 {state.winner} WINS THE MAIN POT · {state.seats.find((seat) => seat.name === state.winner)?.handLabel}</strong>}</div><div className="pacinking-you"><Seat seat={you || state.seats[0]} hidden={false} onOpen={() => {}} onRemove={() => {}} menuOpen={false} onChoose={() => {}} you /></div><div className="pacinking-chip-pile">🟡 🔵 🔴 <button onClick={() => setState((current) => ({ ...current, log: [...current.log, "Chip pile trick: bounce and clack."] }))}>TAP CHIP PILE</button></div></section>
      <section className="pacinking-actions"><span>{canAct ? `YOUR TURN · ${activeLabel}` : state.street === "preflop" ? "SEAT PLAYERS THEN DEAL" : "WAITING FOR NEXT STREET"}</span><button disabled={!canAct} onClick={() => action("fold")}>FOLD</button><button disabled={!canAct} onClick={() => action("check")}>CHECK / CALL 40 ⭐</button><button disabled={!canAct} onClick={() => action("bet")}>BET / RAISE</button><button disabled={!canAct} onClick={() => action("allIn")}>ALL-IN</button><button onClick={dealOrAdvance}>{state.street === "preflop" && state.board.length === 0 ? "DEAL HAND" : state.street === "river" ? "SHOWDOWN" : `DEAL ${state.street === "preflop" ? "FLOP" : state.street === "flop" ? "TURN" : "RIVER"}`}</button></section>
      <section className="pacinking-drawer"><button onClick={() => setRulesOpen((value) => !value)}><span>♠ RULES · {KING_RULES[state.rules].label} · {KING_BETTING[state.betting].label}</span><ChevronDown className={rulesOpen ? "rotate" : ""} size={17} /></button>{rulesOpen && <div><b>{KING_RULES[state.rules].label}</b><p>{KING_RULES[state.rules].diff} Best learning result: <strong>{helper?.label || "deal a flop to evaluate"}</strong>.</p><p>Player vs Player Hold'em, not Ultimate Texas Hold'em. You play against other players, not the house.</p></div>}</section>
      {settingsOpen && <section className="pacinking-settings"><div><b>RULES</b>{(Object.keys(KING_RULES) as Array<keyof typeof KING_RULES>).map((id) => <button key={id} className={state.rules === id ? "selected" : ""} onClick={() => configure({ rules: id })}>{KING_RULES[id].label}</button>)}</div><div><b>BETTING</b>{(Object.keys(KING_BETTING) as Array<keyof typeof KING_BETTING>).map((id) => <button key={id} className={state.betting === id ? "selected" : ""} onClick={() => configure({ betting: id })}>{KING_BETTING[id].label}</button>)}</div><div><b>TABLE MODE</b>{(Object.keys(KING_TABLE_MODES) as Array<keyof typeof KING_TABLE_MODES>).map((id) => <button key={id} className={state.tableMode === id ? "selected" : ""} onClick={() => configure({ tableMode: id })}>{id}</button>)}</div><p>Play Limits: choose a 15 / 30 / 60 minute session and take a break reminder. This is NOT real poker. Chips are points.</p></section>}
      <footer className="pacinking-log">{state.log.slice(-3).map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</footer>
      {warningOpen && <div className="pacinking-modal"><div><img src={PACINKING_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><h2>WELCOME TO PACINKING</h2><p>PacinKing is a play-money learning game. No real money, no real gambling, no cash-out. If gambling affects you, take a break. Play for fun and learning only.</p><button onClick={understand}>I UNDERSTAND · PLAY FOR FUN</button></div></div>}
    </div>
  </main>;
}
function Card({ card }: { card?: { rank: string; suit: KingSuit } }) { return <div className={`pacinking-card ${card?.suit === "♥" || card?.suit === "♦" ? "red" : ""}`}>{card ? <><b>{card.rank}</b><span>{card.suit}</span></> : "?"}</div>; }
function Seat({ seat, hidden, onOpen, onRemove, menuOpen, onChoose, you = false }: { seat?: KingState["seats"][number]; hidden: boolean; onOpen: () => void; onRemove: () => void; menuOpen: boolean; onChoose: (name: string) => void; you?: boolean }) { if (!seat) return null; return <article className={`pacinking-seat ${seat.claimed ? "claimed" : "empty"} ${you ? "you" : ""}`}><div className="pacinking-wireface">{seat.claimed ? "◡‿◡" : "○"}</div><b>{seat.claimed ? safeName(seat) : `SEAT ${seat.id + 1}`}</b>{seat.claimed ? <><small>{seat.chips} ⭐ · {seat.expression}</small><div className="pacinking-hole">{seat.hole.map((card) => <Card key={card.id} card={hidden ? undefined : card} />)}</div><em>{seat.handLabel}</em><button onClick={onRemove}>REMOVE</button></> : <><button onClick={onOpen}>ADD VIRTUAL OPPONENT</button>{menuOpen && <div className="pacinking-opponent-menu">{opponentNames.map((name) => <button key={name} onClick={() => onChoose(name)}>{name}</button>)}</div>}</>}</article>; }
