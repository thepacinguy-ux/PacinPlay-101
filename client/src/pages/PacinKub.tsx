import React, { useMemo, useRef, useState } from "react";

type Diff = "Easy" | "Normal" | "Hard";
type PType = "YOU" | "CPU" | "HUMAN";
type TileColor = "red" | "blue" | "yellow" | "black";
type Tile = { id: number; n: number; color: TileColor; joker?: boolean };
type Player = { id: number; name: string; avatar: string; color: string; type: PType; diff: Diff; score: number };
type Selection = { id: number; source: "rack" | "table"; setIndex?: number };
type Snapshot = { hand: Tile[]; table: Tile[][]; pool: Tile[] };

const TILE_COLORS: TileColor[] = ["red", "blue", "yellow", "black"];
const COLOR_LABELS: Record<TileColor, string> = { red: "Red", blue: "Blue", yellow: "Yellow", black: "Black" };
const COLOR_SHAPES: Record<TileColor, string> = { red: "●", blue: "▲", yellow: "■", black: "★" };
const AVATARS = ["🐲", "🦊", "🐻", "🦁", "🐼", "🦄", "🐸", "👾", "😎", "👑"];
const PLAYER_COLORS = ["#ff7a00", "#20d4ff", "#ffd447", "#ff5964", "#a78bfa", "#66e3a4"];

function makeDeck(): Tile[] {
  let id = 1;
  const deck: Tile[] = [];
  for (let copy = 0; copy < 2; copy += 1) {
    for (const color of TILE_COLORS) for (let n = 1; n <= 13; n += 1) deck.push({ id: id++, n, color });
  }
  deck.push({ id: id++, n: 0, color: "yellow", joker: true }, { id: id++, n: 0, color: "yellow", joker: true });
  return deck.sort(() => Math.random() - 0.5);
}

function labelForTile(tile: Tile) { return tile.joker ? "WILD" : String(tile.n); }
function scoreForTile(tile: Tile) { return tile.joker ? 30 : tile.n; }

function jokerValueForSet(tiles: Tile[]) {
  const normal = tiles.filter((tile) => !tile.joker);
  if (!normal.length) return "wild";
  if (normal.every((tile) => tile.n === normal[0].n)) return String(normal[0].n);
  const values = new Set(normal.map((tile) => tile.n));
  for (let value = 1; value <= 13; value += 1) if (!values.has(value)) return String(value);
  return String(normal[normal.length - 1].n);
}

function isValidSet(tiles: Tile[]) {
  if (tiles.length < 3) return false;
  const jokers = tiles.filter((tile) => tile.joker).length;
  const normal = tiles.filter((tile) => !tile.joker);
  if (!normal.length) return tiles.length >= 3;
  const numbers = normal.map((tile) => tile.n);
  const sameNumber = numbers.every((n) => n === numbers[0]);
  const differentColors = new Set(normal.map((tile) => tile.color)).size === normal.length;
  if (sameNumber && differentColors && tiles.length <= 4) return true;
  const sameColor = normal.every((tile) => tile.color === normal[0].color);
  const sorted = [...numbers].sort((a, b) => a - b);
  if (!sameColor || new Set(sorted).size !== sorted.length) return false;
  let gaps = 0;
  for (let i = 1; i < sorted.length; i += 1) gaps += sorted[i] - sorted[i - 1] - 1;
  return gaps <= jokers && sorted[0] + tiles.length - 1 <= 13;
}

function findHint(hand: Tile[]) {
  for (let i = 0; i < hand.length; i += 1) for (let j = i + 1; j < hand.length; j += 1) for (let k = j + 1; k < hand.length; k += 1) {
    const candidate = [hand[i], hand[j], hand[k]];
    if (isValidSet(candidate)) return candidate.map((tile) => tile.id);
  }
  return [];
}

function TileFace({ tile, selected, compact = false, onClick, onPointerDown, onDragStart, onDrop }: {
  tile: Tile; selected?: boolean; compact?: boolean; onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void; onPointerDown?: () => void; onDragStart?: (event: React.DragEvent) => void; onDrop?: (event: React.DragEvent) => void;
}) {
  return <button
    type="button"
    className={`kub-tile kub-tile-${tile.color}${selected ? " is-selected" : ""}${compact ? " is-compact" : ""}${tile.joker ? " is-joker" : ""}`}
    onClick={onClick}
    onPointerDown={onPointerDown}
    draggable
    onDragStart={onDragStart}
    onDrop={onDrop}
    aria-label={tile.joker ? "Joker tile" : `${COLOR_LABELS[tile.color]} ${tile.n}`}
  >
    {tile.joker ? <><span className="kub-joker-mark" aria-label="Wild smiley tile"><span className="kub-joker-dot kub-joker-dot-red" /><span className="kub-joker-dot kub-joker-dot-blue" /><span className="kub-joker-dot kub-joker-dot-yellow" /><span className="kub-joker-dot kub-joker-dot-black" /><span className="kub-joker-face"><i /><i /><b /></span></span>{selected && <span className="kub-selection-check" aria-hidden="true">✓</span>}</> : <><span className="kub-tile-number">{labelForTile(tile)}</span><span className="kub-tile-shape" aria-hidden="true">{COLOR_SHAPES[tile.color]}</span>{selected && <span className="kub-selection-check" aria-hidden="true">✓</span>}</>}
  </button>;
}

export default function PacinKub() {
  const [started, setStarted] = useState(false);
  const [playerCount, setPlayerCount] = useState<2 | 4>(4);
  const [players, setPlayers] = useState<Player[]>([
    { id: 0, name: "You", avatar: "🐲", color: "#ff7a00", type: "YOU", diff: "Normal", score: 0 },
    { id: 1, name: "Rygan", avatar: "🐲", color: "#20d4ff", type: "CPU", diff: "Normal", score: 0 },
    { id: 2, name: "Milo", avatar: "🦊", color: "#ffd447", type: "CPU", diff: "Easy", score: 0 },
    { id: 3, name: "Zara", avatar: "🦁", color: "#ff5964", type: "CPU", diff: "Hard", score: 0 },
  ]);
  const [hands, setHands] = useState<Tile[][]>([[], [], [], []]);
  const [tableSets, setTableSets] = useState<Tile[][]>([]);
  const [pool, setPool] = useState<Tile[]>([]);
  const [turn, setTurn] = useState(0);
  const [selected, setSelected] = useState<Selection[]>([]);
  const [sortMode, setSortMode] = useState<"number" | "color">("number");
  const [message, setMessage] = useState("Start a game, then tap a tile and tap a table row to place it.");
  const [openSetup, setOpenSetup] = useState(true);
  const [openPlayers, setOpenPlayers] = useState(false);
  const [showScores, setShowScores] = useState(false);
  const [opened, setOpened] = useState(false);
  const [turnStartRack, setTurnStartRack] = useState<number[]>([]);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [invalidSets, setInvalidSets] = useState<number[]>([]);
  const [hintIds, setHintIds] = useState<number[]>([]);
  const [hintUses, setHintUses] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);
  const [jokerNotice, setJokerNotice] = useState<{ setIndex: number; value: string } | null>(null);
  const pointerDrag = useRef<Selection[]>([]);

  const activePlayers = useMemo(() => players.slice(0, playerCount), [players, playerCount]);
  const myHand = hands[0] || [];
  const sortedHand = useMemo(() => [...myHand].sort((a, b) => sortMode === "number" ? a.n - b.n || a.color.localeCompare(b.color) : a.color.localeCompare(b.color) || a.n - b.n), [myHand, sortMode]);
  const openingTotal = tableSets.flat().filter((tile) => turnStartRack.includes(tile.id)).reduce((sum, tile) => sum + scoreForTile(tile), 0);
  const allTableValid = tableSets.length > 0 && tableSets.every(isValidSet);

  const startTurnSnapshot = (hand = hands[0], table = tableSets, bag = pool) => {
    setSnapshot({ hand: [...hand], table: table.map((set) => [...set]), pool: [...bag] });
    setTurnStartRack(hand.map((tile) => tile.id));
    setInvalidSets([]);
    setHintIds([]);
    setSelected([]);
  };

  const startGame = () => {
    const deck = makeDeck();
    const nextHands: Tile[][] = [];
    for (let i = 0; i < playerCount; i += 1) nextHands.push(deck.splice(0, 14));
    while (nextHands.length < 4) nextHands.push([]);
    setHands(nextHands); setPool(deck); setTableSets([]); setStarted(true); setOpened(false); setTurn(0); setWinner(null); setHintUses(0); setMessage(`Your turn. Build an opening meld worth 30+ points, or draw a tile.`);
    startTurnSnapshot(nextHands[0], [], deck);
    setOpenSetup(false);
  };

  const updatePlayer = (id: number, patch: Partial<Player>) => setPlayers((current) => current.map((player) => player.id === id ? { ...player, ...patch } : player));

  const removeFromSource = (selection: Selection, tileId: number) => {
    if (selection.source === "rack") {
      setHands((current) => current.map((hand, index) => index === 0 ? hand.filter((tile) => tile.id !== tileId) : hand));
      return;
    }
    setTableSets((current) => current.map((set, index) => index === selection.setIndex ? set.filter((tile) => tile.id !== tileId) : set).filter((set) => set.length > 0));
  };

  const tilesForSelection = (selectionList: Selection[]) => selectionList.map((selection) => selection.source === "rack" ? myHand.find((tile) => tile.id === selection.id) : tableSets[selection.setIndex ?? -1]?.find((tile) => tile.id === selection.id)).filter((tile): tile is Tile => Boolean(tile));
  const selectedTiles = useMemo(() => tilesForSelection(selected), [selected, myHand, tableSets]);
  const selectedRackPoints = selectedTiles.reduce((sum, tile, index) => sum + (selected[index]?.source === "rack" ? scoreForTile(tile) : 0), 0);
  const selectedPreviewLabel = selectedTiles.map((tile) => tile.joker ? "Wild" : `${tile.n} ${COLOR_LABELS[tile.color]}`).join(", ");
  const selectedPreviewNumbers = selectedTiles.map((tile) => tile.joker ? "★" : tile.n).join("-");
  const selectedPreviewValid = selectedTiles.length >= 3 && isValidSet(selectedTiles);
  const toggleSelection = (next: Selection) => {
    setSelected((current) => current.some((item) => item.id === next.id && item.source === next.source && item.setIndex === next.setIndex)
      ? current.filter((item) => !(item.id === next.id && item.source === next.source && item.setIndex === next.setIndex))
      : [...current, next]);
  };
  const prepareDrag = (selection: Selection) => {
    pointerDrag.current = selected.some((item) => item.id === selection.id && item.source === selection.source && item.setIndex === selection.setIndex) ? selected : [selection];
  };
  const beginDrag = (selection: Selection) => {
    const group = selected.some((item) => item.id === selection.id && item.source === selection.source && item.setIndex === selection.setIndex) ? selected : [selection];
    pointerDrag.current = group;
    setSelected(group);
  };
  const placeSelection = (targetSetIndex?: number, selectionOverride?: Selection[]) => {
    const activeSelection = selectionOverride ?? selected;
    const moving = tilesForSelection(activeSelection);
    if (!activeSelection.length || !moving.length) return;
    if (activeSelection.some((item) => item.source === "rack")) {
      setHands((current) => current.map((hand, index) => index === 0 ? hand.filter((tile) => !activeSelection.some((item) => item.source === "rack" && item.id === tile.id)) : hand));
    }
    setTableSets((current) => {
      const next = current.map((set, index) => {
        const removed = set.filter((tile) => !activeSelection.some((item) => item.source === "table" && item.setIndex === index && item.id === tile.id));
        return targetSetIndex === index ? [...removed, ...moving] : removed;
      }).filter((set) => set.length > 0);
      return targetSetIndex === undefined || targetSetIndex >= current.length ? [...next, moving] : next;
    });
    const joker = moving.find((tile) => tile.joker);
    if (joker) {
      const nextSetIndex = targetSetIndex === undefined ? tableSets.length : targetSetIndex;
      const notice = { setIndex: nextSetIndex, value: jokerValueForSet(moving) };
      setJokerNotice(notice);
      window.setTimeout(() => setJokerNotice((current) => current?.setIndex === notice.setIndex ? null : current), 2000);
    }
    setSelected([]); pointerDrag.current = [];
    setMessage(`${moving.length} tile${moving.length === 1 ? "" : "s"} moved together. ${moving.length >= 3 && isValidSet(moving) ? "VALID SET ✓" : "Sets may be temporarily invalid while you edit."}`);
  };
  const returnSelectedToRack = (selectionOverride?: Selection[]) => {
    const activeSelection = selectionOverride ?? selected;
    if (!activeSelection.length) return;
    const moving = tilesForSelection(activeSelection);
    if (!moving.length) return;
    setTableSets((current) => current.map((set, index) => set.filter((tile) => !activeSelection.some((item) => item.source === "table" && item.setIndex === index && item.id === tile.id))).filter((set) => set.length > 0));
    setHands((current) => [[...current[0], ...moving], ...current.slice(1)]);
    setSelected([]); pointerDrag.current = [];
    setMessage(moving.some((tile) => tile.joker) ? "😊 JOKER TAKEN!" : `${moving.length} tile${moving.length === 1 ? "" : "s"} returned to your rack.`);
  };
  const clearSelection = () => { setSelected([]); pointerDrag.current = []; };
  const isSelectionActive = (id: number, source: Selection["source"], setIndex?: number) => selected.some((item) => item.id === id && item.source === source && item.setIndex === setIndex);
  const selectedKind = selectedPreviewValid ? (selectedTiles.filter((tile) => !tile.joker).every((tile) => tile.n === selectedTiles.find((item) => !item.joker)?.n) ? "VALID GROUP ✓" : "VALID RUN ✓") : "NOT A SET ✗";
  const selectRackTile = (tile: Tile) => toggleSelection({ id: tile.id, source: "rack" });
  const selectTableTile = (tile: Tile, setIndex: number) => toggleSelection({ id: tile.id, source: "table", setIndex });

  const drawTile = () => {
    if (!started || turn !== 0) return;
    if (!pool.length) return setMessage("Draw pile is empty. Finish the table to score the lowest rack.");
    const [drawn, ...rest] = pool;
    setHands((current) => [[...current[0], drawn], ...current.slice(1)]);
    setPool(rest); setSelected([]); setMessage(`Drew ${labelForTile(drawn)}. Turn passes to the next player.`); advanceTurn();
  };

  const restoreTable = () => {
    if (!snapshot) return;
    setHands((current) => [snapshot.hand, ...current.slice(1)]); setTableSets(snapshot.table); setPool(snapshot.pool); setSelected([]); setInvalidSets([]); setMessage("Turn restored. Your rack and table are back to the start of this turn.");
  };

  const finishTurn = () => {
    if (!started || turn !== 0) return;
    const bad = tableSets.map((set, index) => isValidSet(set) ? -1 : index).filter((index) => index >= 0);
    if (bad.length) { setInvalidSets(bad); setMessage(`Fix ${bad.length === 1 ? "the highlighted row" : "the highlighted rows"} before finishing. Every set needs 3+ valid tiles.`); return; }
    if (!opened && openingTotal < 30) { setMessage(`Opening meld is ${openingTotal} / 30. Add ${30 - openingTotal} more points from your rack.`); return; }
    setOpened(true); setInvalidSets([]);
    if (hands[0].length === 0) { setWinner("You emptied your rack"); return; }
    setMessage("Valid table ✓ Turn complete. Opponents are thinking…"); advanceTurn();
  };

  const cpuPlay = (playerIndex: number) => {
    setHands((currentHands) => {
      const hand = [...(currentHands[playerIndex] || [])];
      const hint = findHint(hand);
      if (hint.length) {
        const chosen = hand.filter((tile) => hint.includes(tile.id));
        setTableSets((currentSets) => [...currentSets, chosen]);
        const ids = new Set(hint);
        const next = currentHands.map((current, index) => index === playerIndex ? current.filter((tile) => !ids.has(tile.id)) : current);
        setPlayers((currentPlayers) => currentPlayers.map((player) => player.id === playerIndex ? { ...player, score: player.score + chosen.length } : player));
        return next;
      }
      if (!pool.length) return currentHands;
      const [drawn, ...rest] = pool;
      setPool(rest);
      return currentHands.map((current, index) => index === playerIndex ? [...current, drawn] : current);
    });
    setTurn(0); setMessage("Your turn. Tap a tile, then tap a table row, or draw.");
    setTimeout(() => startTurnSnapshot(), 20);
  };

  const advanceTurn = () => {
    setSelected([]);
    const next = (turn + 1) % playerCount;
    setTurn(next);
    if (next === 0) { setTimeout(() => startTurnSnapshot(), 20); return; }
    setMessage(`${activePlayers[next]?.name || "Opponent"} is thinking…`);
    window.setTimeout(() => cpuPlay(next), 900);
  };

  const showHint = () => {
    if (hintUses >= 3) return setMessage("You have used all 3 hints this game.");
    const ids = findHint(myHand);
    setHintUses((count) => count + 1); setHintIds(ids); setMessage(ids.length ? "Hint: the highlighted tiles make a valid set." : "No simple 3-tile set found. Draw or rearrange the table.");
  };

  const showExample = () => {
    setTableSets([[{ id: 8001, n: 7, color: "red" }, { id: 8002, n: 7, color: "blue" }, { id: 8003, n: 7, color: "black" }], [{ id: 8010, n: 2, color: "yellow" }, { id: 8011, n: 3, color: "yellow" }, { id: 8012, n: 4, color: "yellow" }]]);
    setMessage("Example loaded: Group 7-7-7 and Run 2-3-4. Start a game to play with your own rack.");
  };

  const reset = () => { setHands([[], [], [], []]); setTableSets([]); setPool([]); setStarted(false); setWinner(null); setSelected([]); setMessage("Table reset. Choose players and start a new game."); setOpenSetup(true); };

  return <main className="pacin-kub-page">
    <style>{PACINKUB_CSS}</style>
    <header className="kub-header">
      <a className="kub-hub-link" href="/" aria-label="Back to Hub">← Hub</a>
      <div className="kub-title"><span>PACINKUB</span><strong>TABLE ARENA</strong></div>
      <div className="kub-header-actions"><button type="button" onClick={() => setShowScores((open) => !open)}>{showScores ? "Hide" : "Scores"}</button><button type="button" onClick={reset}>Reset</button></div>
    </header>

    <section className="kub-status"><span className={turn === 0 && started ? "is-your-turn" : ""}>{started && turn === 0 ? "YOUR TURN" : started ? `${activePlayers[turn]?.name || "AI"} TURN` : "READY"}</span><b>{message}</b><span>DRAW PILE: {pool.length || (started ? 78 : "—")} · YOUR RACK: {myHand.length || (started ? 14 : "—")}</span></section>

    <section className="kub-opponent-strip" aria-label="Opponents">
      {activePlayers.slice(1).map((player, index) => <div className={`kub-opponent-card ${turn === index + 1 && started ? "is-active" : ""}`} key={player.id}><div className="kub-avatar">{player.avatar}<small>{player.diff}</small></div><div><strong>{player.name}</strong><span>{hands[index + 1]?.length ?? (started ? 14 : "—")} tiles</span></div><div className="kub-mini-rack">{Array.from({ length: Math.min(7, hands[index + 1]?.length ?? 7) }).map((_, i) => <i key={i} />)}</div></div>)}
    </section>

    <Section title={`GAME SETUP · ${playerCount} PLAYERS`} open={openSetup} setOpen={setOpenSetup}>
      <div className="kub-choice-row"><button className={playerCount === 2 ? "is-active" : ""} onClick={() => setPlayerCount(2)}>2 PLAYERS</button><button className={playerCount === 4 ? "is-active" : ""} onClick={() => setPlayerCount(4)}>4 PLAYERS</button></div>
      <button className="kub-primary-button" onClick={startGame}>{started ? "RESTART GAME" : "START GAME"} · {playerCount} PLAYERS</button>
      <p className="kub-helper">106 tiles · 14 tiles dealt each · build groups or same-colour runs · first rack empty wins.</p>
    </Section>

    <Section title="PLAYERS · OPPONENT SETTINGS" open={openPlayers} setOpen={setOpenPlayers}>
      <div className="kub-player-editor">{activePlayers.map((player, index) => <div className="kub-player-edit" key={player.id}><span className="kub-edit-avatar">{player.avatar}</span><div><strong>{index === 0 ? "YOU" : `PLAYER ${index + 1}`}</strong><input value={player.name} onChange={(event) => updatePlayer(player.id, { name: event.target.value })} aria-label={`Name for ${player.name}`} /></div>{index > 0 && <select value={player.diff} onChange={(event) => updatePlayer(player.id, { diff: event.target.value as Diff })}><option>Easy</option><option>Normal</option><option>Hard</option></select>}</div>)}</div>
    </Section>

    <section className="kub-table-shell" onClick={() => selected.length > 0 && clearSelection()}>
      <div className="kub-table-heading"><div><span>TABLE</span><strong>Build your sets</strong></div><div className="kub-table-stats"><b>{tableSets.length}</b> SETS <b>{pool.length || (started ? 78 : "—")}</b> DRAW</div></div>
      {!tableSets.length ? <div className="kub-empty-table" onClick={(event) => { event.stopPropagation(); clearSelection(); }}><strong>Your table is empty</strong><span>Play 30+ to open · then build runs and groups.</span><button type="button" onClick={showExample}>SHOW EXAMPLE</button></div> : <div className="kub-set-list">
        {tableSets.map((set, setIndex) => <div key={`${setIndex}-${set.map((tile) => tile.id).join("-")}`} className={`kub-set-row ${invalidSets.includes(setIndex) ? "is-invalid" : ""}`} onClick={(event) => { event.stopPropagation(); if (selected.length) placeSelection(setIndex); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); event.stopPropagation(); if (pointerDrag.current.length) placeSelection(setIndex, pointerDrag.current); }}><span className="kub-set-label">{isValidSet(set) ? "VALID" : "EDIT"}<small>ROW {setIndex + 1}</small></span><div><div className="kub-set-tiles">{set.map((tile) => <TileFace key={tile.id} tile={tile} compact selected={isSelectionActive(tile.id, "table", setIndex) || hintIds.includes(tile.id)} onClick={(event) => { event.stopPropagation(); selectTableTile(tile, setIndex); }} onPointerDown={() => prepareDrag({ id: tile.id, source: "table", setIndex })} onDragStart={() => beginDrag({ id: tile.id, source: "table", setIndex })} />)}</div>{set.some((tile) => tile.joker) && <span className="kub-joker-badge">{jokerNotice?.setIndex === setIndex ? `😊 = ${jokerNotice.value}` : "😊"}</span>}</div>{invalidSets.includes(setIndex) && <span className="kub-invalid-note">✕ Fix this row</span>}</div>)}
        <button type="button" className="kub-drop-row" onClick={(event) => { event.stopPropagation(); placeSelection(); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); event.stopPropagation(); if (pointerDrag.current.length) placeSelection(undefined, pointerDrag.current); }}>+ DROP SELECTED TILES HERE · NEW SET</button>
      </div>}
    </section>

    <section className="kub-rack-panel" onClick={(event) => { if (event.target === event.currentTarget && selected.length) clearSelection(); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (pointerDrag.current.some((item) => item.source === "table")) { returnSelectedToRack(pointerDrag.current); } }}>
      <div className="kub-rack-heading"><div><span>YOUR RACK</span><strong>{myHand.length || (started ? 14 : 0)} TILES · {selected.length ? `${selected.length} TILES SELECTED` : "TAP TILES TO SELECT"}</strong><small className={openingTotal >= 30 ? "is-open" : ""}>OPENING: {openingTotal} / 30</small></div><div className="kub-rack-tools"><button type="button" onClick={() => setSortMode("color")} className={sortMode === "color" ? "is-active" : ""}>SORT BY COLOUR</button><button type="button" onClick={() => setSortMode("number")} className={sortMode === "number" ? "is-active" : ""}>SORT BY NUMBER</button><button type="button" onClick={showHint}>HINT {hintUses}/3</button></div></div>
      {selected.length > 0 && <div className={`kub-selection-preview ${selectedPreviewValid ? "is-valid" : "is-invalid"}`}><strong>{selectedPreviewNumbers} = {selectedKind}</strong><span>Selected: {selectedPreviewLabel} · {selectedRackPoints} pts / Opening: {openingTotal + selectedRackPoints} / 30 {openingTotal + selectedRackPoints >= 30 ? "✓" : ""}</span></div>}
      <div className="kub-rack-scroll">{started ? sortedHand.map((tile) => <TileFace key={tile.id} tile={tile} selected={isSelectionActive(tile.id, "rack") || hintIds.includes(tile.id)} onClick={(event) => { event.stopPropagation(); selectRackTile(tile); }} onPointerDown={() => prepareDrag({ id: tile.id, source: "rack" })} onDragStart={() => beginDrag({ id: tile.id, source: "rack" })} />) : <span className="kub-rack-empty">Start a game to deal your 14 tiles.</span>}</div>
      {selected.length > 0 && <div className="kub-selection-bar"><span>Selected: <b>{selectedPreviewLabel}</b></span><button type="button" onClick={() => placeSelection()}>NEW SET</button><button type="button" onClick={() => returnSelectedToRack()}>RETURN TO RACK</button><button type="button" onClick={clearSelection}>CLEAR SELECTION</button></div>}
    </section>

    <nav className="kub-action-bar" aria-label="PacinKub controls"><button type="button" onClick={drawTile} disabled={!started || turn !== 0}>DRAW</button><button type="button" onClick={restoreTable} disabled={!started}>UNDO / RESTORE</button><button type="button" onClick={finishTurn} disabled={!started || turn !== 0} className={allTableValid && openingTotal >= 30 ? "is-ready" : ""}>FINISH TURN</button></nav>

    {showScores && <div className="kub-score-overlay" onClick={() => setShowScores(false)}><aside className="kub-score-panel" onClick={(event) => event.stopPropagation()}><button type="button" className="kub-close" onClick={() => setShowScores(false)}>×</button><h2>SCORES & RACKS</h2>{activePlayers.map((player, index) => <div className={`kub-score-row ${turn === index && started ? "is-turn" : ""}`} key={player.id}><span>{player.avatar}</span><strong>{player.name}</strong><small>{hands[index]?.length ?? 14} tiles · {player.score} pts</small></div>)}<p>Opening meld: <b>{openingTotal} / 30</b></p><p>Sets on table: <b>{tableSets.length}</b></p></aside></div>}
    {winner && <div className="kub-win-overlay"><div><span>ROUND COMPLETE</span><h2>{winner}!</h2><p>Other racks score against the winner. Start another table when ready.</p><button type="button" onClick={startGame}>PLAY AGAIN</button></div></div>}
  </main>;
}

function Section({ title, open, setOpen, children }: { title: string; open: boolean; setOpen: (value: boolean) => void; children: React.ReactNode }) {
  return <section className={`kub-section ${open ? "is-open" : ""}`}><button type="button" className="kub-section-toggle" onClick={() => setOpen(!open)}><span>{title}</span><b>{open ? "−" : "+"}</b></button>{open && <div className="kub-section-body">{children}</div>}</section>;
}

const PACINKUB_CSS = `
 body:has(.pacin-kub-page) .operator-guide,body:has(.pacin-kub-page) .p-global-dock,body:has(.pacin-kub-page) .p-global-menu-backdrop{display:none!important}
 .pacin-kub-page{--felt:#1a4d9e;--felt-deep:#0f3a7a;--ink:#eff7ff;--muted:#b7d1ec;--orange:#ff9f1c;--cyan:#27d7ff;min-height:100vh;padding:0 12px 138px;background:linear-gradient(145deg,#1a4d9e 0%,#154489 48%,#0f3a7a 100%);color:var(--ink);font-family:inherit;box-sizing:border-box}.pacin-kub-page *{box-sizing:border-box}.kub-header{position:sticky;top:0;z-index:20;display:grid;grid-template-columns:88px 1fr 118px;align-items:center;gap:8px;min-height:62px;padding:9px 4px;background:linear-gradient(180deg,#0c376e,#082756);border-bottom:1px solid rgba(167,220,255,.24);box-shadow:0 8px 25px rgba(0,0,0,.22)}.kub-hub-link,.kub-header-actions button{border:1px solid rgba(182,223,255,.35);border-radius:10px;background:rgba(255,255,255,.08);color:#fff;padding:10px 8px;font-weight:900;text-align:center;text-decoration:none;font-size:11px}.kub-header-actions{display:flex;gap:5px;justify-content:flex-end}.kub-header-actions button{font:inherit;cursor:pointer}.kub-title{text-align:center;line-height:1}.kub-title span{display:block;color:var(--cyan);font-size:11px;letter-spacing:3px;font-weight:1000}.kub-title strong{display:block;margin-top:5px;font-size:17px;letter-spacing:1px}.kub-status{display:grid;grid-template-columns:auto 1fr auto;gap:9px;align-items:center;margin:10px auto 8px;max-width:920px;padding:8px 10px;border:1px solid rgba(168,218,255,.26);border-radius:12px;background:rgba(4,22,53,.7);font-size:10px}.kub-status span:first-child{color:var(--orange);font-weight:1000;letter-spacing:1px}.kub-status span.is-your-turn{color:#76f5ae}.kub-status b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px}.kub-status span:last-child{color:var(--muted);white-space:nowrap}.kub-opponent-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;max-width:920px;margin:0 auto 10px} .kub-opponent-card{display:grid;grid-template-columns:30px minmax(0,1fr);gap:7px;align-items:center;min-height:49px;padding:7px;border-radius:12px;background:linear-gradient(145deg,rgba(28,94,161,.95),rgba(8,38,82,.95));border:1px solid rgba(174,220,255,.22);box-shadow:0 6px 12px rgba(0,0,0,.16)}.kub-opponent-card.is-active{border-color:var(--orange);box-shadow:0 0 0 2px rgba(255,159,28,.2)}.kub-avatar{font-size:24px;text-align:center}.kub-avatar small{display:block;color:var(--muted);font-size:7px;text-transform:uppercase}.kub-opponent-card strong,.kub-opponent-card span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kub-opponent-card strong{font-size:11px}.kub-opponent-card span{margin-top:3px;color:var(--muted);font-size:9px} .kub-mini-rack{display:none}.kub-mini-rack i{display:none}.kub-section{max-width:920px;margin:8px auto 0;border:1px solid rgba(160,215,255,.2);border-radius:12px;background:rgba(5,26,60,.72);overflow:hidden}.kub-section-toggle{width:100%;display:flex;justify-content:space-between;align-items:center;padding:11px 13px;border:0;background:rgba(255,255,255,.06);color:#fff;font:900 11px inherit;letter-spacing:1px;text-align:left;cursor:pointer}.kub-section-toggle b{color:var(--cyan);font-size:19px}.kub-section-body{padding:11px}.kub-choice-row{display:flex;gap:7px}.kub-choice-row button,.kub-primary-button,.kub-rack-tools button{min-height:40px;border:1px solid rgba(165,220,255,.24);border-radius:9px;background:#123b75;color:#fff;font:900 11px inherit;cursor:pointer}.kub-choice-row button{flex:1}.kub-choice-row button.is-active{background:var(--orange);color:#141b25;border-color:#ffc86a}.kub-primary-button{width:100%;margin-top:8px;background:linear-gradient(135deg,#20d4ff,#0b89d5);color:#031a36;border:0}.kub-helper{margin:8px 0 0;color:var(--muted);font-size:10px;line-height:1.45}.kub-player-editor{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.kub-player-edit{display:grid;grid-template-columns:30px 1fr;gap:6px;align-items:center;padding:7px;border-radius:9px;background:#0a356e}.kub-edit-avatar{font-size:22px}.kub-player-edit strong{display:block;font-size:9px;color:var(--cyan)}.kub-player-edit input,.kub-player-edit select{width:100%;margin-top:5px;padding:5px;border:1px solid #3975ae;border-radius:5px;background:#061e45;color:#fff;font:700 10px inherit} .kub-table-shell{max-width:920px;margin:10px auto 8px;padding:10px 4px;border:0;border-radius:0;background:transparent;box-shadow:none}.kub-table-heading,.kub-rack-heading{display:flex;justify-content:space-between;align-items:center;gap:8px}.kub-table-heading span,.kub-rack-heading span{display:block;color:#5b351e;font-size:9px;letter-spacing:2px;font-weight:1000}.kub-table-heading strong, .kub-rack-heading strong{display:block;margin-top:4px;font-size:14px;color:#3e2719}.kub-rack-heading small{display:block;margin-top:4px;color:#6a4324;font-size:10px;font-weight:900}.kub-rack-heading small.is-open{color:#087342}.kub-table-stats{display:flex;gap:5px;align-items:center;color:var(--muted);font-size:8px}.kub-table-stats b{display:inline-grid;place-items:center;min-width:23px;height:23px;border-radius:6px;background:#0a295b;color:#fff;font-size:11px}.kub-empty-table{display:grid;place-items:center;gap:7px;min-height:170px;margin-top:9px;padding:20px;border:1px dashed rgba(176,224,255,.45);border-radius:11px;background:rgba(3,27,62,.38);text-align:center}.kub-empty-table strong{font-size:18px}.kub-empty-table span{color:var(--muted);font-size:12px}.kub-empty-table button,.kub-drop-row{border:1px solid #6ce3ff;border-radius:8px;background:rgba(28,212,255,.15);color:#baf4ff;padding:9px 12px;font:900 10px inherit;cursor:pointer} .kub-set-list{display:flex;flex-direction:column;gap:18px;max-height:430px;overflow-y:auto;margin-top:12px;padding:4px 2px 8px} .kub-set-row{position:relative;display:flex;align-items:center;gap:8px;min-height:76px;padding:0;border-radius:0;background:transparent;border:0;color:#17263a;cursor:pointer;transition:.15s}.kub-set-row:hover{transform:none}.kub-set-row:hover .kub-tile{box-shadow:0 5px 9px rgba(0,0,0,.28)}.kub-set-row.is-invalid{border-color:#ff5964;box-shadow:0 0 0 2px rgba(255,89,100,.22)} .kub-set-label{display:none}.kub-set-label small{display:none} .kub-set-tiles{display:flex;flex-wrap:wrap;gap:4px;align-items:flex-end}.kub-invalid-note{margin-left:auto;color:#bd2635;font-size:9px;font-weight:1000}.kub-drop-row{width:100%;min-height:34px} .kub-tile{position:relative;display:grid;place-items:center;flex:0 0 58px;width:58px;min-width:52px;height:72px;padding:5px 3px;border:2px solid rgba(65,65,65,.34);border-radius:6px;background:#fff8e7;box-shadow:0 4px 7px rgba(7,29,64,.32);color:#111;font:900 28px/1 inherit;cursor:pointer;touch-action:manipulation;transition:transform .14s,box-shadow .14s}.kub-tile:hover{transform:translateY(-2px)}.kub-tile.is-selected{transform:translateY(-8px);border-color:#ffe16b!important;box-shadow:0 0 0 3px #ffbd23,0 10px 16px rgba(0,0,0,.28);z-index:2} .kub-tile.is-compact{flex-basis:58px;width:58px;min-width:52px;height:72px;font-size:28px}.kub-tile-number{display:block;font-weight:1000;letter-spacing:-1px}.kub-tile-shape{display:block;margin-top:1px;font-size:10px;line-height:1}.kub-tile-red{color:#d8333e}.kub-tile-blue{color:#2563eb}.kub-tile-yellow{color:#df8511}.kub-tile-black{color:#1c2735}.kub-tile.is-joker{background:#fff8e7;padding:0;overflow:hidden}.kub-joker-mark{position:relative;display:block;width:100%;height:100%}.kub-joker-dot{position:absolute;width:8px;height:8px;border-radius:50%;box-shadow:0 1px 1px rgba(0,0,0,.2)}.kub-joker-dot-red{top:5px;left:5px;background:#ef3340}.kub-joker-dot-blue{top:5px;right:5px;background:#2672e8}.kub-joker-dot-yellow{bottom:5px;left:5px;background:#f5c400}.kub-joker-dot-black{right:5px;bottom:5px;background:#161b23}.kub-joker-face{position:absolute;left:50%;top:50%;width:36px;height:36px;transform:translate(-50%,-50%);border-radius:50%;background:#ffd83d;border:1px solid #d79b00;box-shadow:inset 0 -2px rgba(180,115,0,.2)}.kub-joker-face i{position:absolute;top:10px;width:4px;height:6px;border-radius:50%;background:#15191f}.kub-joker-face i:first-child{left:9px}.kub-joker-face i:nth-child(2){right:9px}.kub-joker-face b{position:absolute;left:8px;bottom:7px;width:19px;height:9px;border-bottom:3px solid #15191f;border-radius:0 0 18px 18px}.kub-joker-badge{display:block;margin-top:3px;color:#fff0a0;font-size:12px;font-weight:1000;line-height:1.1} .kub-rack-panel{color:#26364b;position:sticky;bottom:66px;z-index:12;max-width:920px;margin:0 auto;padding:12px 10px 17px;border:2px solid #c4925d;border-radius:10px 10px 5px 5px;background:linear-gradient(180deg,#f1d2a2 0%,#e8c18d 72%,#c58b51 73%,#b77b45 100%);box-shadow:0 10px 25px rgba(0,0,0,.35),inset 0 1px rgba(255,255,255,.6);color:#26364b}.kub-rack-tools{display:flex;gap:5px} .kub-rack-tools button{min-height:32px;padding:0 8px;font-size:9px;background:#f8e3bd;color:#4a2b1a;border-color:#a86c3e}.kub-rack-tools button.is-active{background:#ff9f1c;color:#1c2430;border-color:#8d4b1e} .kub-rack-scroll{display:grid;grid-template-columns:repeat(7,minmax(52px,1fr));align-items:end;column-gap:6px;row-gap:8px;min-height:90px;max-height:190px;margin-top:7px;padding:12px 0 4px;overflow-y:auto;overflow-x:hidden}.kub-rack-scroll .kub-tile{width:100%;min-width:52px;justify-self:stretch}.kub-rack-scroll .kub-tile:nth-child(odd){transform:rotate(-2deg);transform-origin:bottom center}.kub-rack-scroll .kub-tile:nth-child(even){transform:rotate(2deg);transform-origin:bottom center}.kub-rack-scroll .kub-tile.is-selected{transform:translateY(-10px) rotate(0deg)}.kub-rack-empty{align-self:center;color:var(--muted);font-size:12px} .kub-selection-check{position:absolute;top:4px;right:4px;display:grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#ffd21f;color:#2b2100;font:1000 12px/1 inherit;box-shadow:0 1px 3px rgba(0,0,0,.32)} .kub-selection-preview{display:flex;flex-wrap:wrap;gap:3px 10px;margin-top:7px;padding:7px 9px;border-radius:8px;background:rgba(4,26,61,.84);font-size:10px;color:#f6f8ff}.kub-selection-preview strong{font-size:11px}.kub-selection-preview span{width:100%;color:#c4d9ef}.kub-selection-preview.is-valid{border:1px solid #35d98a;color:#8dffc1}.kub-selection-preview.is-invalid{border:1px solid #f06c78;color:#ffb1b8}.kub-selection-preview.is-valid span{color:#c2fbd7}.kub-selection-preview.is-invalid span{color:#ffd0d4}.kub-selection-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px;border-radius:8px;background:rgba(92,53,30,.18);font-size:11px;color:#3c2416}.kub-selection-bar span{margin-right:auto} .kub-selection-bar button{border:1px solid #9a633b;border-radius:6px;background:#f8e3bd;color:#3c2416;padding:7px;font:900 9px inherit} .kub-action-bar{position:fixed;z-index:15;bottom:0;left:50%;display:flex;gap:6px;width:min(920px,calc(100% - 24px));padding:9px 0 max(16px,calc(16px + env(safe-area-inset-bottom)));transform:translateX(-50%);background:linear-gradient(180deg,rgba(232,193,141,.94),#b77b45 80%);border-top:1px solid rgba(159,214,255,.3)} .kub-action-bar button{flex:1;min-height:50px;border:1px solid #8d5a32;border-radius:9px;background:#f6dfb8;color:#372317;font:1000 10px inherit;cursor:pointer} .kub-action-bar button:first-child{background:#e8c18d} .kub-action-bar button.is-ready{background:#39d98a;color:#062c1c}.kub-action-bar button:disabled{cursor:not-allowed;opacity:.42}.kub-score-overlay,.kub-win-overlay{position:fixed;z-index:80;inset:0;display:grid;place-items:center;padding:20px;background:rgba(1,10,26,.73)}.kub-score-panel,.kub-win-overlay>div{position:relative;width:min(420px,100%);padding:20px;border:1px solid rgba(165,225,255,.35);border-radius:15px;background:linear-gradient(160deg,#12559a,#071f48);box-shadow:0 18px 60px rgba(0,0,0,.42)}.kub-score-panel h2,.kub-win-overlay h2{margin:0 0 12px;font-size:20px}.kub-close{position:absolute;top:10px;right:10px;border:0;background:transparent;color:#fff;font-size:25px;cursor:pointer}.kub-score-row{display:grid;grid-template-columns:34px 1fr auto;gap:7px;align-items:center;margin:7px 0;padding:9px;border-radius:9px;background:rgba(0,0,0,.2)}.kub-score-row.is-turn{outline:2px solid var(--orange)}.kub-score-row span{font-size:24px}.kub-score-row strong{font-size:12px}.kub-score-row small{color:var(--muted);font-size:10px}.kub-win-overlay{text-align:center}.kub-win-overlay span{color:var(--cyan);font-size:10px;letter-spacing:2px;font-weight:1000}.kub-win-overlay h2{margin:8px 0;font-size:32px;color:#ffd447}.kub-win-overlay p{color:var(--muted);font-size:12px}.kub-win-overlay button{min-width:170px;border:0;border-radius:8px;background:var(--orange);color:#081e41;padding:13px;font:1000 12px inherit;cursor:pointer}
@media (max-width:700px){.pacin-kub-page{padding-left:7px;padding-right:7px}.kub-header{grid-template-columns:61px 1fr 94px}.kub-hub-link,.kub-header-actions button{padding:9px 4px;font-size:9px}.kub-title span{font-size:9px;letter-spacing:2px}.kub-title strong{font-size:14px}.kub-status{grid-template-columns:auto 1fr;gap:4px 7px}.kub-status span:last-child{grid-column:1/-1}.kub-status b{font-size:10px}.kub-opponent-strip{gap:4px}.kub-opponent-card{min-height:52px;padding:5px;grid-template-columns:25px minmax(0,1fr)}.kub-avatar{font-size:20px}.kub-opponent-card strong{font-size:10px}.kub-mini-rack i{height:6px}.kub-player-editor{grid-template-columns:repeat(2,minmax(0,1fr))}.kub-table-shell{padding:8px}.kub-rack-panel{margin-left:-14px;margin-right:-14px;padding:8px 7px}.kub-table-heading strong,.kub-rack-heading strong{font-size:12px}.kub-table-stats{font-size:7px}.kub-set-list{max-height:330px}.kub-set-row{min-height:67px;padding:6px;gap:4px}.kub-set-label{width:32px;font-size:7px}.kub-tile{flex-basis:58px;width:58px;min-width:52px;height:72px;font-size:28px}.kub-tile.is-compact{flex-basis:58px;width:58px;min-width:52px;height:72px;font-size:28px}.kub-rack-scroll{column-gap:6px;row-gap:8px}.kub-rack-scroll .kub-tile{flex-basis:58px;width:100%;min-width:52px;height:72px}.kub-action-bar button{font-size:9px;padding:0 3px}.kub-selection-bar span{width:100%}}@media (max-width:380px){.kub-rack-scroll{grid-template-columns:repeat(6,minmax(52px,1fr))}}
`;
