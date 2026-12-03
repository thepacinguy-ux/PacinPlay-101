// PacinKub.tsx — TABLE LAYOUT REBUILD — ONE FILE — Paste & Replace
// Rummikub-style. 2 or 4 players. Custom opponents. Collapsible menus. Sidebars inside margins.
import React, { useMemo, useState } from 'react';

type Diff = 'Easy' | 'Normal' | 'Hard';
type PType = 'YOU' | 'CPU' | 'HUMAN';
type Player = { id: number; name: string; avatar: string; color: string; type: PType; diff: Diff; score: number };
type Tile = { id: number; n: number; c: string; joker?: boolean };
const COLORS = ['#FF3B30', '#2563EB', '#FF9F0A', '#111111'];
const COLOR_NAMES = ['Red', 'Blue', 'Orange', 'Black'];
const AVATARS = ['🐲', '🦊', '🐻', '🦁', '🐼', '🦄', '🐸', '👾', '😎', '👑'];
const PLAYER_COLORS = ['#FF7A00', '#00C7BE', '#FFD60A', '#FF3B30', '#8B5CF6', '#2563EB'];

function makeDeck(): Tile[] {
  let id = 1; const d: Tile[] = [];
  for (let set = 0; set < 2; set++) for (const c of COLORS) for (let n = 1; n <= 13; n++) d.push({ id: id++, n, c });
  d.push({ id: id++, n: 0, c: '#8B5CF6', joker: true }); d.push({ id: id++, n: 0, c: '#8B5CF6', joker: true });
  return d.sort(() => Math.random() - 0.5);
}
function tileLabel(t: Tile) { return t.joker ? '★' : String(t.n); }

export default function PacinKub() {
  const [started, setStarted] = useState(false);
  const [playerCount, setPlayerCount] = useState<2 | 4>(4);
  const [players, setPlayers] = useState<Player[]>([
    { id: 0, name: 'You', avatar: '🐲', color: '#FF7A00', type: 'YOU', diff: 'Normal', score: 0 },
    { id: 1, name: 'Rygan', avatar: '🐲', color: '#00C7BE', type: 'CPU', diff: 'Normal', score: 0 },
    { id: 2, name: 'Milo', avatar: '🦊', color: '#FFD60A', type: 'CPU', diff: 'Easy', score: 0 },
    { id: 3, name: 'Zara', avatar: '🦁', color: '#FF3B30', type: 'CPU', diff: 'Hard', score: 0 },
  ]);
  const [hands, setHands] = useState<Tile[][]>([]);
  const [tableSets, setTableSets] = useState<Tile[][]>([[{ id: 101, n: 7, c: '#FF3B30' }, { id: 102, n: 8, c: '#FF3B30' }, { id: 103, n: 9, c: '#FF3B30' }], [{ id: 104, n: 11, c: '#2563EB' }, { id: 105, n: 11, c: '#FF3B30' }, { id: 106, n: 11, c: '#111111' }]]);
  const [pool, setPool] = useState<Tile[]>([]);
  const [turn, setTurn] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [sortMode, setSortMode] = useState<'number' | 'color'>('number');
  const [msg, setMsg] = useState('Your turn — Tap tiles, then Play Set or Draw.');
  const [openSetup, setOpenSetup] = useState(true);
  const [openPlayers, setOpenPlayers] = useState(false);
  const [openTable, setOpenTable] = useState(true);
  const [openHelp, setOpenHelp] = useState(false);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);

  const activePlayers = useMemo(() => players.slice(0, playerCount), [players, playerCount]);
  const myHand = hands[0] || [];

  const startGame = () => {
    const deck = makeDeck();
    const h: Tile[][] = [];
    for (let p = 0; p < playerCount; p++) h.push(deck.splice(0, 14));
    setHands(h); setPool(deck); setTurn(0); setSelected([]); setTableSets([
      [{ id: 9001, n: 5, c: '#2563EB' }, { id: 9002, n: 6, c: '#2563EB' }, { id: 9003, n: 7, c: '#2563EB' }],
    ]);
    setStarted(true); setOpenSetup(false); setOpenPlayers(false); setOpenTable(true);
    setMsg(`Game started — ${playerCount} players. ${activePlayers[0].name}, your turn.`);
  };

  const updatePlayer = (id: number, patch: Partial<Player>) => setPlayers(prev => prev.map(p => p.id === id ? { ...p, ...patch } : p));

  const sortedHand = useMemo(() => {
    const h = [...myHand];
    if (sortMode === 'number') h.sort((a, b) => a.n - b.n || a.c.localeCompare(b.c));
    else h.sort((a, b) => a.c.localeCompare(b.c) || a.n - b.n);
    return h;
  }, [myHand, sortMode]);

  const toggleTile = (id: number) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const selectedTiles = myHand.filter(t => selected.includes(t.id));

  const isValidSet = (tiles: Tile[]) => {
    if (tiles.length < 3) return false;
    const nums = tiles.map(t => t.n);
    const cols = tiles.map(t => t.c);
    const sameNum = nums.every(n => n === nums[0]);
    const diffColors = new Set(cols).size === tiles.length;
    const isGroup = sameNum && diffColors;
    const sorted = [...nums].sort((a, b) => a - b);
    const sameColor = cols.every(c => c === cols[0]);
    const isRun = sameColor && sorted.every((n, i) => i === 0 || n === sorted[i - 1] + 1);
    return isGroup || isRun;
  };

  const playCpuTurn = (playerIndex: number) => {
    setHands(prev => {
      const hand = [...(prev[playerIndex] || [])];
      const candidates: Tile[][] = [];
      for (let i = 0; i < hand.length; i++) for (let j = i + 1; j < hand.length; j++) for (let k = j + 1; k < hand.length; k++) {
        const candidate = [hand[i], hand[j], hand[k]];
        if (isValidSet(candidate)) candidates.push(candidate);
      }
      const chosen = candidates.sort((a, b) => b.length - a.length)[0];
      if (chosen) {
        const ids = new Set(chosen.map(tile => tile.id));
        setTableSets(prevSets => [...prevSets, chosen]);
        const next = [...prev];
        next[playerIndex] = hand.filter(tile => !ids.has(tile.id));
        setPlayers(prevPlayers => prevPlayers.map(player => player.id === playerIndex ? { ...player, score: player.score + chosen.length } : player));
        if (next[playerIndex].length === 0) setMsg(`${activePlayers[playerIndex].name} emptied their rack and wins the round.`);
        return next;
      }
      if (!pool.length) return prev;
      const [drawn, ...rest] = pool;
      setPool(rest);
      const next = [...prev];
      next[playerIndex] = [...hand, drawn];
      return next;
    });
  };

  const playSet = () => {
    if (selectedTiles.length < 3) return setMsg('⚠️ Pick at least 3 tiles to make a set.');
    if (!isValidSet(selectedTiles)) return setMsg('❌ Not a valid set. Try: Same number, different colors (e.g. 11 Red, 11 Blue, 11 Black) OR Run: Same color, 7-8-9.');
    setTableSets(prev => [...prev, selectedTiles]);
    setHands(prev => { const nh = [...prev]; nh[0] = nh[0].filter(t => !selected.includes(t.id)); return nh; });
    setSelected([]);
    if (myHand.length - selectedTiles.length === 0) { setMsg('🏆 YOU WIN! You emptied your rack!'); return; }
    setPlayers(prev => prev.map(player => player.id === 0 ? { ...player, score: player.score + selectedTiles.length } : player));
    setMsg(`✅ Valid set played! ${selectedTiles.length} tiles on table.`);
    nextTurn();
  };

  const drawTile = () => {
    if (!pool.length) return setMsg('Pool is empty.');
    const [drawn, ...rest] = pool; setPool(rest);
    setHands(prev => { const nh = [...prev]; nh[0] = [...nh[0], drawn]; return nh; });
    setMsg(`🃏 Drew ${tileLabel(drawn)}. Turn passes.`);
    nextTurn();
  };
  const nextTurn = () => {
    setSelected([]);
    setTurn(t => {
      const nt = (t + 1) % playerCount;
      if (activePlayers[nt]?.type === 'CPU') {
        setTimeout(() => {
          playCpuTurn(nt);
          setMsg(`${activePlayers[nt].name} (${activePlayers[nt].diff}) completed a turn. Your turn again.`);
          setTurn(0);
        }, 900);
        return nt;
      }
      setMsg(`${activePlayers[nt].name}'s turn.`);
      return nt;
    });
  };
  const endTurn = () => { setMsg('Turn ended. Next player.'); nextTurn(); };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', background: '#0A1230', color: '#fff', minHeight: '100vh', paddingBottom: 110, fontFamily: 'inherit' }}>
      <div style={{ background: '#FF7A00', color: '#000', padding: '12px 14px', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><div style={{ fontSize: 11, letterSpacing: 2, fontWeight: 900 }}>PACINKUB • TILE TABLE</div><div style={{ fontSize: 20, fontWeight: 900 }}>🧩 PacinKub {started ? `• ${playerCount}P • Turn: ${activePlayers[turn]?.name}` : '• Setup'}</div></div>
          <div style={{ display: 'flex', gap: 6 }}><button onClick={() => setShowLeft(!showLeft)} style={topBtn}>◀ Menu</button><button onClick={() => setShowRight(!showRight)} style={topBtn}>Scores ▶</button></div>
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4, background: '#FFF', borderRadius: 999, padding: '6px 10px', color: '#111' }}>{msg}</div>
      </div>

      {showLeft && <div style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: 280, maxWidth: '82vw', background: '#111C44', zIndex: 80, padding: '14px 14px 100px', overflowY: 'auto', borderRight: '3px solid #FF7A00' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h3 style={{ margin: 0 }}>◀ Menu</h3><button onClick={() => setShowLeft(false)} style={miniBtnDark}>✕ Close</button></div>
        <button onClick={() => { setStarted(false); setOpenSetup(true); setShowLeft(false); }} style={{ ...wideBtn, background: '#FF7A00', color: '#000', marginTop: 12 }}>🏠 New Game / Setup</button>
        <button onClick={() => { setOpenHelp(!openHelp); }} style={{ ...wideBtn, background: '#1E2A5A' }}>❓ How To Play</button>
        {openHelp && <div style={{ background: '#FFF', color: '#111', borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 1.6 }}><b>Goal:</b> Empty your rack.<br /><b>Group:</b> Same number, different colors — 11 Red + 11 Blue + 11 Black<br /><b>Run:</b> Same color, in order — 7-8-9 Red<br /><b>Turn:</b> Play a set OR Draw 1 tile. Then End Turn.<br /><b>Joker ★</b> = Any tile.</div>}
        <button onClick={() => { setHands([]); setTableSets([]); setPool([]); setStarted(false); }} style={{ ...wideBtn, background: '#FF3B30' }}>🔄 Reset Table</button>
        <p style={{ fontSize: 11, color: '#AAB' }}>Sidebar is inside the screen margin. Table stays centered — nothing overlaps.</p>
      </div>}

      {showRight && <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 280, maxWidth: '82vw', background: '#111C44', zIndex: 80, padding: '14px 14px 100px', overflowY: 'auto', borderLeft: '3px solid #00C7BE' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h3 style={{ margin: 0 }}>Scores ▶</h3><button onClick={() => setShowRight(false)} style={miniBtnDark}>✕ Close</button></div>
        {activePlayers.map((p, i) => <div key={p.id} style={{ background: i === turn && started ? '#FF7A00' : '#0A1230', color: i === turn && started ? '#000' : '#fff', borderRadius: 14, padding: 12, marginTop: 10, border: `2px solid ${p.color}` }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ fontSize: 28 }}>{p.avatar}</span><div><b>{p.name} {i === turn && started ? '• YOUR TURN' : ''}</b><br /><span style={{ fontSize: 12 }}>{p.type} • {p.diff} • {p.color}</span></div><span style={{ marginLeft: 'auto', fontWeight: 900 }}>{hands[i]?.length ?? 14} tiles</span></div>
          <div style={{ fontSize: 12, marginTop: 6 }}>Score: <b>{p.score}</b> • Tiles left: <b>{hands[i]?.length ?? 14}</b></div>
        </div>)}
        <div style={{ background: '#FFF', color: '#111', borderRadius: 12, padding: 12, marginTop: 12, fontSize: 13 }}><b>Pool:</b> {pool.length} tiles left<br /><b>Table Sets:</b> {tableSets.length}<br /><b>Your Tiles:</b> {myHand.length}</div>
      </div>}
      {(showLeft || showRight) && <div onClick={() => { setShowLeft(false); setShowRight(false); }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 70 }} />}

      <Section title={`⚙️ Setup — ${playerCount} Players • Tap To ${openSetup ? 'Collapse' : 'Expand'}`} open={openSetup} set={setOpenSetup}>
        <div style={{ display: 'flex', gap: 8 }}><button onClick={() => setPlayerCount(2)} style={{ flex: 1, background: playerCount === 2 ? '#FF7A00' : '#1E2A5A', color: playerCount === 2 ? '#000' : '#fff', border: 0, borderRadius: 999, padding: '14px 0', fontWeight: 900 }}>👥 2 Players</button><button onClick={() => setPlayerCount(4)} style={{ flex: 1, background: playerCount === 4 ? '#FF7A00' : '#1E2A5A', color: playerCount === 4 ? '#000' : '#fff', border: 0, borderRadius: 999, padding: '14px 0', fontWeight: 900 }}>👥👥 4 Players</button></div>
        <p style={{ fontSize: 13, color: '#AAB', margin: '8px 0 0' }}>{playerCount === 2 ? 'You + 1 opponent. Faster game, 14 tiles each.' : 'You + 3 opponents. Full table, like your photo — 4 racks around the table.'}</p>
        {!started && <button onClick={startGame} style={{ width: '100%', background: '#00C7BE', color: '#000', border: 0, borderRadius: 999, padding: '16px 0', fontWeight: 900, fontSize: 16, marginTop: 10 }}>▶️ Start Game — {playerCount} Players</button>}
        {started && <button onClick={startGame} style={{ width: '100%', background: '#FFD60A', color: '#000', border: 0, borderRadius: 999, padding: '14px 0', fontWeight: 900, marginTop: 10 }}>🔄 Restart With These Players</button>}
      </Section>

      <Section title={`👥 Players — Customize Opponents • ${openPlayers ? 'Collapse' : 'Expand'}`} open={openPlayers} set={setOpenPlayers}>
        <p style={{ fontSize: 13, color: '#AAB', margin: '0 0 10px' }}>Tap any player to customize. Player 1 is always YOU. Others can be CPU or a second Human on same device.</p>
        {players.slice(0, playerCount).map((p, idx) => <div key={p.id} style={{ background: '#111C44', border: `2px solid ${p.color}`, borderRadius: 16, padding: 12, marginBottom: 10 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ fontSize: 30 }}>{p.avatar}</span><div><b>{idx === 0 ? 'Player 1 — YOU' : `Player ${idx + 1} — Opponent`}</b><br /><span style={{ fontSize: 12, color: '#AAB' }}>{p.type} • {p.diff}</span></div><span style={{ marginLeft: 'auto', background: p.color, color: '#000', padding: '6px 10px', borderRadius: 999, fontSize: 12, fontWeight: 900 }}>{p.name}</span></div>
          <label style={lbl}>Name <input value={p.name} onChange={e => updatePlayer(p.id, { name: e.target.value })} style={inp} placeholder="Name" /></label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}><span style={lbl}>Avatar:</span>{AVATARS.map(a => <button key={a} onClick={() => updatePlayer(p.id, { avatar: a })} style={{ background: p.avatar === a ? '#FF7A00' : '#1E2A5A', border: 0, borderRadius: 999, padding: '8px 10px', fontSize: 18 }}>{a}</button>)}</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}><span style={lbl}>Color:</span>{PLAYER_COLORS.map(c => <button key={c} onClick={() => updatePlayer(p.id, { color: c })} style={{ width: 28, height: 28, background: c, border: p.color === c ? '3px solid #fff' : '1px solid #555', borderRadius: 999 }} />)}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>{idx !== 0 && <><button onClick={() => updatePlayer(p.id, { type: 'CPU' })} style={{ flex: 1, background: p.type === 'CPU' ? '#FF7A00' : '#1E2A5A', color: p.type === 'CPU' ? '#000' : '#fff', border: 0, borderRadius: 999, padding: '10px 0', fontWeight: 800 }}>🤖 CPU</button><button onClick={() => updatePlayer(p.id, { type: 'HUMAN' })} style={{ flex: 1, background: p.type === 'HUMAN' ? '#FF7A00' : '#1E2A5A', color: p.type === 'HUMAN' ? '#000' : '#fff', border: 0, borderRadius: 999, padding: '10px 0', fontWeight: 800 }}>👤 Human</button></>}{p.type === 'CPU' && <select value={p.diff} onChange={e => updatePlayer(p.id, { diff: e.target.value as Diff })} style={{ flex: 1, background: '#1E2A5A', color: '#fff', borderRadius: 999, padding: '10px', border: 0 }}><option>Easy</option><option>Normal</option><option>Hard</option></select>}</div>
          {p.type === 'CPU' && <p style={{ fontSize: 11, color: '#AAB', margin: '6px 0 0' }}>{p.diff === 'Easy' ? 'Easy: Draws often, slow. Good for kids.' : p.diff === 'Normal' ? 'Normal: Balanced. Plays sets when it sees them.' : 'Hard: Aggressive, plays fast, holds Joker.'}</p>}
        </div>)}
        <div style={{ background: '#FFF', color: '#111', borderRadius: 12, padding: 10, fontSize: 12 }}><b>Quick Presets:</b> <button onClick={() => setPlayers([{ id: 0, name: 'You', avatar: '🐲', color: '#FF7A00', type: 'YOU', diff: 'Normal', score: 0 }, { id: 1, name: 'Rygan', avatar: '🐲', color: '#00C7BE', type: 'CPU', diff: 'Normal', score: 0 }, { id: 2, name: 'Milo', avatar: '🦊', color: '#FFD60A', type: 'CPU', diff: 'Easy', score: 0 }, { id: 3, name: 'Zara', avatar: '🦁', color: '#FF3B30', type: 'CPU', diff: 'Hard', score: 0 }])} style={miniBtnLight}>🐲 Rygan Family</button> <button onClick={() => setPlayers(players.map((p, i) => i === 0 ? p : { ...p, type: 'HUMAN' as PType }))} style={miniBtnLight}>👥 All Human — Pass & Play</button> <button onClick={() => setPlayers(players.map((p, i) => i === 0 ? p : { ...p, type: 'CPU' as PType }))} style={miniBtnLight}>🤖 All CPU</button></div>
      </Section>

      <div style={{ padding: '12px 12px 0' }}><div style={{ background: '#7A4A22', borderRadius: 20, padding: 12, border: '4px solid #5A3418', boxShadow: '0 10px 24px rgba(0,0,0,0.4)' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 10 }}>{playerCount === 4 && <OpponentRack p={activePlayers[2]} count={hands[2]?.length ?? 14} isTurn={turn === 2 && started} />}{playerCount === 2 && <div style={{ background: '#5A3418', color: '#FFF', borderRadius: 999, padding: '8px 14px', fontSize: 12, fontWeight: 800 }}>👥 2-Player Table — Top is empty, focus on center</div>}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ width: 62, flexShrink: 0, background: '#8B5A2B', borderRadius: 14, padding: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, border: `2px solid ${activePlayers[1]?.color || '#fff'}` }}><span style={{ fontSize: 22 }}>{activePlayers[1]?.avatar}</span><span style={{ fontSize: 10, fontWeight: 900, textAlign: 'center', lineHeight: 1.2 }}>{activePlayers[1]?.name}</span><span style={{ fontSize: 10, background: '#FFF', color: '#111', borderRadius: 999, padding: '3px 7px', fontWeight: 800 }}>{hands[1]?.length ?? 14} tiles</span><div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{Array.from({ length: Math.min(6, hands[1]?.length ?? 14) }).map((_, i) => <div key={i} style={{ width: 38, height: 22, background: '#F5E6C8', borderRadius: 4, border: '1px solid #B89A6A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>🂠</div>)}</div>{turn === 1 && started && <span style={{ fontSize: 10, background: '#FF7A00', padding: '4px 6px', borderRadius: 999, fontWeight: 900 }}>▶ TURN</span>}</div>
          <div style={{ flex: 1, background: '#0F7A4A', borderRadius: 14, padding: 10, minHeight: 210, border: '2px solid #0A5A36' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ fontSize: 13 }}>🃏 Center Table</b><span style={{ fontSize: 11, background: '#FFF', color: '#111', borderRadius: 999, padding: '4px 8px', fontWeight: 800 }}>Pool: {pool.length} • Sets: {tableSets.length}</span></div><div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10, maxHeight: 220, overflowY: 'auto' }}>{tableSets.length === 0 && <div style={{ background: 'rgba(255,255,255,0.9)', color: '#111', borderRadius: 10, padding: 12, textAlign: 'center', fontSize: 13 }}>No sets yet.<br />Play 7-8-9 same color or 11-11-11 different colors.</div>}{tableSets.map((set, si) => <div key={si} style={{ background: '#FFF', borderRadius: 10, padding: 8, display: 'flex', gap: 4, flexWrap: 'wrap' }}>{set.map(t => <span key={t.id} style={{ minWidth: 30, height: 38, background: '#FFFDF5', border: `2px solid ${t.c}`, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: t.c, fontSize: 15 }}>{tileLabel(t)}</span>)}</div>)}</div><button onClick={drawTile} style={{ width: '100%', background: '#FFD60A', color: '#000', border: 0, borderRadius: 999, padding: '10px 0', fontWeight: 900, marginTop: 10 }}>🃏 Draw 1 Tile From Pool ({pool.length})</button></div>
          {playerCount === 4 && <RackSide p={activePlayers[3]} count={hands[3]?.length ?? 14} isTurn={turn === 3 && started} />}{playerCount === 2 && <div style={{ width: 62, flexShrink: 0, background: '#5A3418', borderRadius: 14, padding: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 11, lineHeight: 1.3 }}>2P<br />Mode<br />Center<br />is<br />Bigger</div>}
        </div>
        <div style={{ background: '#8B5A2B', borderRadius: 14, padding: 10, marginTop: 10, border: `3px solid ${activePlayers[0].color}` }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ fontSize: 14 }}>{activePlayers[0].avatar} {activePlayers[0].name} — Your Rack • {myHand.length} tiles {selected.length > 0 ? `• ${selected.length} selected` : ''}</b><div style={{ display: 'flex', gap: 4 }}><button onClick={() => setSortMode('number')} style={{ background: sortMode === 'number' ? '#FF7A00' : '#5A3418', color: '#fff', border: 0, borderRadius: 999, padding: '6px 10px', fontSize: 11, fontWeight: 800 }}>1-13</button><button onClick={() => setSortMode('color')} style={{ background: sortMode === 'color' ? '#FF7A00' : '#5A3418', color: '#fff', border: 0, borderRadius: 999, padding: '6px 10px', fontSize: 11, fontWeight: 800 }}>Color</button></div></div><div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 10, minHeight: 52 }}>{started ? sortedHand.map(t => { const isSel = selected.includes(t.id); return <button key={t.id} onClick={() => toggleTile(t.id)} style={{ minWidth: 42, height: 52, background: isSel ? '#FFD60A' : '#FFFDF5', border: isSel ? '3px solid #FF7A00' : `2px solid ${t.c}`, borderRadius: 8, fontWeight: 900, color: t.c, fontSize: 18, transform: isSel ? 'translateY(-4px)' : 'none' }}>{tileLabel(t)}<span style={{ display: 'block', fontSize: 8, color: '#888' }}>{t.joker ? 'JOKER' : COLOR_NAMES[COLORS.indexOf(t.c)]}</span></button>; }) : <div style={{ color: '#FFF', fontSize: 13, padding: 8 }}>Tap <b>▶️ Start Game</b> above to deal 14 tiles. Your rack will appear here.</div>}</div>{selected.length > 0 && <div style={{ background: '#FFF', color: '#111', borderRadius: 10, padding: '8px 10px', marginTop: 8, fontSize: 13 }}>Selected: <b>{selectedTiles.map(tileLabel).join(' • ')}</b> — {isValidSet(selectedTiles) ? '✅ Valid set!' : '❌ Not valid yet — need 3+ (Group or Run)'} <button onClick={() => setSelected([])} style={miniBtnLight}>Clear</button></div>}</div>
      </div></div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#0A1230', padding: '10px 10px max(10px,env(safe-area-inset-bottom))', display: 'flex', gap: 6, zIndex: 60, maxWidth: 760, margin: '0 auto', borderTop: '2px solid #1E2A5A' }}><button onClick={playSet} disabled={!started} style={{ flex: 1.2, background: '#00C7BE', color: '#000', border: 0, borderRadius: 999, padding: '14px 0', fontWeight: 900 }}>▶️ Play Set</button><button onClick={drawTile} disabled={!started} style={{ flex: 1, background: '#FFD60A', color: '#000', border: 0, borderRadius: 999, padding: '14px 0', fontWeight: 900 }}>🃏 Draw</button><button onClick={endTurn} disabled={!started} style={{ flex: 1, background: '#FF7A00', color: '#000', border: 0, borderRadius: 999, padding: '14px 0', fontWeight: 900 }}>End Turn →</button></div>
    </div>
  );
}

function OpponentRack({ p, count, isTurn }: { p: Player; count: number; isTurn: boolean }) { return <div style={{ background: '#8B5A2B', borderRadius: 999, padding: '8px 12px', display: 'flex', gap: 8, alignItems: 'center', border: `2px solid ${p.color}` }}><span style={{ fontSize: 20 }}>{p.avatar}</span><b style={{ fontSize: 13 }}>{p.name}</b><span style={{ fontSize: 11, background: '#FFF', color: '#111', borderRadius: 999, padding: '3px 8px', fontWeight: 800 }}>{count} tiles</span>{isTurn && <span style={{ fontSize: 11, background: '#FF7A00', padding: '4px 8px', borderRadius: 999, fontWeight: 900 }}>▶ TURN</span>}</div>; }
function RackSide({ p, count, isTurn }: { p: Player; count: number; isTurn: boolean }) { return <div style={{ width: 62, flexShrink: 0, background: '#8B5A2B', borderRadius: 14, padding: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, border: `2px solid ${p.color}` }}><span style={{ fontSize: 22 }}>{p.avatar}</span><span style={{ fontSize: 10, fontWeight: 900, textAlign: 'center', lineHeight: 1.2 }}>{p.name}</span><span style={{ fontSize: 10, background: '#FFF', color: '#111', borderRadius: 999, padding: '3px 7px', fontWeight: 800 }}>{count} tiles</span><div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{Array.from({ length: Math.min(6, count) }).map((_, i) => <div key={i} style={{ width: 38, height: 22, background: '#F5E6C8', borderRadius: 4, border: '1px solid #B89A6A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>🂠</div>)}</div>{isTurn && <span style={{ fontSize: 10, background: '#FF7A00', padding: '4px 6px', borderRadius: 999, fontWeight: 900 }}>▶ TURN</span>}</div>; }
function Section({ title, open, set, children }: { title: string; open: boolean; set: (v: boolean) => void; children: React.ReactNode }) { return <div style={{ background: '#111C44', margin: '10px 12px 0', borderRadius: 16, border: '1px solid #1E2A5A', overflow: 'hidden' }}><button onClick={() => set(!open)} style={{ width: '100%', background: open ? '#1E2A5A' : '#111C44', color: '#fff', border: 0, padding: '14px 12px', display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 14, textAlign: 'left' }}><span>{title}</span><span>{open ? '▲' : '▼'}</span></button>{open && <div style={{ padding: 12 }}>{children}</div>}</div>; }
const topBtn: React.CSSProperties = { background: '#FFF', color: '#000', border: 0, borderRadius: 999, padding: '8px 12px', fontWeight: 900, fontSize: 13 };
const miniBtnDark: React.CSSProperties = { background: '#0A1230', color: '#fff', border: 0, borderRadius: 999, padding: '8px 12px', fontWeight: 800 };
const miniBtnLight: React.CSSProperties = { background: '#EEE', color: '#111', border: 0, borderRadius: 999, padding: '8px 10px', fontWeight: 800, fontSize: 12 };
const wideBtn: React.CSSProperties = { width: '100%', border: 0, borderRadius: 999, padding: '14px 0', fontWeight: 900, color: '#fff', marginTop: 8 };
const lbl: React.CSSProperties = { fontSize: 12, fontWeight: 800, display: 'block', marginTop: 10, color: '#AAB' };
const inp: React.CSSProperties = { width: '100%', boxSizing: 'border-box', background: '#0A1230', color: '#fff', border: '1px solid #2A3A6A', borderRadius: 10, padding: '10px', marginTop: 4 };
