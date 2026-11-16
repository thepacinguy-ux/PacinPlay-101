import React, { useEffect, useMemo, useState } from 'react';

type Color = 'red' | 'blue' | 'black' | 'orange';
type Tile = { id: string; num: number; color: Color | 'joker'; isJoker: boolean };
type Player = { id: number; name: string; rack: Tile[]; hasMelded: boolean; score: number; isBot: boolean };
type TileSet = { id: string; tiles: Tile[]; owner: number };
type LastMove = { playerId: number; text: string; time: string };
type GameMode = 'solo' | 'passplay';

const COLORS: Color[] = ['red', 'blue', 'black', 'orange'];
const COLOR_STYLE: Record<string, string> = { red: '#FF2E4D', blue: '#2E7DFF', black: '#111111', orange: '#FF7A00', joker: '#7C5CFF' };
const NAME_POOL = ['You', 'Maya', 'Rygan', 'Dad', 'Mom', 'Leo', 'Zoe', 'Kai'];

const makeDeck = (): Tile[] => {
  const deck: Tile[] = []; let n = 0;
  for (let copy = 0; copy < 2; copy++) for (const c of COLORS) for (let num = 1; num <= 13; num++) deck.push({ id: `t-${copy}-${c}-${num}-${n++}`, num, color: c, isJoker: false });
  deck.push({ id: 'joker-1', num: 0, color: 'joker', isJoker: true });
  deck.push({ id: 'joker-2', num: 0, color: 'joker', isJoker: true });
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
};

const isValidSet = (tiles: Tile[]): { valid: boolean; reason: string } => {
  if (tiles.length < 3) return { valid: false, reason: 'Need 3+ tiles' };
  const real = tiles.filter(t => !t.isJoker);
  if (real.length === 0) return { valid: false, reason: 'Need at least 1 real tile' };
  const allSameNum = real.every(t => t.num === real[0].num);
  const colors = new Set(real.map(t => t.color));
  if (allSameNum && colors.size === real.length && tiles.length <= 4) return { valid: true, reason: `Group ${real[0].num}` };
  const allSameColor = real.every(t => t.color === real[0].color);
  if (allSameColor) {
    const nums = real.map(t => t.num).sort((a, b) => a - b);
    const hasDup = new Set(nums).size !== nums.length;
    if (!hasDup && nums[nums.length - 1] - nums[0] + 1 <= tiles.length) return { valid: true, reason: `Run ${nums[0]}-${nums[nums.length - 1]}` };
    return { valid: false, reason: 'Run must be consecutive, same color' };
  }
  return { valid: false, reason: 'Must be Group (same num, diff colors) or Run (same color, consecutive)' };
};
const tilePoints = (t: Tile) => t.isJoker ? 30 : t.num;

export const PacinKub = ({ onBack }: { onBack?: () => void; params?: Record<string, string | undefined> }) => {
  // --- SETUP SETTINGS ---
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(4);
  const [gameMode, setGameMode] = useState<GameMode>('solo');
  const [playerNames, setPlayerNames] = useState<string[]>(['You', 'Maya', 'Rygan', 'Dad']);
  const [showSetup, setShowSetup] = useState(true);

  // --- GAME STATE ---
  const [players, setPlayers] = useState<Player[]>([]);
  const [pool, setPool] = useState<Tile[]>([]);
  const [table, setTable] = useState<TileSet[]>([]);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [selectedTiles, setSelectedTiles] = useState<string[]>([]);
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);
  const [popupPlayerId, setPopupPlayerId] = useState<number | null>(null);
  const [popupTab, setPopupTab] = useState<'rack' | 'moves'>('rack');
  const [lastMoves, setLastMoves] = useState<LastMove[]>([]);
  const [message, setMessage] = useState('Choose players + mode, then Start Game.');
  const [winner, setWinner] = useState<number | null>(null);
  const [hasDrawnThisTurn, setHasDrawnThisTurn] = useState(false);
  const [hasPlayedThisTurn, setHasPlayedThisTurn] = useState(false);
  // Pass & Play: passScreen = true means we are between turns, waiting for next player to reveal
  const [passScreen, setPassScreen] = useState(false);
  const [revealed, setRevealed] = useState(false); // true = current player has revealed their rack

  const startGame = () => {
    const deck = makeDeck();
    const names = playerNames.slice(0, playerCount);
    const newPlayers: Player[] = Array.from({ length: playerCount }, (_, i) => ({ id: i, name: names[i], rack: deck.splice(0, 14), hasMelded: false, score: 0, isBot: gameMode === 'solo' && i !== 0 }));
    let starter = 0; let best = -1;
    newPlayers.forEach((p, i) => { const m = Math.max(...p.rack.map(t => t.num)); if (m > best) { best = m; starter = i; } });
    setPlayers(newPlayers); setPool(deck); setTable([]); setCurrentTurn(starter);
    setSelectedTiles([]); setSelectedSetId(null); setLastMoves([]); setWinner(null);
    setHasDrawnThisTurn(false); setHasPlayedThisTurn(false);
    setShowSetup(false);
    // Pass & Play: start with pass screen for starter, Solo: reveal immediately
    if (gameMode === 'passplay') { setPassScreen(true); setRevealed(false); } else { setPassScreen(false); setRevealed(true); }
    setMessage(gameMode === 'passplay' ? `🎲 ${names[starter]} starts! Pass the phone to ${names[starter]}.` : `🎲 ${names[starter]} starts (highest tile ${best}). First meld must be 30+ points.`);
  };

  const me = players[currentTurn]; // In Pass & Play, "me" = current player, not always Player 0
  const isMyTurn = winner === null && revealed && !passScreen;
  // In Solo, only Player 0 is human. In Pass & Play, current player is human.
  const currentIsHuman = gameMode === 'passplay' || currentTurn === 0;
  const canAct = isMyTurn && currentIsHuman;
  const mySelected = useMemo(() => (me?.rack || []).filter(t => selectedTiles.includes(t.id)), [me, selectedTiles]);
  const selectedPoints = mySelected.reduce((s, t) => s + tilePoints(t), 0);
  const selectedCheck = isValidSet(mySelected);

  const addMove = (playerId: number, text: string) => setLastMoves(prev => [{ playerId, text, time: new Date().toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' }) }, ...prev].slice(0, 20));
  const toggleTile = (tileId: string) => { if (!canAct) return; setSelectedTiles(prev => prev.includes(tileId) ? prev.filter(id => id !== tileId) : [...prev, tileId]); };

  const playNewSet = () => {
    if (!canAct) return;
    if (!selectedCheck.valid) { setMessage(`❌ ${selectedCheck.reason} — Need 3+ tiles: Group or Run.`); return; }
    if (!me.hasMelded && selectedPoints < 30) { setMessage(`❌ First meld must be 30+ points. Yours is ${selectedPoints}. Add more tiles or draw.`); return; }
    const newSet: TileSet = { id: `set-${Date.now()}`, tiles: mySelected, owner: currentTurn };
    setTable(prev => [...prev, newSet]);
    setPlayers(prev => prev.map(pl => pl.id === currentTurn ? { ...pl, rack: pl.rack.filter(t => !selectedTiles.includes(t.id)), hasMelded: true } : pl));
    addMove(currentTurn, `Played new set: ${mySelected.map(t => t.isJoker ? '🃏' : `${t.num}`).join(' ')} (${selectedPoints} pts)`);
    setMessage(`✅ ${me.name} played ${selectedCheck.reason} — ${selectedPoints} pts. Play more or End Turn.`);
    setSelectedTiles([]); setHasPlayedThisTurn(true);
    if (me.rack.length - mySelected.length === 0) endGame(currentTurn);
  };

  const addToSet = () => {
    if (!canAct || !selectedSetId) return;
    const set = table.find(s => s.id === selectedSetId); if (!set) return;
    const combined = [...set.tiles, ...mySelected];
    const check = isValidSet(combined);
    if (!check.valid) { setMessage(`❌ Can't add — ${check.reason}`); return; }
    if (!me.hasMelded) { setMessage('❌ You must make your 30+ initial meld first. Play a new set, not add to table.'); return; }
    setTable(prev => prev.map(s => s.id === selectedSetId ? { ...s, tiles: combined } : s));
    setPlayers(prev => prev.map(pl => pl.id === currentTurn ? { ...pl, rack: pl.rack.filter(t => !selectedTiles.includes(t.id)) } : pl));
    addMove(currentTurn, `Added ${mySelected.length} tile(s) to a ${check.reason}`);
    setMessage(`✅ Added to set — now ${check.reason}.`);
    setSelectedTiles([]); setSelectedSetId(null); setHasPlayedThisTurn(true);
    if (me.rack.length - mySelected.length === 0) endGame(currentTurn);
  };

  const splitSet = () => {
    if (!canAct || !selectedSetId) return;
    const set = table.find(s => s.id === selectedSetId); if (!set) return;
    if (set.tiles.length < 6) { setMessage('❌ Need 6+ tiles in a set to split it.'); return; }
    const half = Math.ceil(set.tiles.length / 2);
    const a = set.tiles.slice(0, half); const b = set.tiles.slice(half);
    if (!isValidSet(a).valid || !isValidSet(b).valid) { setMessage('❌ This split would make invalid sets.'); return; }
    setTable(prev => prev.map(s => s.id === selectedSetId ? { ...s, tiles: a } : s).concat([{ id: `set-${Date.now()}-b`, tiles: b, owner: currentTurn }]));
    addMove(currentTurn, `Split a set into 2 sets`);
    setMessage('✅ Split into 2 valid sets.');
    setSelectedSetId(null); setHasPlayedThisTurn(true);
  };

  const drawTile = () => {
    if (!canAct) return;
    if (hasPlayedThisTurn) { setMessage('❌ You already played this turn. End Turn instead.'); return; }
    if (pool.length === 0) { setMessage('Pool is empty — pass turn.'); endTurn(); return; }
    const [drawn, ...rest] = pool;
    setPool(rest);
    setPlayers(prev => prev.map(pl => pl.id === currentTurn ? { ...pl, rack: [...pl.rack, drawn] } : pl));
    addMove(currentTurn, `Drew a tile (cannot play it this turn)`);
    setMessage(`🃏 ${me.name} drew a tile. Turn ends.`);
    setHasDrawnThisTurn(true);
    setTimeout(() => endTurn(), 800);
  };

  const endTurn = () => {
    for (const s of table) { if (!isValidSet(s.tiles).valid) { setMessage(`❌ Table has an invalid set — fix it before ending turn.`); return; } }
    const next = (currentTurn + 1) % players.length;
    setCurrentTurn(next); setSelectedTiles([]); setSelectedSetId(null);
    setHasDrawnThisTurn(false); setHasPlayedThisTurn(false);
    if (gameMode === 'passplay') {
      // PASS & PLAY: hide rack, show pass screen for next player
      setPassScreen(true); setRevealed(false);
      setMessage(`📱 Pass the phone to ${players[next]?.name}. Tap "I'm ${players[next]?.name}" to reveal their rack.`);
    } else {
      setMessage(next === 0 ? 'Your turn!' : `${players[next]?.name} is thinking...`);
      if (next !== 0 && winner === null) setTimeout(() => botTurn(next), 1200);
    }
  };

  const botTurn = (botId: number) => {
    setPlayers(prevPlayers => {
      const bot = prevPlayers[botId]; if (!bot || bot.rack.length === 0) return prevPlayers;
      const rack = [...bot.rack]; let found: Tile[] | null = null;
      for (const c of COLORS) {
        const ofColor = rack.filter(t => t.color === c && !t.isJoker).sort((a, b) => a.num - b.num);
        for (let i = 0; i <= ofColor.length - 3; i++) { if (ofColor[i + 2].num === ofColor[i].num + 2 && ofColor[i + 1].num === ofColor[i].num + 1) { found = ofColor.slice(i, i + 3); break; } }
        if (found) break;
      }
      if (!found) { for (let num = 1; num <= 13; num++) { const g = rack.filter(t => t.num === num && !t.isJoker); const uniq = Array.from(new Map(g.map(t => [t.color, t])).values()); if (uniq.length >= 3) { found = uniq.slice(0, 3); break; } } }
      const pts = found ? found.reduce((s, t) => s + t.num, 0) : 0;
      if (found && (!bot.hasMelded ? pts >= 30 : true)) {
        setTable(prev => [...prev, { id: `set-${Date.now()}-${botId}`, tiles: found!, owner: botId }]);
        addMove(botId, `Played ${found!.map(t => `${t.num}`).join(' ')} (${pts} pts)`);
        setMessage(`${bot.name} played a set (${pts} pts).`);
        const newRack = bot.rack.filter(t => !found!.some(f => f.id === t.id));
        if (newRack.length === 0) { setTimeout(() => endGame(botId), 300); return prevPlayers; }
        const updated = prevPlayers.map(p => p.id === botId ? { ...p, rack: newRack, hasMelded: true } : p);
        setTimeout(() => { setCurrentTurn((botId + 1) % prevPlayers.length); if ((botId + 1) % prevPlayers.length !== 0) setTimeout(() => botTurn((botId + 1) % prevPlayers.length), 800); }, 800);
        return updated;
      } else {
        setPool(prevPool => { if (prevPool.length === 0) return prevPool; const [drawn, ...rest] = prevPool; setPlayers(pp => pp.map(p => p.id === botId ? { ...p, rack: [...p.rack, drawn] } : p)); return rest; });
        addMove(botId, `Drew a tile`);
        setMessage(`${bot.name} drew a tile.`);
        setTimeout(() => { const nxt = (botId + 1) % prevPlayers.length; setCurrentTurn(nxt); if (nxt !== 0) setTimeout(() => botTurn(nxt), 800); }, 800);
        return prevPlayers;
      }
    });
  };

  const endGame = (winnerId: number) => {
    const loserSum = players.filter(p => p.id !== winnerId).reduce((s, p) => s + p.rack.reduce((a, t) => a + tilePoints(t), 0), 0);
    setPlayers(prev => prev.map(p => p.id === winnerId ? { ...p, score: p.score + loserSum } : { ...p, score: p.score - p.rack.reduce((a, t) => a + tilePoints(t), 0) }));
    setWinner(winnerId); setMessage(`🎉 RUMMIKUB! ${players[winnerId]?.name} wins! +${loserSum} points.`); addMove(winnerId, `🏆 RUMMIKUB! Won +${loserSum} pts`);
  };

  const popupPlayer = popupPlayerId !== null ? players[popupPlayerId] : null;
  // In Pass & Play, popup only shows YOUR OWN rack face-up if it's your turn + revealed. Others always face-down.
  const canSeePopupRack = popupPlayer ? (gameMode === 'solo' ? popupPlayer.id === 0 : (popupPlayer.id === currentTurn && revealed && !passScreen)) : false;

  // --- SETUP SCREEN ---
  if (showSetup) {
    return (
      <div className="w-full max-w-2xl mx-auto text-white rounded-3xl p-4 sm:p-5" style={{ background: '#0A1A3A' }}>
        <div className="flex items-center gap-2 mb-3">
          {onBack && <button onClick={onBack} className="w-10 h-10 rounded-full flex items-center justify-center text-xl" style={{ background: '#0B0F19', border: '2px solid #00C2A8' }}>←</button>}
          <div><div className="font-black text-2xl">🎲 PacinKub Setup</div><div className="text-[11px] opacity-60">Choose players + mode</div></div>
        </div>
        <div className="bg-black/30 rounded-2xl p-3 mb-3">
          <div className="font-black text-sm mb-2">How many players?</div>
          <div className="grid grid-cols-3 gap-2">
            {([2, 3, 4] as const).map(n => <button key={n} onClick={() => setPlayerCount(n)} className="py-3 rounded-xl font-black text-lg" style={{ background: playerCount === n ? '#FF7A00' : '#222', color: playerCount === n ? '#000' : '#fff' }}>{n} Players</button>)}
          </div>
        </div>
        <div className="bg-black/30 rounded-2xl p-3 mb-3">
          <div className="font-black text-sm mb-2">Game Mode</div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setGameMode('solo')} className="py-3 rounded-xl font-black text-sm" style={{ background: gameMode === 'solo' ? '#00C2A8' : '#222', color: gameMode === 'solo' ? '#000' : '#fff' }}>🤖 Solo vs Bots<br /><span className="text-[11px] font-normal">You vs computer</span></button>
            <button onClick={() => setGameMode('passplay')} className="py-3 rounded-xl font-black text-sm" style={{ background: gameMode === 'passplay' ? '#FF7A00' : '#222', color: gameMode === 'passplay' ? '#000' : '#fff' }}>📱 Pass & Play<br /><span className="text-[11px] font-normal">Friends, one phone</span></button>
          </div>
          <p className="text-[11px] opacity-60 mt-2">{gameMode === 'solo' ? 'You play, bots play for others. Your rack always visible.' : 'All players are human. Rack hides between turns. Pass phone to next player.'}</p>
        </div>
        <div className="bg-black/30 rounded-2xl p-3 mb-3">
          <div className="font-black text-sm mb-2">Player Names — tap to edit</div>
          <div className="flex flex-col gap-2">
            {Array.from({ length: playerCount }, (_, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span className="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm shrink-0" style={{ background: i === 0 ? '#FF7A00' : '#222', color: i === 0 ? '#000' : '#fff' }}>{i + 1}</span>
                <input value={playerNames[i]} onChange={e => setPlayerNames(prev => prev.map((n, j) => j === i ? e.target.value : n))} className="flex-1 px-3 py-2.5 rounded-xl bg-black/40 text-sm font-bold outline-none" style={{ border: '1px solid rgba(255,255,255,.15)' }} placeholder={`Player ${i + 1}`} />
                {i > 0 && <button onClick={() => setPlayerNames(prev => prev.map((n, j) => j === i ? NAME_POOL[(i + 1) % NAME_POOL.length] : n))} className="px-2 py-2 rounded-lg bg-white/10 text-[11px]">🎲</button>}
              </div>
            ))}
          </div>
        </div>
        <button onClick={startGame} className="w-full py-4 rounded-2xl font-black text-lg" style={{ background: '#FF7A00', color: '#000' }}>▶ Start Game — {playerCount} Players • {gameMode === 'solo' ? 'Solo vs Bots' : 'Pass & Play'}</button>
        <details className="mt-3 bg-black/30 rounded-2xl p-3"><summary className="font-black text-[13px] cursor-pointer">📖 Rules — Tap to open</summary><div className="text-[12px] leading-relaxed mt-2 space-y-1 opacity-90"><p><b>Goal:</b> First to empty rack.</p><p><b>Sets:</b> Group = 3-4 same number, diff colors. Run = 3+ consecutive, same color.</p><p><b>First Meld:</b> 30+ points from your rack only.</p><p><b>Joker:</b> Any tile, 30 pts.</p><p><b>Draw:</b> Can't play? Draw 1, turn ends.</p><p><b>Win:</b> RUMMIKUB! Winner + losers' tiles, losers - own tiles.</p></div></details>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto text-white rounded-3xl p-3 sm:p-4" style={{ background: '#0A1A3A' }}>
      <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          {onBack && <button onClick={onBack} className="w-10 h-10 rounded-full flex items-center justify-center text-xl" style={{ background: '#0B0F19', border: '2px solid #00C2A8' }}>←</button>}
          <div><div className="font-black text-2xl">🎲 PacinKub</div><div className="text-[11px] opacity-60">{playerCount} Players • {gameMode === 'solo' ? 'Solo vs Bots' : 'Pass & Play'} • First to empty rack</div></div>
        </div>
        <div className="flex gap-2 items-center flex-wrap">
          <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10">Pool: {pool.length}</span>
          <span className="px-3 py-1.5 rounded-xl text-xs font-bold" style={{ background: canAct ? '#4CAF50' : '#222', color: canAct ? '#000' : '#fff' }}>{canAct ? `${players[currentTurn]?.name}'s TURN` : winner !== null ? 'GAME OVER' : passScreen ? 'PASS PHONE' : `${players[currentTurn]?.name}'s turn`}</span>
          <button onClick={() => { setShowSetup(true); setWinner(null); }} className="px-3 py-1.5 rounded-xl text-xs font-black bg-white/10">⚙️ Setup</button>
          <button onClick={startGame} className="px-3 py-1.5 rounded-xl text-xs font-black bg-white/10">↺ New Game</button>
        </div>
      </div>

      <div className="bg-black/40 rounded-2xl px-3 py-2 text-[12px] mb-2 text-center">{message}</div>

      {/* PLAYER STRIPS — ALL VISIBLE */}
      <div className={`grid gap-2 mb-2 ${playerCount === 2 ? 'grid-cols-2' : playerCount === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {players.map(p => {
          const isTurn = p.id === currentTurn && winner === null;
          const last = lastMoves.find(m => m.playerId === p.id);
          return <button key={p.id} onClick={() => { setPopupPlayerId(p.id); setPopupTab('rack'); }} className="text-left rounded-2xl p-2.5 active:scale-[0.98]" style={{ background: isTurn ? '#FF7A00' : '#111A2E', color: isTurn ? '#000' : '#fff', border: isTurn ? '2px solid #fff' : '1px solid rgba(255,255,255,.12)' }}><div className="flex justify-between items-center"><span className="font-black text-[14px] truncate">{gameMode === 'passplay' ? `🧑 ${p.name}` : p.id === 0 ? '🧑 You' : `🤖 ${p.name}`}</span><span className="text-[11px] font-black">{p.score} pts</span></div><div className="flex justify-between items-center text-[11px] opacity-80 mt-0.5"><span>{p.rack.length} tiles {p.hasMelded ? '• Melded ✓' : '• Needs 30+'}</span><span>{isTurn ? '● TURN' : ''}</span></div><div className="text-[10px] truncate mt-1 opacity-70">{last ? `Last: ${last.text}` : 'No moves yet'}</div><div className="text-[10px] font-bold mt-1 underline opacity-80">Tap for details ›</div></button>;
        })}
      </div>

      {/* TABLE — ALWAYS VISIBLE */}
      <div className="bg-[#0F2A1A] rounded-3xl p-3 mb-2" style={{ border: '1px solid rgba(255,255,255,.12)' }}>
        <div className="flex justify-between items-center mb-2"><span className="font-black text-[13px]">🃏 TABLE — {table.length} set{table.length !== 1 ? 's' : ''}</span><span className="text-[11px] opacity-60">Tap a set to select it</span></div>
        {table.length === 0 ? <div className="text-center py-8 opacity-50"><div className="text-3xl mb-1">🃏</div><div className="text-sm font-bold">Table is empty</div><div className="text-[11px]">Play your first 30+ meld to start.</div></div> : (
          <div className="flex flex-col gap-2 max-h-[280px] overflow-y-auto pr-1">
            {table.map(set => { const check = isValidSet(set.tiles); const isSel = selectedSetId === set.id; return <button key={set.id} onClick={() => setSelectedSetId(isSel ? null : set.id)} className="text-left rounded-2xl p-2 flex items-center gap-2 flex-wrap" style={{ background: isSel ? '#FF7A00' : '#111A2E', border: isSel ? '2px solid #fff' : '1px solid rgba(255,255,255,.1)' }}><span className="text-[10px] font-black px-2 py-1 rounded-lg bg-black/30 whitespace-nowrap">{players[set.owner]?.name} • {check.valid ? '✓ Valid' : '❌ ' + check.reason}</span><span className="flex gap-1 flex-wrap">{set.tiles.map(t => <span key={t.id} className="w-8 h-10 rounded-md flex items-center justify-center font-black text-[14px] bg-white" style={{ color: t.isJoker ? '#7C5CFF' : COLOR_STYLE[t.color], border: `2px solid ${t.isJoker ? '#7C5CFF' : COLOR_STYLE[t.color]}` }}>{t.isJoker ? '🃏' : t.num}</span>)}</span><span className="text-[10px] opacity-60 ml-auto">{isSel ? 'Selected — Add / Split below' : 'Tap to select'}</span></button>; })}
          </div>
        )}
      </div>

      {/* CURRENT PLAYER RACK — HIDDEN IN PASS & PLAY UNTIL REVEALED */}
      {me && !passScreen && (
        <div className="bg-black/40 rounded-3xl p-3 mb-2" style={{ border: canAct ? '2px solid #4CAF50' : '1px solid rgba(255,255,255,.12)' }}>
          <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
            <span className="font-black text-[13px]">{gameMode === 'passplay' ? `${me.name}'s Rack` : 'Your Rack'} — {me.rack.length} tiles {me.hasMelded ? '• Melded ✓' : '• Need 30+ first meld'}</span>
            <span className="text-[11px] px-2 py-1 rounded-lg bg-white/10">Selected: {mySelected.length} tiles • {selectedPoints} pts • {selectedCheck.valid ? '✓ ' + selectedCheck.reason : selectedCheck.reason}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {me.rack.sort((a, b) => a.color === b.color ? a.num - b.num : a.color.localeCompare(b.color)).map(t => { const sel = selectedTiles.includes(t.id); return <button key={t.id} onClick={() => toggleTile(t.id)} disabled={!canAct} className="w-10 h-12 sm:w-11 sm:h-14 rounded-lg flex items-center justify-center font-black text-[18px] bg-white active:scale-95" style={{ color: t.isJoker ? '#7C5CFF' : COLOR_STYLE[t.color], border: sel ? '3px solid #FF7A00' : `2px solid ${t.isJoker ? '#7C5CFF' : COLOR_STYLE[t.color]}`, transform: sel ? 'translateY(-6px)' : 'none', opacity: !canAct ? 0.7 : 1 }}>{t.isJoker ? '🃏' : t.num}</button>; })}
          </div>
          <div className="text-[10px] opacity-50 mt-1">Tap tiles to select, then play below. Joker = 🃏 counts as 30 for first meld.</div>
        </div>
      )}

      {/* ACTIONS — Hidden when pass screen is showing */}
      {!passScreen && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <button onClick={playNewSet} disabled={!canAct || mySelected.length === 0} className="py-3 rounded-2xl font-black text-sm disabled:opacity-40" style={{ background: '#4CAF50', color: '#000' }}>➕ Play New Set</button>
          <button onClick={addToSet} disabled={!canAct || !selectedSetId || mySelected.length === 0} className="py-3 rounded-2xl font-black text-sm disabled:opacity-40" style={{ background: '#2E7DFF', color: '#fff' }}>🧩 Add to Selected Set</button>
          <button onClick={splitSet} disabled={!canAct || !selectedSetId} className="py-3 rounded-2xl font-black text-sm disabled:opacity-40" style={{ background: '#7C5CFF', color: '#fff' }}>✂️ Split Selected Set</button>
          <button onClick={drawTile} disabled={!canAct || hasPlayedThisTurn} className="py-3 rounded-2xl font-black text-sm disabled:opacity-40" style={{ background: '#FF7A00', color: '#000' }}>🃏 Draw Tile</button>
          <button onClick={endTurn} disabled={!canAct} className="py-3 rounded-2xl font-black text-sm disabled:opacity-40 col-span-2 sm:col-span-1" style={{ background: '#222', color: '#fff' }}>✅ End Turn</button>
        </div>
      )}

      {/* PASS SCREEN — Covers rack + actions, table still visible above */}
      {passScreen && gameMode === 'passplay' && winner === null && (
        <div className="bg-[#0A1A3A] rounded-3xl p-5 text-center mt-2" style={{ border: '2px solid #FF7A00' }}>
          <div className="text-4xl mb-2">📱</div>
          <div className="font-black text-xl">Pass the phone to {players[currentTurn]?.name}</div>
          <p className="text-[12px] opacity-70 mt-1">Everyone else — look away! {players[currentTurn]?.name}'s tiles are hidden until they tap below.</p>
          <div className="flex justify-center gap-2 mt-3 flex-wrap">
            <span className="px-3 py-1.5 rounded-xl bg-white/10 text-[11px]">{players[currentTurn]?.name} • {players[currentTurn]?.rack.length} tiles • {players[currentTurn]?.score} pts</span>
            <span className="px-3 py-1.5 rounded-xl bg-white/10 text-[11px]">Table: {table.length} sets • Pool: {pool.length}</span>
          </div>
          <button onClick={() => { setPassScreen(false); setRevealed(true); }} className="w-full mt-4 py-4 rounded-2xl font-black text-lg" style={{ background: '#FF7A00', color: '#000' }}>I'm {players[currentTurn]?.name} — Show My Rack 👀</button>
          <button onClick={() => setShowSetup(true)} className="mt-2 text-[11px] underline opacity-60">Back to Setup</button>
        </div>
      )}

      {/* POPUP — Bottom sheet */}
      {popupPlayer && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,.4)' }} onClick={() => setPopupPlayerId(null)}>
          <div className="w-full max-w-2xl bg-[#0A1A3A] rounded-t-3xl p-4 max-h-[55vh] overflow-y-auto" onClick={e => e.stopPropagation()} style={{ border: '2px solid #FF7A00' }}>
            <div className="flex justify-between items-center mb-3">
              <div><div className="font-black text-lg">{popupPlayer.name}</div><div className="text-[11px] opacity-60">{popupPlayer.rack.length} tiles • {popupPlayer.score} pts • {popupPlayer.hasMelded ? 'Melded ✓' : 'Needs 30+'} {popupPlayer.id === currentTurn ? '• ● TURN' : ''}</div></div>
              <button onClick={() => setPopupPlayerId(null)} className="w-9 h-9 rounded-full bg-white/10 font-black">✕</button>
            </div>
            <div className="flex gap-2 mb-3">
              <button onClick={() => setPopupTab('rack')} className="flex-1 py-2.5 rounded-xl font-black text-sm" style={{ background: popupTab === 'rack' ? '#FF7A00' : '#222', color: popupTab === 'rack' ? '#000' : '#fff' }}>Rack ({popupPlayer.rack.length})</button>
              <button onClick={() => setPopupTab('moves')} className="flex-1 py-2.5 rounded-xl font-black text-sm" style={{ background: popupTab === 'moves' ? '#FF7A00' : '#222', color: popupTab === 'moves' ? '#000' : '#fff' }}>Moves</button>
            </div>
            {popupTab === 'rack' ? (
              canSeePopupRack ? <div className="flex flex-wrap gap-1.5">{popupPlayer.rack.map(t => <span key={t.id} className="w-10 h-12 rounded-lg flex items-center justify-center font-black text-[18px] bg-white" style={{ color: t.isJoker ? '#7C5CFF' : COLOR_STYLE[t.color], border: `2px solid ${t.isJoker ? '#7C5CFF' : COLOR_STYLE[t.color]}` }}>{t.isJoker ? '🃏' : t.num}</span>)}</div>
              : <div><div className="flex flex-wrap gap-1.5">{popupPlayer.rack.map((_, i) => <span key={i} className="w-10 h-12 rounded-lg flex items-center justify-center text-lg" style={{ background: '#7C5CFF', border: '2px solid #fff' }}>🂠</span>)}</div><p className="text-[11px] opacity-50 mt-2">{gameMode === 'passplay' ? 'Pass & Play: Other players tiles are always face-down.' : "Other players' tiles are face-down. You see count only."}</p></div>
            ) : (
              <div className="flex flex-col gap-1.5">{lastMoves.filter(m => m.playerId === popupPlayer.id).length === 0 ? <p className="text-sm opacity-50 text-center py-4">No moves yet.</p> : lastMoves.filter(m => m.playerId === popupPlayer.id).map((m, i) => <div key={i} className="bg-black/30 rounded-xl px-3 py-2 text-[12px] flex justify-between"><span>{m.text}</span><span className="opacity-50">{m.time}</span></div>)}</div>
            )}
            <button onClick={() => setPopupPlayerId(null)} className="w-full mt-3 py-3 rounded-xl font-black text-sm" style={{ background: '#FF7A00', color: '#000' }}>Close — Back to Table</button>
          </div>
        </div>
      )}

      {winner !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.7)' }}>
          <div className="bg-[#0A1A3A] rounded-3xl p-5 max-w-md w-full text-center" style={{ border: '2px solid #FFD166' }}>
            <div className="text-4xl mb-2">🎉</div><div className="font-black text-2xl">RUMMIKUB!</div><div className="text-sm opacity-80 mt-1">{players[winner]?.name} emptied their rack and wins!</div>
            <div className="flex flex-col gap-1 mt-3">{players.map(p => <div key={p.id} className="bg-black/30 rounded-xl px-3 py-2 flex justify-between text-sm"><span>{p.name}</span><span className="font-black">{p.score} pts</span></div>)}</div>
            <button onClick={() => { setShowSetup(true); setWinner(null); }} className="w-full mt-4 py-3 rounded-xl font-black" style={{ background: '#FF7A00', color: '#000' }}>Play Again — Change Setup</button>
          </div>
        </div>
      )}
    </div>
  );
};
export default PacinKub;
