import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "wouter";
import { ArrowLeft, Dice5, Sparkles, RotateCcw, MapPin, Building2 } from "lucide-react";
import { PACINGPOLY_LOGO } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";
import {
  PACINPOLY_BOARD,
  PropertyNode,
  Operator,
  TacticalCard,
  TACTICAL_CARDS,
  calculateRent,
  migrateTorontoSave,
  getPacinPolyBoardCoordinate
} from "../../../shared/torontoBoard";

const TOKENS = [
  { id: "leafs", name: "Maple Leafs Jersey", emoji: "🏒", color: "#00205B", description: "Blue and white hockey pride" },
  { id: "ttc", name: "TTC Token", emoji: "🪙", color: "#DA291C", description: "Classic red rocket transit fare" },
  { id: "cntower", name: "CN Tower", emoji: "🗼", color: "#686868", description: "The iconic skyline needle" },
  { id: "beaver", name: "Canadian Beaver", emoji: "🦫", color: "#8B4513", description: "Hard-working local builder" },
  { id: "tims", name: "Tim Hortons Cup", emoji: "☕", color: "#C8102E", description: "Double-double fuel for the board" },
];

const LOCAL_STORAGE_KEY = "pacingpoly-gta-save-v2";

const OPERATOR_COLORS: Record<string, string> = {
  human: "#ff6600",
  ai_1: "#3b82f6",
  ai_2: "#fbbf24",
  ai_3: "#22c55e",
};

const getOperatorColor = (operatorID: string) => OPERATOR_COLORS[operatorID] || "#f3f4f6";

export default function TorontoGame() {
  const [board, setBoard] = useState<PropertyNode[]>(() => {
    if (typeof window === "undefined") return PACINPOLY_BOARD;
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.board) return migrateTorontoSave(parsed.board);
      }
    } catch {
      // fallback
    }
    return PACINPOLY_BOARD;
  });

  const [operators, setOperators] = useState<Operator[]>(() => {
    if (typeof window === "undefined") {
      return [
        { operatorID: "human", name: "You", tokenEmoji: "🏒", tokenName: "Maple Leafs Jersey", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: false },
        { operatorID: "ai_1", name: "North Star AI", tokenEmoji: "🪙", tokenName: "TTC Token", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true },
        { operatorID: "ai_2", name: "Harbour Hawk AI", tokenEmoji: "🗼", tokenName: "CN Tower", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true },
        { operatorID: "ai_3", name: "Maple Bot AI", tokenEmoji: "🦫", tokenName: "Canadian Beaver", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true },
      ];
    }
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.operators) return parsed.operators;
      }
    } catch {
      // fallback
    }
    return [
      { operatorID: "human", name: "You", tokenEmoji: "🏒", tokenName: "Maple Leafs Jersey", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: false },
      { operatorID: "ai_1", name: "North Star AI", tokenEmoji: "🪙", tokenName: "TTC Token", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true },
      { operatorID: "ai_2", name: "Harbour Hawk AI", tokenEmoji: "🗼", tokenName: "CN Tower", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true },
      { operatorID: "ai_3", name: "Maple Bot AI", tokenEmoji: "🦫", tokenName: "Canadian Beaver", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true },
    ];
  });

  const [activeOperatorIndex, setActiveOperatorIndex] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.activeOperatorIndex !== undefined) return parsed.activeOperatorIndex;
      }
    } catch {
      // fallback
    }
    return 0;
  });

  const [turnCount, setTurnCount] = useState<number>(() => {
    if (typeof window === "undefined") return 1;
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.turnCount !== undefined) return parsed.turnCount;
      }
    } catch {
      // fallback
    }
    return 1;
  });

  const [diceResult, setDiceResult] = useState<[number, number] | null>(null);
  const [turnState, setTurnState] = useState<"rolled" | "decided" | "waiting">("rolled");
  const [selectedTileId, setSelectedTileId] = useState<number>(0);
  const [ledger, setLedger] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["Welcome to PacinPoly: GTA Edition. Roll dice and build your Kinetic Capital portfolio."];
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.ledger) return parsed.ledger;
      }
    } catch {
      // fallback
    }
    return ["Welcome to PacinPoly: GTA Edition. Roll dice and build your Kinetic Capital portfolio."];
  });

  const [activeModalCard, setActiveModalCard] = useState<TacticalCard | null>(null);
  const [setupMode, setSetupMode] = useState<boolean>(false);
  const [chosenToken, setChosenToken] = useState<string>("leafs");
  const aiTimerRef = useRef<number | null>(null);

  const saveGame = useCallback((newBoard: PropertyNode[], newOps: Operator[], newIndex: number, newTurns: number, newLedger: string[]) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({ board: newBoard, operators: newOps, activeOperatorIndex: newIndex, turnCount: newTurns, ledger: newLedger })
      );
    } catch {
      // storage blocked
    }
  }, []);

  const addLedger = (msg: string) => {
    setLedger(prev => [msg, ...prev.slice(0, 39)]);
  };

  const activeOp = operators[activeOperatorIndex] || operators[0];
  const selectedTile = board.find(b => b.id === selectedTileId) || board[0];

  const startNewGame = () => {
    const tokenObj = TOKENS.find(t => t.id === chosenToken) || TOKENS[0];
    const freshOps: Operator[] = [
      { operatorID: "human", name: "You", tokenEmoji: tokenObj.emoji, tokenName: tokenObj.name, kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: false },
      { operatorID: "ai_1", name: "North Star AI", tokenEmoji: "🪙", tokenName: "TTC Token", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true },
      { operatorID: "ai_2", name: "Harbour Hawk AI", tokenEmoji: "🗼", tokenName: "CN Tower", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true },
      { operatorID: "ai_3", name: "Maple Bot AI", tokenEmoji: "🦫", tokenName: "Canadian Beaver", kineticCapital: 1500, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true },
    ];
    const freshBoard = PACINPOLY_BOARD.map(b => ({ ...b, ownerId: null, solarNodes: 0, hasApexCommandCenter: false }));
    setBoard(freshBoard);
    setOperators(freshOps);
    setActiveOperatorIndex(0);
    setTurnCount(1);
    setDiceResult(null);
    setTurnState("rolled");
    setSelectedTileId(0);
    const initialLedger = ["New simulation initialized. Operators deployed with $1,500 KC."];
    setLedger(initialLedger);
    setSetupMode(false);
    saveGame(freshBoard, freshOps, 0, 1, initialLedger);
  };

  const executeTurnMovement = (opIndex: number, currentBoard: PropertyNode[], currentOps: Operator[]) => {
    const op = currentOps[opIndex];
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const rollTotal = d1 + d2;
    setDiceResult([d1, d2]);

    let newPos = (op.currentPosition + rollTotal) % 40;
    let passedGo = false;
    if (newPos < op.currentPosition) {
      passedGo = true;
    }

    let newCapital = op.kineticCapital;
    if (passedGo) {
      newCapital += 200;
      addLedger(`${op.name} passed Point Protocol Initiation (Node 0) and collected +$200 KC.`);
    }

    const landedTile = currentBoard[newPos];
    setSelectedTileId(newPos);

    let updatedOps = currentOps.map((item, idx) => {
      if (idx === opIndex) {
        return { ...item, currentPosition: newPos, kineticCapital: newCapital };
      }
      return item;
    });

    let updatedBoard = [...currentBoard];

    if (landedTile.category === "tactical") {
      const card = TACTICAL_CARDS[Math.floor(Math.random() * TACTICAL_CARDS.length)];
      if (!op.isAI) {
        setActiveModalCard(card);
      }
      if (card.cardType === "reward" && card.amount) {
        newCapital += card.amount;
        addLedger(`${op.name} drew Tactical Reward: "${card.description}" (+${card.amount} KC)`);
      } else if (card.cardType === "penalty" && card.amount) {
        newCapital = Math.max(0, newCapital - card.amount);
        addLedger(`${op.name} drew Tactical Penalty: "${card.description}" (-${card.amount} KC)`);
      } else if (card.cardType === "movement" && card.targetPosition !== undefined) {
        newPos = card.targetPosition;
        if (newPos === 10) {
          updatedOps = updatedOps.map((item, idx) => idx === opIndex ? { ...item, currentPosition: 10, inMentalSludge: true, mentalSludgeTurns: 2 } : item);
          addLedger(`${op.name} got caught in System Overload! Sent to The Mental Sludge (Node 10).`);
        } else {
          updatedOps = updatedOps.map((item, idx) => idx === opIndex ? { ...item, currentPosition: newPos } : item);
          addLedger(`${op.name} repositioned via Tactical Card to Node ${newPos}.`);
        }
      }
    } else if (landedTile.id === 30) {
      newPos = 10;
      updatedOps = updatedOps.map((item, idx) => idx === opIndex ? { ...item, currentPosition: 10, inMentalSludge: true, mentalSludgeTurns: 2 } : item);
      addLedger(`${op.name} hit System Overload! Routed directly to The Mental Sludge (Node 10).`);
    } else if (landedTile.price > 0) {
      if (!landedTile.ownerId) {
        if (!op.isAI && newCapital >= landedTile.price) {
          addLedger(`${op.name} landed on ${landedTile.name} ($${landedTile.price} KC). Available for acquisition.`);
        } else if (op.isAI && newCapital >= landedTile.price + 200) {
          updatedBoard = updatedBoard.map(b => b.id === landedTile.id ? { ...b, ownerId: op.operatorID } : b);
          newCapital -= landedTile.price;
          updatedOps = updatedOps.map((item, idx) => idx === opIndex ? { ...item, kineticCapital: newCapital, ownedAssets: [...item.ownedAssets, landedTile.id] } : item);
          addLedger(`${op.name} acquired ${landedTile.name} for $${landedTile.price} KC.`);
        }
      } else if (landedTile.ownerId !== op.operatorID) {
        const ownerOp = updatedOps.find(o => o.operatorID === landedTile.ownerId);
        const rentAmount = calculateRent(landedTile, updatedBoard, rollTotal);
        newCapital = Math.max(0, newCapital - rentAmount);
        
        updatedOps = updatedOps.map((item, idx) => {
          if (idx === opIndex) return { ...item, kineticCapital: newCapital };
          if (item.operatorID === landedTile.ownerId) return { ...item, kineticCapital: item.kineticCapital + rentAmount };
          return item;
        });
        addLedger(`${op.name} paid $${rentAmount} KC rent for ${landedTile.name} to ${ownerOp?.name || "Owner"}.`);
      }
    }

    updatedOps = updatedOps.map((item, idx) => idx === opIndex ? { ...item, kineticCapital: newCapital } : item);

    setBoard(updatedBoard);
    setOperators(updatedOps);
    setTurnState("rolled");
    saveGame(updatedBoard, updatedOps, opIndex, turnCount, ledger);
  };

  const handleRollDice = () => {
    if (turnState !== "rolled" && turnState !== "waiting") return;
    if (activeOp.inMentalSludge) {
      if (activeOp.mentalSludgeTurns > 1) {
        setOperators(ops => ops.map((op, idx) => idx === activeOperatorIndex ? { ...op, mentalSludgeTurns: op.mentalSludgeTurns - 1 } : op));
        addLedger(`${activeOp.name} is trapped in The Mental Sludge (${activeOp.mentalSludgeTurns - 1} turns remaining).`);
        handleEndTurn();
        return;
      } else {
        setOperators(ops => ops.map((op, idx) => idx === activeOperatorIndex ? { ...op, inMentalSludge: false, mentalSludgeTurns: 0 } : op));
        addLedger(`${activeOp.name} released from The Mental Sludge.`);
      }
    }
    executeTurnMovement(activeOperatorIndex, board, operators);
  };

  const handleBuyProperty = () => {
    const tile = board.find(b => b.id === selectedTileId);
    if (!tile || tile.ownerId || activeOp.kineticCapital < tile.price) return;

    const newCapital = activeOp.kineticCapital - tile.price;
    const updatedBoard = board.map(b => b.id === tile.id ? { ...b, ownerId: activeOp.operatorID } : b);
    const updatedOps = operators.map((op, idx) => idx === activeOperatorIndex ? { ...op, kineticCapital: newCapital, ownedAssets: [...op.ownedAssets, tile.id] } : op);

    setBoard(updatedBoard);
    setOperators(updatedOps);
    setTurnState("decided");
    addLedger(`${activeOp.name} purchased ${tile.name} for $${tile.price} KC.`);
    saveGame(updatedBoard, updatedOps, activeOperatorIndex, turnCount, ledger);
  };

  const handleUpgradeProperty = (tileId: number) => {
    const tile = board.find(b => b.id === tileId);
    if (!tile || tile.ownerId !== activeOp.operatorID) return;

    if (tile.solarNodes < 4) {
      if (activeOp.kineticCapital < tile.solarCost) {
        addLedger(`Insufficient Kinetic Capital to deploy a Solar Node ($${tile.solarCost} KC required).`);
        return;
      }
      const newCapital = activeOp.kineticCapital - tile.solarCost;
      const updatedBoard = board.map(b => b.id === tileId ? { ...b, solarNodes: b.solarNodes + 1 } : b);
      const updatedOps = operators.map((op, idx) => idx === activeOperatorIndex ? { ...op, kineticCapital: newCapital } : op);
      setBoard(updatedBoard);
      setOperators(updatedOps);
      addLedger(`${activeOp.name} deployed Solar Node #${tile.solarNodes + 1} on ${tile.name} for $${tile.solarCost} KC.`);
      saveGame(updatedBoard, updatedOps, activeOperatorIndex, turnCount, ledger);
    } else if (tile.solarNodes === 4 && !tile.hasApexCommandCenter) {
      if (activeOp.kineticCapital < tile.solarCost * 2) {
        addLedger(`Insufficient Kinetic Capital for Master Command Center ($${tile.solarCost * 2} KC required).`);
        return;
      }
      const newCapital = activeOp.kineticCapital - (tile.solarCost * 2);
      const updatedBoard = board.map(b => b.id === tileId ? { ...b, solarNodes: 4, hasApexCommandCenter: true } : b);
      const updatedOps = operators.map((op, idx) => idx === activeOperatorIndex ? { ...op, kineticCapital: newCapital } : op);
      setBoard(updatedBoard);
      setOperators(updatedOps);
      addLedger(`${activeOp.name} upgraded ${tile.name} to a Master Command Center!`);
      saveGame(updatedBoard, updatedOps, activeOperatorIndex, turnCount, ledger);
    }
  };

  const handleEndTurn = () => {
    const nextIndex = (activeOperatorIndex + 1) % operators.length;
    const nextTurnCount = nextIndex === 0 ? turnCount + 1 : turnCount;
    setActiveOperatorIndex(nextIndex);
    setTurnCount(nextTurnCount);
    setDiceResult(null);
    setTurnState("rolled");
    setActiveModalCard(null);
    saveGame(board, operators, nextIndex, nextTurnCount, ledger);
  };

  useEffect(() => {
    const op = operators[activeOperatorIndex];
    if (op && op.isAI) {
      setTurnState("waiting");
      if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = window.setTimeout(() => {
        aiTimerRef.current = null;
        executeTurnMovement(activeOperatorIndex, board, operators);
        setTimeout(() => {
          handleEndTurn();
        }, 900);
      }, 900);
    }
    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
      }
    };
  }, [activeOperatorIndex, operators]);

  return (
    <main className="gta-game-shell">
      <header className="gta-topbar">
        <Link href="/" className="gta-back-link"><ArrowLeft size={16} /> PacinGame Hub</Link>
        <div className="gta-wordmark">
          <img className="gta-logo-img" src={PACINGPOLY_LOGO} alt="PacinPoly Logo" />
          <span>PACINPOLY <b>GTA EDITION</b></span>
        </div>
        <button type="button" className="gta-setup-btn" onClick={() => setSetupMode(!setupMode)}>
          {setupMode ? "Close Setup" : "New Simulation"}
        </button>
      </header>

      {setupMode ? (
        <section className="gta-setup-modal">
          <div className="gta-setup-card">
            <h2>Select Your Operator Token</h2>
            <p>Choose your token to initialize the 40-node GTA real-estate grid with $1,500 KC starting capital.</p>
            <div className="token-grid">
              {TOKENS.map(t => (
                <button
                  key={t.id}
                  type="button"
                  className={`token-option ${chosenToken === t.id ? "selected" : ""}`}
                  onClick={() => setChosenToken(t.id)}
                >
                  <span className="token-emoji">{t.emoji}</span>
                  <strong>{t.name}</strong>
                  <small>{t.description}</small>
                </button>
              ))}
            </div>
            <button type="button" className="gta-primary-btn" onClick={startNewGame}>
              Launch Simulation ($1,500 KC)
            </button>
          </div>
        </section>
      ) : null}

      <section className="gta-hero">
        <div className="gta-hero-badge"><Sparkles size={14} /> Operational Real-Estate Engine</div>
        <h1>OWN THE <span>6IX.</span></h1>
        <p>Deploy Solar Nodes, command transit stations, extract Kinetic Capital, and outmaneuver rival operators across Greater Toronto.</p>
      </section>

      <section className="gta-layout">
        <div className="gta-board-container">
          <div className="gta-board-header">
            <span>PACINPOLY 40-NODE GRID</span>
            <span className="turn-badge">SIMULATION TURN {turnCount}</span>
          </div>

          <div className="gta-virtual-board" role="application" aria-label="Live PacinPoly 2D board">
            <div className="gta-board-center">
              <span className="board-center-kicker">LIVE PLAY MAP</span>
              <strong>{activeOp.name}</strong>
              <small>Node {activeOp.currentPosition} · {selectedTile.name}</small>
              <div className="board-center-status">
                <span className={`op-dot ${activeOp.isAI ? "ai" : "human"}`} />
                {activeOp.isAI ? "AI operator calculating" : "Your operator is active"}
              </div>
            </div>

            {board.map((tile) => {
              const occupants = operators.filter(o => o.currentPosition === tile.id);
              const owner = operators.find(o => o.operatorID === tile.ownerId);
              const isSelected = selectedTileId === tile.id;
              const coordinate = getPacinPolyBoardCoordinate(tile.id);

              return (
                <div
                  key={tile.id}
                  onClick={() => setSelectedTileId(tile.id)}
                  style={{ gridRow: coordinate.row, gridColumn: coordinate.column }}
                  className={`gta-tile cat-${tile.category} ${isSelected ? "selected" : ""}`}
                  aria-label={`${tile.name}, node ${tile.id}`}
                >
                  <div className="tile-top-row">
                    <span className="tile-id">#{tile.id}</span>
                    {tile.price > 0 && <span className="tile-price">${tile.price}</span>}
                  </div>
                  <h3 className="tile-name">{tile.name}</h3>
                  <p className="tile-subtitle">{tile.subtitle}</p>

                  {owner && (
                    <div className="tile-owner-badge" style={{ borderColor: getOperatorColor(owner.operatorID) }}>
                      <span className="owner-pip" style={{ backgroundColor: getOperatorColor(owner.operatorID) }} />
                      {owner.name}
                    </div>
                  )}

                  {tile.solarNodes > 0 && (
                    <div className="tile-upgrades">
                      {tile.hasApexCommandCenter ? (
                        <span className="upgrade-tag apex">★ Master Command</span>
                      ) : (
                        <span className="upgrade-tag solar">⚡ {tile.solarNodes} Solar Node{tile.solarNodes > 1 ? "s" : ""}</span>
                      )}
                    </div>
                  )}

                  {occupants.length > 0 && (
                    <div className="tile-occupants" aria-label={`${occupants.length} operator${occupants.length > 1 ? "s" : ""} here`}>
                      {occupants.map(o => (
                        <span
                          key={o.operatorID}
                          className="occupant-token"
                          title={o.name}
                          style={{ borderColor: getOperatorColor(o.operatorID), color: getOperatorColor(o.operatorID) }}
                        >
                          {o.tokenEmoji}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="gta-sidebar">
          <div className="gta-control-panel">
            <div className="panel-header">
              <span className={`op-dot ${activeOp.isAI ? "ai" : "human"}`} />
              <h3>{activeOp.name}'s Turn</h3>
              <span className="op-capital">${activeOp.kineticCapital} KC</span>
            </div>

            <div className="dice-display-box">
              {diceResult ? (
                <div className="dice-rolls">
                  <span className="dice-die">🎲 {diceResult[0]}</span>
                  <span className="dice-die">🎲 {diceResult[1]}</span>
                  <span className="dice-sum">Total: {diceResult[0] + diceResult[1]}</span>
                </div>
              ) : (
                <p className="dice-prompt">Ready to roll the dice and advance across the 40-node grid.</p>
              )}
            </div>

            <div className="panel-actions">
              {!activeOp.isAI && (
                <>
                  <button
                    type="button"
                    className="gta-primary-btn roll-btn"
                    onClick={handleRollDice}
                    disabled={turnState === "waiting"}
                  >
                    <Dice5 size={18} /> Roll Dice & Move
                  </button>
                  {selectedTile.price > 0 && !selectedTile.ownerId && activeOp.kineticCapital >= selectedTile.price && (
                    <button type="button" className="gta-action-btn buy-btn" onClick={handleBuyProperty}>
                      Acquire Property (${selectedTile.price} KC)
                    </button>
                  )}
                  {selectedTile.ownerId === activeOp.operatorID && selectedTile.category !== "transit" && selectedTile.category !== "utility" && (
                    <button type="button" className="gta-action-btn upgrade-btn" onClick={() => handleUpgradeProperty(selectedTile.id)}>
                      {selectedTile.solarNodes < 4 ? `Deploy Solar Node ($${selectedTile.solarCost} KC)` : selectedTile.hasApexCommandCenter ? "Max Upgraded" : `Upgrade to Master Command ($${selectedTile.solarCost * 2} KC)`}
                    </button>
                  )}
                  <button type="button" className="gta-secondary-btn" onClick={handleEndTurn}>
                    End Turn
                  </button>
                </>
              )}
              {activeOp.isAI && (
                <div className="ai-waiting-notice">
                  <span className="spinner-dot" /> AI Operator {activeOp.name} is executing strategy...
                </div>
              )}
            </div>
          </div>

          <div className="gta-selected-inspector">
            <h4>Selected Node: {selectedTile.name}</h4>
            <p>{selectedTile.subtitle}</p>
            {selectedTile.price > 0 && (
              <div className="inspector-stats">
                <span>Acquisition Cost: <b>${selectedTile.price} KC</b></span>
                <span>Base Rent: <b>${selectedTile.baseRent} KC</b></span>
                {selectedTile.ownerId ? (
                  <span>Owner: <b>{operators.find(o => o.operatorID === selectedTile.ownerId)?.name}</b></span>
                ) : (
                  <span className="unowned">Status: Unowned</span>
                )}
              </div>
            )}
          </div>

          <div className="gta-standings-card">
            <h4>Operator Standings ($KC)</h4>
            <div className="standings-list">
              {operators.map(op => (
                <div key={op.operatorID} className={`standing-row ${op.operatorID === activeOp.operatorID ? "active" : ""}`}>
                  <span>{op.tokenEmoji} <b>{op.name}</b></span>
                  <span>${op.kineticCapital} KC</span>
                </div>
              ))}
            </div>
          </div>

          <div className="gta-ledger-card">
            <h4>Simulation Ledger</h4>
            <div className="ledger-scroll">
              {ledger.map((entry, i) => (
                <p key={i}>• {entry}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {activeModalCard && (
        <div className="tactical-modal-overlay">
          <div className="tactical-modal">
            <h3>Tactical Card Drawn</h3>
            <p className="card-text">"{activeModalCard.description}"</p>
            <button type="button" className="gta-primary-btn" onClick={() => setActiveModalCard(null)}>
              Acknowledge & Continue
            </button>
          </div>
        </div>
      )}

      <ProductionCredit />
    </main>
  );
}
