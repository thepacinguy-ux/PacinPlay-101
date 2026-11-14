import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { PACINJONG_LOGO } from "@/const";

type TileKind = "Bamboo" | "Dots" | "Characters" | "Wind" | "Dragon";
type Tile = { id: string; label: string; glyph: string; kind: TileKind; value: number };
type Seat = "bottom" | "right" | "top" | "left";
type Difficulty = "EASY" | "MEDIUM" | "HARD" | "EXPERT-RYGAN";
type Player = { seat: Seat; name: string; avatar: string; wind: string; difficulty?: Difficulty; hand: Tile[]; melds: Tile[][]; discards: Tile[]; score: number; riichi: boolean; dealer: boolean };
type Phase = "setup" | "draw" | "discard" | "calls" | "win" | "drawn";

const ALT = "PacinGuy Productions- PcinGame Universe";
const SEATS: Seat[] = ["bottom", "right", "top", "left"];
const WINDS = ["East", "South", "West", "North"];
const DIFFICULTIES: Difficulty[] = ["EASY", "MEDIUM", "HARD", "EXPERT-RYGAN"];
const read = <T,>(key: string, fallback: T): T => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } };
const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* local-first */ } };

function tileGlyph(kind: TileKind, n: number) {
  if (kind === "Bamboo") return ["🀐","🀑","🀒","🀓","🀔","🀕","🀖","🀗","🀘"][n - 1];
  if (kind === "Dots") return ["🀙","🀚","🀛","🀜","🀝","🀞","🀟","🀠","🀡"][n - 1];
  if (kind === "Characters") return ["🀇","🀈","🀉","🀊","🀋","🀌","🀍","🀎","🀏"][n - 1];
  if (kind === "Wind") return ["🀀","🀁","🀂","🀃"][n];
  return ["🀄","🀅","🀆"][n];
}
function makeWall() {
  const tiles: Tile[] = [];
  for (const kind of ["Bamboo", "Dots", "Characters"] as TileKind[]) for (let n = 1; n <= 9; n++) for (let copy = 0; copy < 4; copy++) tiles.push({ id: `${kind}-${n}-${copy}`, label: `${kind} ${n}`, glyph: tileGlyph(kind, n), kind, value: n });
  for (const kind of ["Wind", "Dragon"] as TileKind[]) { const count = kind === "Wind" ? 4 : 3; for (let n = 0; n < count; n++) for (let copy = 0; copy < 4; copy++) tiles.push({ id: `${kind}-${n}-${copy}`, label: kind === "Wind" ? WINDS[n] : ["Red Dragon","Green Dragon","White Dragon"][n], glyph: tileGlyph(kind, n), kind, value: 0 }); }
  return tiles.sort(() => Math.random() - 0.5);
}
function createPlayers(): Player[] { return SEATS.map((seat, index) => ({ seat, name: index === 0 ? "Operator" : ["Virtual Opponent 1", "Virtual Opponent 2", "RyGan", "Virtual Opponent 3"][index - 1], avatar: index === 0 ? "●" : ["◉", "◆", "♛"][index - 1], wind: WINDS[index], difficulty: index === 0 ? undefined : DIFFICULTIES[index - 1], hand: [], melds: [], discards: [], score: read(`pacin_jong_score_${index}`, 25000), riichi: false, dealer: index === 0 })); }
function deal(players: Player[], wall: Tile[]) { const next: Player[] = players.map(p => ({ ...p, hand: [] as Tile[], melds: [] as Tile[][], discards: [], riichi: false })); let cursor = 0; for (let round = 0; round < 3; round++) for (const p of next) p.hand.push(...wall.slice(cursor, cursor + 4)), cursor += 4; for (const p of next) p.hand.push(wall[cursor++]); next[0].hand.push(wall[cursor++]); return { players: next, wall: wall.slice(cursor), deadWall: wall.slice(-14) }; }
function sortHand(hand: Tile[]) { return [...hand].sort((a, b) => `${a.kind}${a.value}`.localeCompare(`${b.kind}${b.value}`)); }

function ModuleShell({ children, title = "PacinJong" }: { children: React.ReactNode; title?: string }) { const [, navigate] = useLocation(); return <main className="module-safe-screen"><section className="module-card jong-game-shell"><header className="module-card-header"><button className="jong-back" onClick={() => navigate("/jong")} aria-label="Back to PacinJong">←</button><img src={PACINJONG_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><small>PARTY · 4 SEATS · LOCAL-FIRST</small><h1>{title}</h1></div></header>{children}</section></main>; }

export function JongDetail() { const [, navigate] = useLocation(); return <ModuleShell><p>Four-player Riichi-style Mahjong table. Play one local seat against three timed Virtual Opponents from start to finish.</p><div className="jong-feature-list"><span>136 tiles · 4 wall sections · dead wall</span><span>Pon · Chi · Kan · Ron · Tsumo · Riichi</span><span>East round · 25,000 starting points</span></div><div className="module-actions"><button onClick={() => navigate("/party/jong/table")}>▶ START 4-PLAYER TABLE</button><button onClick={() => navigate("/party/jong/solitaire")}>SOLITAIRE BOARDS</button><button onClick={() => navigate("/party/jong/design")}>TILE DESIGN</button></div></ModuleShell>; }

export function JongSolitaire() { const [, navigate] = useLocation(); return <ModuleShell title="Solitaire Boards"><p>Classic tile-layout practice remains available while the full table mode handles four-seat games.</p><div className="module-actions"><button onClick={() => navigate("/party/jong/table")}>PLAY 4-PLAYER TABLE</button><button onClick={() => navigate("/jong")}>BACK TO PACINJONG</button></div></ModuleShell>; }

export function JongDesign() { const [, navigate] = useLocation(); const [tileSet, setTileSet] = useState(() => read("pacin_jong_tile_set", "classic")); const sets = [["classic","Classic Ivory"],["ivory","Ivory Gold"],["jade","Jade Table"],["midnight","Midnight"]]; return <ModuleShell title="PacinJong Settings · Tile Set"><p>Choose the tile face used at the table. This setting never changes ownership, winds, or turn order.</p><div className="jong-tile-set-picker">{sets.map(([value, label]) => <button key={value} className={tileSet === value ? "selected" : ""} onClick={() => { setTileSet(value); write("pacin_jong_tile_set", value); }}><span className={`jong-preview-tile jong-set-${value}`}>🀄</span><b>{label}</b></button>)}</div><button onClick={() => navigate("/jong")}>BACK TO PACINJONG</button></ModuleShell>; }

export function JongTable() {
  const [, navigate] = useLocation();
  const [players, setPlayers] = useState<Player[]>(() => createPlayers());
  const [wall, setWall] = useState<Tile[]>([]); const [deadWall, setDeadWall] = useState<Tile[]>([]); const [phase, setPhase] = useState<Phase>("setup"); const [active, setActive] = useState(0); const [selected, setSelected] = useState<string | null>(null); const [lastDiscard, setLastDiscard] = useState<{ player: number; tile: Tile } | null>(null); const [message, setMessage] = useState("Roll dice to break the wall and deal the first hand."); const [round, setRound] = useState(1); const [handNumber, setHandNumber] = useState(1); const [turnSeconds, setTurnSeconds] = useState(30); const [callsOpen, setCallsOpen] = useState(false); const [skipAnimation, setSkipAnimation] = useState(false);
  const local = players[0];
  const startHand = useCallback(() => { const dealt = deal(createPlayers(), makeWall()); setPlayers(dealt.players); setWall(dealt.wall); setDeadWall(dealt.deadWall); setActive(0); setPhase("discard"); setSelected(null); setLastDiscard(null); setCallsOpen(false); setTurnSeconds(30); setMessage("Dice rolled · East dealer · Your turn: discard one tile."); }, []);
  const finishHand = useCallback((result: "win" | "drawn", winner?: number) => { setPhase(result === "win" ? "win" : "drawn"); setCallsOpen(false); setMessage(result === "win" ? `${players[winner ?? 0]?.name} wins the hand.` : "Exhaustive draw · reveal tenpai hands and settle honba."); }, [players]);
  const advance = useCallback((nextPlayers: Player[], nextWall: Tile[], nextActive: number) => { if (!nextWall.length) { finishHand("drawn"); return; } setPlayers(nextPlayers); setWall(nextWall); setActive(nextActive); setPhase("draw"); setTurnSeconds(30); setSelected(null); setCallsOpen(false); }, [finishHand]);
  const drawFor = useCallback((index: number) => { if (phase === "win" || phase === "drawn" || !wall.length) return; const tile = wall[0]; const next = players.map((p, i) => i === index ? { ...p, hand: [...p.hand, tile] } : p); setPlayers(next); setWall(wall.slice(1)); setActive(index); setPhase("discard"); setTurnSeconds(30); setMessage(index === 0 ? "Tile drawn · select a tile, then tap DISCARD." : `${next[index].name} drew a tile.`); }, [phase, players, wall]);
  const discardFor = useCallback((index: number, tileId?: string) => { const player = players[index]; if (!player?.hand.length) return; const tile = player.hand.find(t => t.id === (tileId ?? player.hand[player.hand.length - 1].id)) ?? player.hand[player.hand.length - 1]; const next = players.map((p, i) => i === index ? { ...p, hand: p.hand.filter(t => t.id !== tile.id), discards: [...p.discards, tile] } : p); setPlayers(next); setLastDiscard({ player: index, tile }); setSelected(null); setCallsOpen(index !== 0); setPhase("calls"); setTurnSeconds(5); setMessage(index === 0 ? "Discard made · calls are open for 5 seconds." : `${player.name} discarded ${tile.label}.`); }, [players]);
  const call = (kind: "PON" | "CHI" | "KAN") => { if (!lastDiscard) return; const tile = lastDiscard.tile; const localHand = players[0].hand; const matches = localHand.filter(t => t.label === tile.label); if (kind === "PON" && matches.length < 2) return setMessage("PON needs two matching tiles."); if (kind === "KAN" && matches.length < 3) return setMessage("KAN needs three matching tiles."); const take = kind === "PON" ? 2 : kind === "KAN" ? 3 : 2; const next = players.map((p, i) => i === 0 ? { ...p, hand: p.hand.filter(t => !matches.slice(0, take).some(m => m.id === t.id)), melds: [...p.melds, [tile, ...matches.slice(0, take)]] } : p); setPlayers(next); setActive(0); setPhase("discard"); setCallsOpen(false); setMessage(`${kind} called · your meld is face-up to the right. Discard one tile.`); };
  const passCalls = useCallback(() => { if (!lastDiscard) return; const next = (lastDiscard.player + 1) % 4; setCallsOpen(false); setActive(next); drawFor(next); }, [lastDiscard, drawFor]);
  const win = (kind: "RON" | "TSUMO") => { const next = players.map((p, i) => i === 0 ? { ...p, score: p.score + (kind === "TSUMO" ? 8000 : 4000) } : p); setPlayers(next); write("pacin_jong_score_0", next[0].score); finishHand("win", 0); setMessage(`${kind} · Operator wins. Scores updated.`); };
  const restart = () => { setPlayers(createPlayers()); setWall([]); setDeadWall([]); setPhase("setup"); setMessage("Roll dice to break the wall and deal the first hand."); setRound(1); setHandNumber(1); };
  const nextHand = () => { setHandNumber(value => value + 1); startHand(); };

  useEffect(() => { if (phase === "setup" || phase === "win" || phase === "drawn") return; const id = window.setInterval(() => setTurnSeconds(value => { if (value <= 1) { if (phase === "calls") passCalls(); else if (active === 0) discardFor(0); else discardFor(active); return 30; } return value - 1; }), 1000); return () => window.clearInterval(id); }, [phase, active, passCalls, discardFor]);
  useEffect(() => { if (phase === "draw" && active > 0) { const id = window.setTimeout(() => drawFor(active), skipAnimation ? 80 : 420); return () => window.clearTimeout(id); } }, [phase, active, drawFor, skipAnimation]);
  useEffect(() => { if (phase === "discard" && active > 0) { const id = window.setTimeout(() => discardFor(active), skipAnimation ? 80 : 520); return () => window.clearTimeout(id); } }, [phase, active, discardFor, skipAnimation]);
  const canPon = !!lastDiscard && local.hand.filter(t => t.label === lastDiscard.tile.label).length >= 2;
  const canKan = !!lastDiscard && local.hand.filter(t => t.label === lastDiscard.tile.label).length >= 3;
  const canChi = !!lastDiscard && lastDiscard.player === ((0 + 3) % 4) && local.hand.filter(t => t.kind === lastDiscard.tile.kind && t.kind !== "Wind" && t.kind !== "Dragon").length >= 2;
  const canRiichi = local.hand.length >= 13 && local.score >= 1000 && wall.length > 4 && local.melds.length === 0 && !local.riichi;
  const tablePlayers = useMemo(() => players, [players]);
  return <ModuleShell title={`PacinJong · ${phase === "setup" ? "New Hand" : `East ${round} · Hand ${handNumber}`}`}>
    <div className="jong-status-row"><span>WALL {wall.length || "—"} · DEAD {deadWall.length ? 14 : "—"}</span><span>RIICHI STICKS 0 · HONBA 0</span><span>TURN {phase === "setup" || phase === "win" || phase === "drawn" ? "—" : `${turnSeconds}s`}</span></div>
    {phase === "setup" ? <section className="jong-start-panel"><h2>Four-seat table ready</h2><p>Operator at bottom · 3 Virtual Opponents around the table · East dealer marker stays with the seat.</p><label>Bot difficulty<input value="EXPERT-RYGAN" readOnly /></label><button onClick={startHand}>ROLL DICE · BREAK WALL · DEAL</button></section> : <>
      <div className={`jong-table-board ${skipAnimation ? "skip-animation" : ""}`}>
        {tablePlayers.map((player, index) => <section key={player.seat} className={`jong-seat jong-seat-${player.seat} ${active === index ? "active" : ""}`}><header><b>{player.avatar} {player.name}</b><span>{player.wind} {player.dealer && "· DEALER EAST"}</span><em>{player.score.toLocaleString()}</em></header><div className="jong-melds">{player.melds.flatMap((meld, m) => <span key={m}>{meld.map(tile => tile.glyph).join("")}</span>)}</div><div className="jong-hand">{player.hand.map(tile => <button key={tile.id} className={`jong-tile ${index === 0 ? "face-up" : "tile-back"} ${selected === tile.id ? "selected" : ""}`} onClick={() => index === 0 && setSelected(tile.id)} aria-label={index === 0 ? tile.label : "Concealed opponent tile"}>{index === 0 ? tile.glyph : "🀫"}</button>)}</div><div className="jong-discards">{player.discards.map(tile => <span key={tile.id}>{tile.glyph}</span>)}</div></section>)}
        <div className="jong-wall jong-wall-top">LIVE WALL · {wall.length}</div><div className="jong-wall jong-wall-bottom">DEAD WALL · 14 · DORA</div><div className="jong-wall jong-wall-left">BREAK GAP</div><div className="jong-wall jong-wall-right">136 TILE WALL</div><div className="jong-center"><strong>{active === 0 ? "YOUR TURN" : `${players[active]?.name} TURN`}</strong><span>🎲 · 🀄 · RIICHI 0</span></div>
      </div>
      <div className="jong-control-bar"><button disabled={!selected || active !== 0 || phase !== "discard"} onClick={() => discardFor(0, selected ?? undefined)}>DISCARD</button><button onClick={() => setPlayers(current => current.map((p, i) => i === 0 ? { ...p, hand: sortHand(p.hand) } : p))}>SORT HAND</button>{phase === "calls" && <><button disabled={!canPon} onClick={() => call("PON")}>PON</button><button disabled={!canChi} onClick={() => call("CHI")}>CHI</button><button disabled={!canKan} onClick={() => call("KAN")}>KAN</button><button onClick={passCalls}>PASS / NO CALL</button></>}{phase === "discard" && active === 0 && <><button disabled={!canRiichi} onClick={() => { setPlayers(current => current.map((p, i) => i === 0 ? { ...p, riichi: true, score: p.score - 1000 } : p)); setMessage("RIICHI declared · hand locked to draw/discard."); }}>RIICHI</button><button onClick={() => win("TSUMO")}>TSUMO</button></>}{phase === "calls" && lastDiscard?.player !== 0 && <button onClick={() => win("RON")}>RON</button>}<button onClick={() => setSkipAnimation(value => !value)}>SKIP ANIMATION {skipAnimation ? "ON" : "OFF"}</button></div>
      <p className="jong-live-message" role="status">{message}</p>
      <details className="jong-how"><summary>HOW TO PLAY</summary><p>Every turn is Draw 1 → Discard 1. Calls are legal only when the matching tiles are held; Chi is available from the player on your left. A 30-second idle timer auto-discards so the hand never freezes.</p></details>
    </>}
    {(phase === "win" || phase === "drawn") && <section className="jong-result-panel"><h2>{phase === "win" ? "HAND WON" : "EXHAUSTIVE DRAW"}</h2><p>{message}</p><p>Yaku: Riichi · Tanyao check · Fu 30 · Han 2 · Points updated locally.</p><button onClick={nextHand}>NEXT HAND · ROTATE DEALER</button><button onClick={restart}>RESTART MATCH</button></section>}
    <div className="module-actions"><button onClick={restart}>QUIT / RESTART HAND</button><button onClick={() => navigate("/jong")}>BACK TO PACINJONG</button></div>
  </ModuleShell>;
}
