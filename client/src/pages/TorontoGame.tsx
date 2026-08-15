import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Banknote, Building2, ChevronRight, CircleHelp, Dice5, Landmark, MapPin, RotateCcw, ShoppingBag, Sparkles, TrainFront, Trophy, Waves, Zap } from "lucide-react";
import { PACINGPOLY_LOGO } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";
import { BOARD_TILES, CHANCE_CARDS, COMMUNITY_CHEST_CARDS, TOKENS, mergeSavedTorontoProperties, type BoardProperty, type GameCard } from "@shared/torontoBoard";

type Phase = "setup" | "playing" | "finished";
type PlayerId = "you" | "northstar" | "harbourhawk" | "maplebot";

type PlayerState = {
  id: PlayerId;
  name: string;
  tokenId: string;
  position: number;
  cash: number;
  owned: string[];
  active: boolean;
};

type PropertyState = BoardProperty & { owner: PlayerId | null };

type TorontoGameState = {
  phase: Phase;
  players: PlayerState[];
  properties: PropertyState[];
  turn: number;
  dice: [number, number];
  rolled: boolean;
  pendingPurchase: string | null;
  lastLanding: string;
  log: string[];
  winner: PlayerId | null;
};

const STORAGE_KEY = "toronto-trade-offline-v1";
const HUMAN_ID: PlayerId = "you";
const AI_IDS: PlayerId[] = ["northstar", "harbourhawk", "maplebot"];
const PLAYER_META: Record<PlayerId, { name: string; color: string }> = {
  you: { name: "You", color: "#e53e3e" },
  northstar: { name: "North Star AI", color: "#2b6cb0" },
  harbourhawk: { name: "Harbour Hawk AI", color: "#805ad5" },
  maplebot: { name: "Maple Bot AI", color: "#dd6b20" },
};

function createProperties(): PropertyState[] {
  return BOARD_TILES.map((tile) => ({ ...tile, owner: null }));
}

function createInitialGame(tokenId: string): TorontoGameState {
  const chosen = TOKENS.find((token) => token.id === tokenId) ?? TOKENS[0];
  const aiTokens = TOKENS.filter((token) => token.id !== chosen.id);
  const players: PlayerState[] = [
    { id: "you", name: "You", tokenId: chosen.id, position: 0, cash: 1500, owned: [], active: true },
    ...AI_IDS.map((id, index) => ({ id, name: PLAYER_META[id].name, tokenId: aiTokens[index]?.id ?? TOKENS[index + 1].id, position: 0, cash: 1500, owned: [], active: true })),
  ];
  return {
    phase: "playing",
    players,
    properties: createProperties(),
    turn: 0,
    dice: [0, 0],
    rolled: false,
    pendingPurchase: null,
    lastLanding: "GO Transit Hub",
    log: ["Welcome to Toronto Trade. Roll the dice and build your city portfolio."],
    winner: null,
  };
}

function loadSavedGame(): TorontoGameState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as TorontoGameState;
    if (!saved?.players || !saved?.properties || !saved?.phase) return null;
    return { ...saved, properties: mergeSavedTorontoProperties(saved.properties) as PropertyState[] };
  } catch {
    return null;
  }
}

function cloneGame(game: TorontoGameState): TorontoGameState {
  return JSON.parse(JSON.stringify(game)) as TorontoGameState;
}

function addLog(game: TorontoGameState, message: string) {
  game.log = [message, ...game.log].slice(0, 16);
}

function money(value: number) {
  return `$${Math.max(0, value).toLocaleString()}`;
}

function getRent(game: TorontoGameState, property: PropertyState, diceTotal: number) {
  const owner = property.owner;
  if (!owner) return 0;
  if (property.group === "railroads") {
    const count = game.properties.filter((item) => item.group === "railroads" && item.owner === owner).length;
    return property.rent[Math.max(0, count - 1)] ?? 25;
  }
  if (property.group === "utilities") {
    const count = game.properties.filter((item) => item.group === "utilities" && item.owner === owner).length;
    return diceTotal * (count > 1 ? 10 : 4);
  }
  return property.rent[property.houses] ?? property.rent[0] ?? 0;
}

function transferMoney(game: TorontoGameState, from: PlayerState, to: PlayerState | null, amount: number) {
  from.cash -= amount;
  if (to) to.cash += amount;
}

function drawCard(game: TorontoGameState, player: PlayerState, card: GameCard, deckName: "Chance" | "Community Chest") {
  addLog(game, `${player.name} drew ${deckName}: ${card.text}`);
  if (card.amount) player.cash += card.amount;
  if (card.type === "jail") {
    const jailIndex = game.properties.findIndex((item) => item.id === "jail");
    player.position = jailIndex >= 0 ? jailIndex : player.position;
    addLog(game, `${player.name} was sent to The 6ix Jail.`);
  }
}

function shouldBuy(player: PlayerState, property: PropertyState, tileIndex: number) {
  if (player.cash < property.price) return false;
  if (property.group === "utilities" || property.group === "railroads") return true;
  const preferences: Record<PlayerId, string[]> = {
    you: [],
    northstar: ["downtown", "railroads"],
    harbourhawk: ["neighborhoods", "parks"],
    maplebot: ["suburbs", "utilities"],
  };
  const preference = preferences[player.id];
  return preference.includes(property.group) || tileIndex % 3 !== 0;
}

function buyProperty(game: TorontoGameState, player: PlayerState, property: PropertyState) {
  player.cash -= property.price;
  property.owner = player.id;
  player.owned.push(property.id);
  addLog(game, `${player.name} purchased ${property.name} for ${money(property.price)}.`);
}

function settleLanding(game: TorontoGameState, playerIndex: number, tileIndex: number, diceTotal: number) {
  const player = game.players[playerIndex];
  const tile = game.properties[tileIndex];
  game.lastLanding = tile.name;
  if (!tile || tile.id === "go" || tile.id === "freeparking" || tile.id === "jail") {
    addLog(game, `${player.name} landed on ${tile?.name ?? "Toronto"}.`);
    return;
  }
  if (tile.id === "goto_jail") {
    const jailIndex = game.properties.findIndex((item) => item.id === "jail");
    player.position = jailIndex >= 0 ? jailIndex : tileIndex;
    addLog(game, `${player.name} hit Gardiner Expressway gridlock and goes to The 6ix Jail.`);
    return;
  }
  if (tile.id.startsWith("chance")) {
    drawCard(game, player, CHANCE_CARDS[Math.floor(Math.random() * CHANCE_CARDS.length)], "Chance");
    return;
  }
  if (tile.id.startsWith("chest")) {
    drawCard(game, player, COMMUNITY_CHEST_CARDS[Math.floor(Math.random() * COMMUNITY_CHEST_CARDS.length)], "Community Chest");
    return;
  }
  if (tile.owner === null) {
    if (player.id === HUMAN_ID) {
      game.pendingPurchase = tile.id;
      addLog(game, `${tile.name} is available for ${money(tile.price)}. Buy it or pass.`);
    } else if (shouldBuy(player, tile, tileIndex)) {
      buyProperty(game, player, tile);
    } else {
      addLog(game, `${player.name} passed on ${tile.name}.`);
    }
    return;
  }
  if (tile.owner !== player.id) {
    const owner = game.players.find((candidate) => candidate.id === tile.owner) ?? null;
    const rent = getRent(game, tile, diceTotal);
    transferMoney(game, player, owner, rent);
    addLog(game, `${player.name} paid ${money(rent)} rent for ${tile.name} to ${owner?.name ?? "the owner"}.`);
  } else {
    addLog(game, `${player.name} visited their own property: ${tile.name}.`);
  }
}

function checkForWinner(game: TorontoGameState) {
  for (const player of game.players) {
    if (player.cash < 0) {
      player.active = false;
      addLog(game, `${player.name} is bankrupt and leaves the city.`);
    }
  }
  const active = game.players.filter((player) => player.active);
  if (active.length === 1) {
    game.phase = "finished";
    game.winner = active[0].id;
    addLog(game, `${active[0].name} wins Toronto Trade and becomes the city's top landlord!`);
  }
  return game;
}

function advancePosition(game: TorontoGameState, player: PlayerState, steps: number) {
  const oldPosition = player.position;
  const nextPosition = (oldPosition + steps) % game.properties.length;
  if (nextPosition < oldPosition) {
    player.cash += 200;
    addLog(game, `${player.name} passed GO Transit Hub and collected $200.`);
  }
  player.position = nextPosition;
}

export default function TorontoGame() {
  const [selectedToken, setSelectedToken] = useState(TOKENS[0].id);
  const [game, setGame] = useState<TorontoGameState>(() => loadSavedGame() ?? createInitialGame(TOKENS[0].id));
  const [aiThinking, setAiThinking] = useState(false);
  const [selectedTile, setSelectedTile] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || game.phase === "setup") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
    } catch {
      // Local persistence is best effort.
    }
  }, [game]);

  useEffect(() => {
    if (game.phase !== "playing" || game.turn === 0 || game.rolled || aiThinking) return;
    setAiThinking(true);
    const timer = window.setTimeout(() => {
      setGame((current) => {
        const next = cloneGame(current);
        const playerIndex = next.turn;
        const player = next.players[playerIndex];
        const first = 1 + Math.floor(Math.random() * 6);
        const second = 1 + Math.floor(Math.random() * 6);
        const total = first + second;
        next.dice = [first, second];
        next.rolled = true;
        advancePosition(next, player, total);
        settleLanding(next, playerIndex, player.position, total);
        next.pendingPurchase = null;
        next.rolled = false;
        const following = next.players.findIndex((candidate, index) => index > playerIndex && candidate.active);
        const wrapped = next.players.findIndex((candidate) => candidate.active);
        next.turn = following >= 0 ? following : wrapped;
        checkForWinner(next);
        return next;
      });
      setAiThinking(false);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [game.phase, game.rolled, game.turn]);

  const human = game.players[0];
  const activeTile = game.properties[selectedTile] ?? game.properties[0];
  const pendingTile = game.properties.find((tile) => tile.id === game.pendingPurchase);
  const tokenMap = useMemo(() => Object.fromEntries(TOKENS.map((token) => [token.id, token])), []);
  const humanTurn = game.phase === "playing" && game.turn === 0 && !game.rolled && !aiThinking && human.active;
  const humanDecisionTurn = game.phase === "playing" && game.turn === 0 && game.rolled && !aiThinking && human.active;

  const startNewGame = () => {
    setGame(createInitialGame(selectedToken));
    setAiThinking(false);
    setSelectedTile(0);
  };

  const rollDice = () => {
    if (!humanTurn) return;
    setGame((current) => {
      const next = cloneGame(current);
      const first = 1 + Math.floor(Math.random() * 6);
      const second = 1 + Math.floor(Math.random() * 6);
      const total = first + second;
      next.dice = [first, second];
      next.rolled = true;
      const player = next.players[0];
      advancePosition(next, player, total);
      settleLanding(next, 0, player.position, total);
      next.lastLanding = next.properties[player.position].name;
      return checkForWinner(next);
    });
  };

  const buyPending = () => {
    if (!pendingTile || !humanDecisionTurn) return;
    setGame((current) => {
      const next = cloneGame(current);
      const property = next.properties.find((tile) => tile.id === pendingTile.id);
      if (property && property.owner === null && next.players[0].cash >= property.price) buyProperty(next, next.players[0], property);
      next.pendingPurchase = null;
      return next;
    });
  };

  const passPurchase = () => setGame((current) => ({ ...current, pendingPurchase: null }));

  const endTurn = () => {
    if (!humanDecisionTurn || game.pendingPurchase) return;
    setGame((current) => ({ ...current, rolled: false, turn: 1 }));
  };

  const cardIcon = (tile: PropertyState) => tile.id.startsWith("chance") ? <Sparkles size={15} /> : tile.id.startsWith("chest") ? <ShoppingBag size={15} /> : tile.group === "railroads" ? <TrainFront size={15} /> : tile.group === "utilities" ? <Zap size={15} /> : tile.group === "parks" ? <Waves size={15} /> : <Building2 size={15} />;
  const winner = game.winner ? game.players.find((player) => player.id === game.winner) : null;

  if (game.phase === "setup") {
    return null;
  }

  return (
    <main className="toronto-game-shell">
      <header className="toronto-topbar">
        <Link href="/" className="toronto-back-link"><ArrowLeft size={16} /> PacingChess</Link>
        <div className="toronto-wordmark"><img className="toronto-game-logo" src={PACINGPOLY_LOGO} alt="PacingPoly" /><span className="toronto-edition-label">TORONTO EDITION</span></div>
        <span className="toronto-offline-badge">OFFLINE MODE</span>
      </header>

      <section className="toronto-hero">
        <div><p className="toronto-kicker"><MapPin size={15} /> An original Toronto property game</p><h1>Own the 6ix.</h1><p>Build a landmark portfolio, collect rent, and outlast the competition from the lakefront to the suburbs.</p></div>
        <button type="button" className="toronto-reset-button" onClick={startNewGame}><RotateCcw size={16} /> New city game</button>
      </section>

      <section className="toronto-layout">
        <div className="toronto-board-panel">
          <div className="toronto-board-header"><div><p className="toronto-kicker">City map</p><h2>PacingPoly Toronto Board</h2></div><span className="toronto-round-pill">Turn {game.log.length}</span></div>
          <div className="toronto-board-grid" aria-label="Toronto Trade game board">
            {game.properties.map((tile, index) => {
              const occupants = game.players.filter((player) => player.position === index && player.active);
              const owner = tile.owner ? game.players.find((player) => player.id === tile.owner) : null;
              return <button key={`${tile.id}-${index}`} type="button" className={`toronto-tile group-${tile.group} ${selectedTile === index ? "is-selected" : ""}`} onClick={() => setSelectedTile(index)}>
                <span className="tile-color-bar" style={{ backgroundColor: tile.colorHex }} />
                <span className="tile-icon">{cardIcon(tile)}</span>
                <strong>{tile.name}</strong>
                <small>{tile.subtitle}</small>
                {tile.price > 0 && <span className="tile-price">{money(tile.price)}</span>}
                {owner && <span className="tile-owner" style={{ backgroundColor: PLAYER_META[owner.id].color }}>{owner.id === "you" ? "YOU" : owner.name.replace(" AI", "")}</span>}
                {occupants.length > 0 && <span className="tile-tokens">{occupants.map((player) => tokenMap[player.tokenId]?.emoji).join("")}</span>}
              </button>;
            })}
          </div>
          <div className="toronto-board-legend"><span><i className="legend-dot downtown" />Downtown</span><span><i className="legend-dot neighborhood" />Neighborhoods</span><span><i className="legend-dot suburbs" />Suburbs</span><span><i className="legend-dot parks" />Parks</span></div>
        </div>

        <aside className="toronto-sidebar">
          <section className="toronto-status-card">
            <div className="toronto-status-heading"><span className="toronto-turn-dot" style={{ background: game.turn === 0 ? "#e53e3e" : PLAYER_META[game.players[game.turn]?.id ?? "you"].color }} />{aiThinking ? "AI is taking a city tour…" : game.turn === 0 ? "Your turn" : `${game.players[game.turn]?.name}'s turn`}</div>
            <div className="toronto-dice-row"><div className="die">{game.dice[0] || "–"}</div><div className="die">{game.dice[1] || "–"}</div><button type="button" className="toronto-roll-button" onClick={rollDice} disabled={!humanTurn}><Dice5 size={18} /> Roll dice</button></div>
            <p className="toronto-landing"><MapPin size={14} /> Last stop: <strong>{game.lastLanding}</strong></p>
            {pendingTile && <div className="toronto-purchase-card"><p><ShoppingBag size={16} /> Available to buy</p><strong>{pendingTile.name}</strong><span>{pendingTile.subtitle} · {money(pendingTile.price)}</span><div><button type="button" className="toronto-buy" onClick={buyPending}>Buy property</button><button type="button" className="toronto-pass" onClick={passPurchase}>Pass</button></div></div>}
            <button type="button" className="toronto-end-button" onClick={endTurn} disabled={!humanDecisionTurn || Boolean(pendingTile)}><ChevronRight size={17} /> End turn</button>
          </section>

          <section className="toronto-selected-card"><div className="toronto-selected-heading">{cardIcon(activeTile)}<span>Selected tile</span></div><h3>{activeTile.name}</h3><p>{activeTile.subtitle}</p>{activeTile.price > 0 && <div className="tile-stats"><span><b>Price</b>{money(activeTile.price)}</span><span><b>Base rent</b>{money(activeTile.rent[0] ?? 0)}</span><span><b>Group</b>{activeTile.group}</span></div>}<p className="toronto-rule-note"><CircleHelp size={14} /> Properties can be purchased when you land on an unowned site. Rent is paid automatically.</p></section>

          <section className="toronto-player-card"><div className="toronto-selected-heading"><Trophy size={16} /><span>City standings</span></div>{game.players.map((player) => <div className={`toronto-player-row ${player.id === "you" ? "is-you" : ""}`} key={player.id}><span className="player-token" style={{ background: PLAYER_META[player.id].color }}>{tokenMap[player.tokenId]?.emoji}</span><span><b>{player.name}</b><small>{player.owned.length} properties</small></span><strong>{money(player.cash)}</strong></div>)}</section>

          <section className="toronto-log-card"><div className="toronto-selected-heading"><Banknote size={16} /><span>City ledger</span></div><div className="toronto-log">{game.log.map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)}</div></section>
        </aside>
      </section>

      <section className="toronto-token-panel"><div><p className="toronto-kicker">Choose your token</p><h2>{tokenMap[human.tokenId]?.name ?? "Toronto token"}</h2><p>{tokenMap[human.tokenId]?.description}</p><div className="toronto-token-choices">{TOKENS.map((token) => <button key={token.id} type="button" className={`toronto-token-choice ${human.tokenId === token.id ? "is-selected" : ""}`} onClick={() => { setSelectedToken(token.id); setGame(createInitialGame(token.id)); }} aria-label={`Play as ${token.name}`}><span>{token.emoji}</span><small>{token.name}</small></button>)}</div></div><div className="toronto-token-display">{tokenMap[human.tokenId]?.emoji}</div></section>

      {game.phase === "finished" && winner && <div className="toronto-finish-overlay"><div className="toronto-finish-card"><Trophy size={38} /><p className="toronto-kicker">City champion</p><h2>{winner.name} owns the 6ix!</h2><p>Start a new PacingPoly city game to trade landmarks again.</p><button type="button" className="toronto-roll-button" onClick={startNewGame}>Play again</button></div></div>}

      <ProductionCredit />
    </main>
  );
}
