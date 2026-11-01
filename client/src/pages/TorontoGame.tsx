import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "wouter";
import { ArrowLeft, Dice5, Sparkles, RotateCcw, MapPin, Building2, UsersRound } from "lucide-react";
import { PACINGPOLY_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import ProductionCredit from "@/components/ProductionCredit";
import UserProfileEditor from "@/components/UserProfileEditor";
import { useHaptics } from "@/contexts/HapticsContext";
import { readUserProfile, type UserProfile } from "@shared/userProfile";
import { getPacinPolyDifficulty, PACINPOLY_DIFFICULTIES, type PacinPolyDifficultyId } from "@shared/pacinPoly";
import {
  PACINPOLY_BOARD,
  PropertyNode,
  Operator,
  TacticalCard,
  TACTICAL_CARDS,
  calculateRent,
  migrateTorontoSave,
  getPacinPolyBoardCoordinate,
  PACINPOLY_AVATARS,
  PACINPOLY_AI_ROSTER,
  createPacinPolyOperators,
  createPacinPolyLocalOperators,
  migratePacinPolyOperators,
  type PacinPolyAIProfile
} from "../../../shared/torontoBoard";

const LOCAL_STORAGE_KEY = "pacingpoly-gta-save-v2";
const AVATAR_STORAGE_KEY = "pacingpoly-selected-avatar";

const OPERATOR_COLORS: Record<string, string> = {
  human: "#f97316",
  demmy: "#334155",
  ohelle: "#dc2626",
  ryegee: "#64748b",
  kaygee: "#9333ea",
  jalissagee: "#f59e0b",
  ayegee: "#eab308",
  onyx: "#db2777",
  electrojen: "#0891b2",
  daylynn: "#2563eb",
  tee: "#f97316",
};

const getOperatorColor = (operatorID: string, tokenEmoji?: string) => {
  const avatarColor = PACINPOLY_AVATARS.find((avatar) => avatar.emoji === tokenEmoji)?.color;
  return avatarColor || OPERATOR_COLORS[operatorID] || "#0f172a";
};

const PACINPOLY_NODE_ICONS: Record<number, string> = {
  0: "🚦", 1: "🎨", 2: "❓", 3: "🏠", 4: "💸", 5: "🚉", 6: "🏖️", 7: "❓", 8: "🛍️", 9: "🎭",
  10: "🧠", 11: "🏭", 12: "☀️", 13: "🌳", 14: "⛴️", 15: "🚌", 16: "🏢", 17: "❓", 18: "❤️", 19: "🌿",
  20: "🏛️", 21: "🛒", 22: "❓", 23: "🥡", 24: "🌸", 25: "🚆", 26: "🦌", 27: "🏬", 28: "🎧", 29: "⚾",
  30: "💥", 31: "📍", 32: "💼", 33: "❓", 34: "🚈", 35: "🗼", 36: "❓", 37: "📸", 38: "💰", 39: "📻",
};

function getColorSetStatus(tile: PropertyNode, operator: Operator, board: PropertyNode[]) {
  const members = board.filter((node) => node.price > 0 && node.subtitle === tile.subtitle);
  const owned = members.filter((node) => operator.ownedAssets.includes(node.id));
  const minNodes = members.length ? Math.min(...members.map((node) => node.solarNodes)) : 0;
  const allFour = members.length > 0 && members.every((node) => node.solarNodes >= 4);
  return { members, owned, complete: members.length < 2 || owned.length === members.length, minNodes, allFour };
}

const DICE_FACES = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

const DEFAULT_OPPONENT_IDS = ["demmy", "ohelle"];

function readSavedDifficultyId(): PacinPolyDifficultyId {
  if (typeof window === "undefined") return "standard";
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    return getPacinPolyDifficulty(parsed?.difficultyId).id;
  } catch {
    return "standard";
  }
}

function readSavedOpponentIds(): string[] | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    const ids = Array.isArray(parsed?.selectedOpponentIds) ? parsed.selectedOpponentIds.filter((id: unknown): id is string => typeof id === "string") : [];
    return ids.length >= 2 && ids.length <= 6 ? ids : undefined;
  } catch {
    return undefined;
  }
}

export default function TorontoGame() {
  const { vibrate } = useHaptics();
  const [playerProfile, setPlayerProfile] = useState<UserProfile>(() => readUserProfile());
  const [difficultyId, setDifficultyId] = useState<PacinPolyDifficultyId>(() => readSavedDifficultyId());
  const difficulty = getPacinPolyDifficulty(difficultyId);
  const [selectedOpponentIds, setSelectedOpponentIds] = useState<string[]>(() => readSavedOpponentIds() || DEFAULT_OPPONENT_IDS);
  const [tableMode, setTableMode] = useState<"ai" | "local">("ai");
  const [localPlayerCount, setLocalPlayerCount] = useState(4);
  const [walletOpen, setWalletOpen] = useState(false);
  const [board, setBoard] = useState<PropertyNode[]>(() => {
    if (typeof window === "undefined") return PACINPOLY_BOARD;
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.board)) {
          const migratedBoard = migrateTorontoSave(parsed.board);
          if (migratedBoard.length >= 40) return migratedBoard;
        }
      }
    } catch {
      // fallback
    }
    return PACINPOLY_BOARD;
  });

  const [operators, setOperators] = useState<Operator[]>(() => {
    const profile = readUserProfile();
    const savedDifficulty = typeof window === "undefined" ? getPacinPolyDifficulty("standard") : getPacinPolyDifficulty(readSavedDifficultyId());
    const selectedAvatar = typeof window === "undefined" ? "fox" : localStorage.getItem(AVATAR_STORAGE_KEY) || profile.avatarId;
    if (typeof window === "undefined") return createPacinPolyOperators(selectedAvatar);
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.operators)) {
          const migratedOperators = migratePacinPolyOperators(parsed.operators, parsed.humanAvatarId || selectedAvatar, parsed.humanName || profile.name, Array.isArray(parsed.selectedOpponentIds) ? parsed.selectedOpponentIds : undefined, { startingCapital: savedDifficulty.startingCapital, humanBadgeColor: parsed.playerProfile?.badgeColor || profile.badgeColor });
          if (migratedOperators.length >= 2) return migratedOperators;
        }
      }
    } catch {
      // fallback
    }
    return createPacinPolyOperators(selectedAvatar);
  });

  const [activeOperatorIndex, setActiveOperatorIndex] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Number.isInteger(parsed.activeOperatorIndex) && parsed.activeOperatorIndex >= 0) return parsed.activeOperatorIndex;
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

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("pacinpoly:sound") !== "false";
  });
  const [gameSpeed, setGameSpeed] = useState<"fast" | "med" | "slow">("med");

  const [diceResult, setDiceResult] = useState<[number, number] | null>(null);
  const [isRollingDice, setIsRollingDice] = useState(false);
  const [isMovingToken, setIsMovingToken] = useState(false);
  const [turnState, setTurnState] = useState<"rolled" | "decided" | "waiting">("rolled");
  const [aiWatchdogVisible, setAiWatchdogVisible] = useState(false);
  const [aiWatchdogMessage, setAiWatchdogMessage] = useState("");

  const playSound = (_type: string) => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(350, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // AudioContext unavailable
    }
  };
  const [selectedTileId, setSelectedTileId] = useState<number>(0);
  const [ledger, setLedger] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["Welcome to PacinPoly. Roll dice and build your Kinetic Capital portfolio."];
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.ledger) return parsed.ledger;
      }
    } catch {
      // fallback
    }
    return ["Welcome to PacinPoly. Roll dice and build your Kinetic Capital portfolio."];
  });

  const [activeModalCard, setActiveModalCard] = useState<TacticalCard | null>(null);
  const [simulationOver, setSimulationOver] = useState(false);
  const [setupMode, setSetupMode] = useState<boolean>(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("setup") === "1");
  const [chosenAvatarId, setChosenAvatarId] = useState<string>(() => {
    if (typeof window === "undefined") return "fox";
    return localStorage.getItem(AVATAR_STORAGE_KEY) || readUserProfile().avatarId;
  });
  const aiTimerRef = useRef<number | null>(null);
  const rollTimerRef = useRef<number | null>(null);
  const movementIntervalRef = useRef<number | null>(null);
  const aiHandoffTimerRef = useRef<number | null>(null);
  const aiWatchdogTimerRef = useRef<number | null>(null);
  const aiTurnStartedAtRef = useRef<number | null>(null);
  const aiRecoveryRef = useRef(false);
  const aiRecoveryAttemptedRef = useRef(false);
  const rollingRef = useRef(false);
  const movingRef = useRef(false);
  const simulationCueRef = useRef(false);

  const clearPendingTurnTimers = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (rollTimerRef.current !== null) {
      window.clearTimeout(rollTimerRef.current);
      rollTimerRef.current = null;
    }
    if (movementIntervalRef.current !== null) {
      window.clearInterval(movementIntervalRef.current);
      movementIntervalRef.current = null;
    }
    if (aiHandoffTimerRef.current !== null) {
      window.clearTimeout(aiHandoffTimerRef.current);
      aiHandoffTimerRef.current = null;
    }
    if (aiWatchdogTimerRef.current !== null) {
      window.clearInterval(aiWatchdogTimerRef.current);
      aiWatchdogTimerRef.current = null;
    }
    aiTurnStartedAtRef.current = null;
    aiRecoveryRef.current = false;
    setAiWatchdogVisible(false);
    rollingRef.current = false;
    movingRef.current = false;
  }, []);

  const saveGame = useCallback((newBoard: PropertyNode[], newOps: Operator[], newIndex: number, newTurns: number, newLedger: string[]) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({ board: newBoard, operators: newOps, humanAvatarId: chosenAvatarId, humanName: playerProfile.name, playerProfile, selectedOpponentIds, tableMode, localPlayerCount, difficultyId, activeOperatorIndex: newIndex, turnCount: newTurns, ledger: newLedger })
      );
    } catch {
      // storage blocked
    }
  }, [chosenAvatarId, playerProfile, selectedOpponentIds, tableMode, localPlayerCount, difficultyId]);

  const addLedger = (msg: string) => {
    setLedger(prev => [msg, ...prev.slice(0, 39)]);
  };

  const safeActiveOperatorIndex = operators.length > 0 ? Math.min(Math.max(activeOperatorIndex, 0), operators.length - 1) : 0;
  const activeOp = operators[safeActiveOperatorIndex] || operators[0];
  const humanOp = operators.find((operator) => !operator.isAI) || operators[0];
  const selectedTile = board.find(b => b.id === selectedTileId) || board[0];
  const selectedColorSet = getColorSetStatus(selectedTile, activeOp, board);
  const getOperatorNetWorth = (operator: Operator) => operator.kineticCapital + operator.ownedAssets.reduce((total, assetId) => total + (board.find((tile) => tile.id === assetId)?.price || 0), 0);
  const winner = operators.length > 0 ? operators.reduce((best, operator) => getOperatorNetWorth(operator) > getOperatorNetWorth(best) ? operator : best, operators[0]) : null;

  const handleEndSimulation = () => {
    if (!winner || simulationCueRef.current) return;
    simulationCueRef.current = true;
    if (winner.isAI) sounds.playLoss(); else sounds.playWin();
    clearPendingTurnTimers();
    setIsRollingDice(false);
    setIsMovingToken(false);
    const finalLedger = [`${winner.name} won the simulation with $${getOperatorNetWorth(winner).toLocaleString()} KC net worth.`, ...ledger];
    setLedger(finalLedger);
    saveGame(board, operators, activeOperatorIndex, turnCount, finalLedger);
    setSimulationOver(true);
  };

  const handleProfileSaved = (profile: UserProfile) => {
    setPlayerProfile(profile);
    setChosenAvatarId(profile.avatarId);
    try {
      localStorage.setItem(AVATAR_STORAGE_KEY, profile.avatarId);
    } catch {
      // storage blocked
    }
  };

  const toggleOpponent = (operatorID: string) => {
    setSelectedOpponentIds((current) => {
      if (current.includes(operatorID)) {
        return current.length <= 2 ? current : current.filter((id) => id !== operatorID);
      }
      return current.length >= 6 ? current : [...current, operatorID];
    });
  };

  const startNewGame = () => {
    clearPendingTurnTimers();
    setIsRollingDice(false);
    setIsMovingToken(false);
    setSimulationOver(false);
    simulationCueRef.current = false;
    const freshOps = tableMode === "local"
      ? createPacinPolyLocalOperators(localPlayerCount, chosenAvatarId, playerProfile.name, { startingCapital: difficulty.startingCapital, humanBadgeColor: playerProfile.badgeColor })
      : createPacinPolyOperators(chosenAvatarId, playerProfile.name, selectedOpponentIds, { startingCapital: difficulty.startingCapital, humanBadgeColor: playerProfile.badgeColor });
    const freshBoard = PACINPOLY_BOARD.map(b => ({ ...b, ownerId: null, solarNodes: 0, hasApexCommandCenter: false }));
    setBoard(freshBoard);
    setOperators(freshOps);
    setActiveOperatorIndex(0);
    setTurnCount(1);
    setDiceResult(null);
    setTurnState("rolled");
    setSelectedTileId(0);
    const initialLedger = [`New ${difficulty.name} simulation initialized for ${playerProfile.name}. ${selectedOpponentIds.length} Virtual Opponent operators deployed with $${difficulty.startingCapital.toLocaleString()} KC.`];
    setLedger(initialLedger);
    setSetupMode(false);
    saveGame(freshBoard, freshOps, 0, 1, initialLedger);
  };

  const executeTurnMovement = (opIndex: number, currentBoard: PropertyNode[], currentOps: Operator[]) => {
    const op = currentOps[opIndex];
    if (!op || rollingRef.current || movingRef.current || rollTimerRef.current !== null || movementIntervalRef.current !== null) return;

    rollingRef.current = true;
    setIsRollingDice(true);
    vibrate("progress");
    playSound("dice");

    const r1 = Math.floor(Math.random() * 6) + 1;
    const r2 = Math.floor(Math.random() * 6) + 1;
    setDiceResult([r1, r2]);

    const stepMs = gameSpeed === "fast" ? 100 : gameSpeed === "med" ? 220 : 380;

    rollTimerRef.current = window.setTimeout(() => {
      rollTimerRef.current = null;
      rollingRef.current = false;
      movingRef.current = true;
      setIsRollingDice(false);
      setIsMovingToken(true);

      const rollTotal = r1 + r2;
      let stepsRemaining = rollTotal;
      let currentPos = op.currentPosition;
      let passedGo = false;

      movementIntervalRef.current = window.setInterval(() => {
        if (stepsRemaining > 0) {
          currentPos = (currentPos + 1) % 40;
          if (currentPos === 0) passedGo = true;
          stepsRemaining -= 1;
          playSound("move");

          setOperators((ops) =>
            ops.map((item, idx) => (idx === opIndex ? { ...item, currentPosition: currentPos } : item))
          );
        } else {
          if (movementIntervalRef.current !== null) {
            window.clearInterval(movementIntervalRef.current);
            movementIntervalRef.current = null;
          }
          movingRef.current = false;
          setIsMovingToken(false);

          let newPos = currentPos;
          let newCapital = op.kineticCapital;
          if (passedGo) {
            newCapital += 200;
            vibrate("complete");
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

          if (landedTile.id === 4 || landedTile.id === 38) {
            const taxAmount = landedTile.id === 4 ? 200 : 100;
            newCapital = Math.max(0, newCapital - taxAmount);
            playSound("rent");
            vibrate("error");
            addLedger(`${op.name} paid $${taxAmount} KC ${landedTile.name}.`);
          } else if (landedTile.category === "tactical") {
            const card = TACTICAL_CARDS[Math.floor(Math.random() * TACTICAL_CARDS.length)];
            if (!op.isAI) {
              setActiveModalCard(card);
            }
            if (card.cardType === "reward" && card.amount) {
              newCapital += card.amount;
              playSound("buy");
              addLedger(`${op.name} drew Tactical Reward: "${card.description}" (+${card.amount} KC)`);
            } else if (card.cardType === "penalty" && card.amount) {
              newCapital = Math.max(0, newCapital - card.amount);
              playSound("rent");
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
              } else if (op.isAI && newCapital >= landedTile.price + difficulty.aiPurchaseReserve) {
                updatedBoard = updatedBoard.map(b => b.id === landedTile.id ? { ...b, ownerId: op.operatorID } : b);
                newCapital -= landedTile.price;
                playSound("buy");
                vibrate("complete");
                updatedOps = updatedOps.map((item, idx) => idx === opIndex ? { ...item, kineticCapital: newCapital, ownedAssets: [...item.ownedAssets, landedTile.id] } : item);
                addLedger(`${op.name} acquired ${landedTile.name} for $${landedTile.price} KC.`);
              }
            } else if (landedTile.ownerId !== op.operatorID) {
              const ownerOp = updatedOps.find(o => o.operatorID === landedTile.ownerId);
              const rentAmount = calculateRent(landedTile, updatedBoard, rollTotal);
              newCapital = Math.max(0, newCapital - rentAmount);
              playSound("rent");
              vibrate("error");
              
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
          setTurnState("decided");
          saveGame(updatedBoard, updatedOps, opIndex, turnCount, ledger);

          if (op.isAI && aiHandoffTimerRef.current === null) {
            aiHandoffTimerRef.current = window.setTimeout(() => {
              aiHandoffTimerRef.current = null;
              if (typeof window !== "undefined") {
                handleEndTurn();
              }
            }, gameSpeed === "fast" ? 200 : gameSpeed === "med" ? 350 : 500);
          }
        }
      }, stepMs);
    }, 400);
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
    executeTurnMovement(safeActiveOperatorIndex, board, operators);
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
    vibrate("complete");
    addLedger(`${activeOp.name} purchased ${tile.name} for $${tile.price} KC.`);
    saveGame(updatedBoard, updatedOps, activeOperatorIndex, turnCount, ledger);
  };

  const handleUpgradeProperty = (tileId: number) => {
    const tile = board.find(b => b.id === tileId);
    if (!tile || tile.ownerId !== activeOp.operatorID) return;

    if (tile.solarNodes < 4) {
      const colorSet = getColorSetStatus(tile, activeOp, board);
      if (!colorSet.complete) {
        addLedger(`Solar Node locked: complete the ${tile.subtitle} color set first (${colorSet.owned.length}/${colorSet.members.length} owned).`);
        return;
      }
      if (tile.solarNodes > colorSet.minNodes) {
        addLedger(`Even-building rule: build the ${tile.subtitle} properties evenly before adding another Solar Node here.`);
        return;
      }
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
      const colorSet = getColorSetStatus(tile, activeOp, board);
      if (!colorSet.allFour) {
        addLedger(`Master Command locked: every ${tile.subtitle} property needs 4 Solar Nodes first.`);
        return;
      }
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
    if (isRollingDice || isMovingToken) return;
    if (aiHandoffTimerRef.current !== null) {
      window.clearTimeout(aiHandoffTimerRef.current);
      aiHandoffTimerRef.current = null;
    }
    if (operators.length === 0) return;
    const nextIndex = (safeActiveOperatorIndex + 1) % operators.length;
    const nextTurnCount = nextIndex === 0 ? turnCount + 1 : turnCount;
    setActiveOperatorIndex(nextIndex);
    setTurnCount(nextTurnCount);
    setDiceResult(null);
    setTurnState("rolled");
    setActiveModalCard(null);
    saveGame(board, operators, nextIndex, nextTurnCount, ledger);
  };

  const recoverStalledAiTurn = useCallback(() => {
    const stalledOperator = operators[safeActiveOperatorIndex];
    if (!stalledOperator?.isAI || aiRecoveryRef.current || simulationOver) return;
    aiRecoveryRef.current = true;
    if (aiTimerRef.current !== null) { window.clearTimeout(aiTimerRef.current); aiTimerRef.current = null; }
    if (rollTimerRef.current !== null) { window.clearTimeout(rollTimerRef.current); rollTimerRef.current = null; }
    if (movementIntervalRef.current !== null) { window.clearInterval(movementIntervalRef.current); movementIntervalRef.current = null; }
    if (aiHandoffTimerRef.current !== null) { window.clearTimeout(aiHandoffTimerRef.current); aiHandoffTimerRef.current = null; }
    rollingRef.current = false;
    movingRef.current = false;
    setIsRollingDice(false);
    setIsMovingToken(false);
    setAiWatchdogVisible(true);
    playSound("recover");

    if (!aiRecoveryAttemptedRef.current) {
      aiRecoveryAttemptedRef.current = true;
      setTurnState("waiting");
      setAiWatchdogMessage(`${stalledOperator.name} response stalled. Re-running a safe roll and landing resolution.`);
      addLedger(`${stalledOperator.name} Virtual Opponent turn stalled; retrying the legal roll, purchase, and handoff sequence.`);
      aiTurnStartedAtRef.current = Date.now();
      aiHandoffTimerRef.current = window.setTimeout(() => {
        aiHandoffTimerRef.current = null;
        aiRecoveryRef.current = false;
        executeTurnMovement(safeActiveOperatorIndex, board, operators);
      }, 180);
      return;
    }

    aiTurnStartedAtRef.current = null;
    setTurnState("decided");
    setAiWatchdogMessage(`${stalledOperator.name} exceeded the retry window. Manual turn recovery is ready.`);
    addLedger(`${stalledOperator.name} Virtual Opponent turn was safely paused after a second stalled response window.`);
    aiHandoffTimerRef.current = window.setTimeout(() => {
      aiHandoffTimerRef.current = null;
      handleEndTurn();
      aiRecoveryRef.current = false;
      setAiWatchdogVisible(false);
      setAiWatchdogMessage("");
    }, 180);
  }, [operators, safeActiveOperatorIndex, simulationOver, addLedger, playSound, handleEndTurn, board, executeTurnMovement]);

  useEffect(() => {
    const op = operators[activeOperatorIndex];
    if (op?.isAI && turnState === "rolled") {
      setTurnState("waiting");
      return;
    }
    if (!op?.isAI || turnState !== "waiting" || aiTimerRef.current !== null || simulationOver) return;
    aiTimerRef.current = window.setTimeout(() => {
      aiTimerRef.current = null;
      executeTurnMovement(safeActiveOperatorIndex, board, operators);
    }, difficulty.aiTurnDelayMs);
    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [activeOperatorIndex, turnState, difficulty.aiTurnDelayMs, simulationOver]);

  useEffect(() => {
    const op = operators[safeActiveOperatorIndex];
    if (!op?.isAI || turnState !== "waiting" || simulationOver) {
      if (aiWatchdogTimerRef.current !== null) { window.clearInterval(aiWatchdogTimerRef.current); aiWatchdogTimerRef.current = null; }
      aiTurnStartedAtRef.current = null;
      return;
    }
    aiTurnStartedAtRef.current = Date.now();
    aiRecoveryAttemptedRef.current = false;
    setAiWatchdogVisible(false);
    setAiWatchdogMessage("");
    aiWatchdogTimerRef.current = window.setInterval(() => {
      const elapsed = aiTurnStartedAtRef.current ? Date.now() - aiTurnStartedAtRef.current : 0;
      if (elapsed >= 7000 && !aiRecoveryRef.current) {
        setAiWatchdogVisible(true);
        setAiWatchdogMessage(`${op.name} is taking longer than expected. You can recover the turn safely.`);
      }
      if (elapsed >= 15000 && !aiRecoveryRef.current) recoverStalledAiTurn();
    }, 500);
    return () => {
      if (aiWatchdogTimerRef.current !== null) { window.clearInterval(aiWatchdogTimerRef.current); aiWatchdogTimerRef.current = null; }
      aiTurnStartedAtRef.current = null;
    };
  }, [operators, safeActiveOperatorIndex, turnState, simulationOver, recoverStalledAiTurn]);

  useEffect(() => () => {
    clearPendingTurnTimers();
  }, [clearPendingTurnTimers]);

  useEffect(() => {
    return () => {
      if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
      if (rollTimerRef.current !== null) window.clearTimeout(rollTimerRef.current);
      if (movementIntervalRef.current !== null) window.clearInterval(movementIntervalRef.current);
      if (aiHandoffTimerRef.current !== null) window.clearTimeout(aiHandoffTimerRef.current);
      aiTimerRef.current = null;
      rollTimerRef.current = null;
      movementIntervalRef.current = null;
      aiHandoffTimerRef.current = null;
    };
  }, []);

  return (
    <main className="gta-game-shell">
      <header className="gta-topbar">
        <Link href="/" className="gta-back-link"><ArrowLeft size={16} /> PacinGame Hub</Link>
        <div className="gta-wordmark">
          <img className="gta-logo-img" src={PACINGPOLY_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
          <span>PACINPOLY <b>GTA EDITION</b></span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-neutral-900 border border-neutral-700 rounded p-0.5 text-xs">
            <button
              type="button"
              className={`px-2 py-1 rounded font-bold transition ${gameSpeed === "fast" ? "bg-orange-500 text-white" : "text-neutral-400 hover:text-white"}`}
              onClick={() => setGameSpeed("fast")}
            >
              Fast
            </button>
            <button
              type="button"
              className={`px-2 py-1 rounded font-bold transition ${gameSpeed === "med" ? "bg-orange-500 text-white" : "text-neutral-400 hover:text-white"}`}
              onClick={() => setGameSpeed("med")}
            >
              Med
            </button>
            <button
              type="button"
              className={`px-2 py-1 rounded font-bold transition ${gameSpeed === "slow" ? "bg-orange-500 text-white" : "text-neutral-400 hover:text-white"}`}
              onClick={() => setGameSpeed("slow")}
            >
              Slow
            </button>
          </div>
          <button
            type="button"
            className="px-3 py-1.5 text-xs font-semibold rounded bg-neutral-800 text-orange-400 border border-orange-500/30 hover:bg-neutral-700 transition"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              localStorage.setItem("pacinpoly:sound", String(next));
            }}
          >
            {soundEnabled ? "🔊 ON" : "🔇 OFF"}
          </button>
          <button type="button" className="gta-wallet-btn" onClick={() => setWalletOpen(true)}>
            💼 Wallet
          </button>
          <button type="button" className="gta-setup-btn" onClick={() => setSetupMode(!setupMode)}>
            {setupMode ? "Close Setup" : "New Simulation"}
          </button>
        </div>
      </header>

      {setupMode ? (
        <section className="gta-setup-modal">
          <div className="gta-setup-card gta-setup-card-expanded">
            <div className="gta-setup-title-row">
              <div>
                <span className="gta-setup-kicker"><UsersRound size={14} /> NEW GAME SETUP</span>
                <h2>Build your GTA table</h2>
                <p>Set your player identity, then choose 2–6 PacinChess-aligned Virtual Opponents for this simulation.</p>
              </div>
              <span className="gta-setup-count">{selectedOpponentIds.length} AI</span>
            </div>

            <UserProfileEditor compact onSaved={handleProfileSaved} />

            <div className="gta-mode-setup" role="group" aria-label="Game mode">
              <div className="gta-opponent-heading">
                <div>
                  <h3>Choose table format</h3>
                  <p>Use Virtual Opponent practice or pass the device between local operators.</p>
                </div>
                <span>{tableMode === "ai" ? `${selectedOpponentIds.length} Virtual Opponent rivals` : `${localPlayerCount} local operators`}</span>
              </div>
              <div className="gta-mode-grid">
                <button type="button" className={`gta-mode-card ${tableMode === "ai" ? "is-selected" : ""}`} onClick={() => setTableMode("ai")} aria-pressed={tableMode === "ai"}>
                  <strong>Single Player vs Virtual Opponent</strong><span>Keep the PacinChess-aligned tactical roster.</span>
                </button>
                <button type="button" className={`gta-mode-card ${tableMode === "local" ? "is-selected" : ""}`} onClick={() => setTableMode("local")} aria-pressed={tableMode === "local"}>
                  <strong>Local Pass &amp; Play</strong><span>Configure a shared table for 4–8 human operators.</span>
                </button>
              </div>
              {tableMode === "local" && (
                <label className="gta-local-count">Total local players
                  <select value={localPlayerCount} onChange={(event) => setLocalPlayerCount(Number(event.target.value))}>
                    {[4, 5, 6, 7, 8].map((count) => <option key={count} value={count}>{count} players</option>)}
                  </select>
                </label>
              )}
            </div>

            <div className="gta-difficulty-setup">
              <div className="gta-opponent-heading">
                <div>
                  <h3>Choose table difficulty</h3>
                  <p>Difficulty changes starting capital, Virtual Opponent purchase reserves, and the tempo of Virtual Opponent turns.</p>
                </div>
                <span>{difficulty.subtitle}</span>
              </div>
              <div className="gta-difficulty-grid">
                {PACINPOLY_DIFFICULTIES.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`gta-difficulty-card ${difficultyId === preset.id ? "is-selected" : ""}`}
                    onClick={() => setDifficultyId(preset.id)}
                    aria-pressed={difficultyId === preset.id}
                  >
                    <strong>{preset.name}</strong>
                    <span>{preset.subtitle}</span>
                    <small>{preset.description}</small>
                  </button>
                ))}
              </div>
            </div>

            {tableMode === "ai" && <div className="gta-opponent-setup">
              <div className="gta-opponent-heading">
                <div>
                  <h3>Choose your opponents</h3>
                  <p>Select between 2 and 6 operators. Each card shows the opponent’s PacinChess profile.</p>
                </div>
                <span>{selectedOpponentIds.length} / 6 selected</span>
              </div>
              <div className="gta-opponent-grid">
                {PACINPOLY_AI_ROSTER.map((profile) => {
                  const avatar = PACINPOLY_AVATARS.find((candidate) => candidate.id === profile.avatarId) || PACINPOLY_AVATARS[0];
                  const isSelected = selectedOpponentIds.includes(profile.operatorID);
                  const atMinimum = selectedOpponentIds.length <= 2 && isSelected;
                  const atMaximum = selectedOpponentIds.length >= 6 && !isSelected;
                  return (
                    <button
                      key={profile.operatorID}
                      type="button"
                      className={`gta-opponent-card ${isSelected ? "is-selected" : ""}`}
                      onClick={() => toggleOpponent(profile.operatorID)}
                      disabled={atMinimum || atMaximum}
                      aria-pressed={isSelected}
                    >
                      <div className="gta-opponent-card-header">
                        <span className="gta-opponent-avatar" style={{ borderColor: avatar.color, backgroundColor: `${avatar.color}18` }}>{avatar.emoji}</span>
                        <span className="gta-opponent-card-title"><strong>{profile.name}</strong><small>{profile.subtitle}</small></span>
                        <span className="gta-opponent-difficulty">D{profile.difficulty}</span>
                      </div>
                      <p>{profile.description}</p>
                      <span className="gta-opponent-select-state">{isSelected ? "Selected for table" : "Add opponent"}</span>
                    </button>
                  );
                })}
              </div>
            </div>}

            <button type="button" className="gta-primary-btn" onClick={startNewGame} disabled={tableMode === "ai" ? selectedOpponentIds.length < 2 : localPlayerCount < 4}>
              Launch {tableMode === "ai" ? `Simulation with ${selectedOpponentIds.length} Opponent${selectedOpponentIds.length === 1 ? "" : "s"}` : `Local Table with ${localPlayerCount} Players`}
            </button>
          </div>
        </section>
      ) : null}

      {walletOpen && humanOp && (
        <div className="gta-wallet-overlay" role="dialog" aria-modal="true" aria-label="Player wallet">
          <div className="gta-wallet-modal">
            <div className="gta-wallet-heading"><div><span className="board-center-kicker">OPERATOR WALLET</span><h2>{humanOp.name}</h2></div><button type="button" className="gta-wallet-close" onClick={() => setWalletOpen(false)} aria-label="Close wallet">×</button></div>
            <div className="gta-wallet-balance">${humanOp.kineticCapital.toLocaleString()} <span>KC available</span></div>
            <h3>Properties Owned <span>{humanOp.ownedAssets.length}</span></h3>
            {humanOp.ownedAssets.length === 0 ? <p className="gta-wallet-empty">No properties acquired yet. Roll, land, and acquire a node to build your portfolio.</p> : <div className="gta-wallet-list">{humanOp.ownedAssets.map((assetId) => { const property = board.find((tile) => tile.id === assetId); return property ? <div key={property.id} className="gta-wallet-item"><span className="gta-wallet-item-main"><i aria-hidden="true">{PACINPOLY_NODE_ICONS[property.id] || "📍"}</i><span>{property.name}<small>Node #{property.id}</small></span></span><b>${property.price} KC</b></div> : null; })}</div>}
            <h3>Special Cards <span>0</span></h3>
            <p className="gta-wallet-empty">No special cards held. Tactical effects resolve immediately when drawn.</p>
            <button type="button" className="gta-primary-btn" onClick={() => setWalletOpen(false)}>Close Wallet</button>
          </div>
        </div>
      )}

      <section className="gta-hero">
        <div className="pacinpoly-matrix-kicker">TACTICAL BOARD MATRIX · FOUR-OPERATOR VIEW</div>
        <div className="gta-hero-badge"><Sparkles size={14} /> Operational Real-Estate Engine</div>
        <h1>OWN THE <span>6IX.</span></h1>
        <p>Deploy Solar Nodes, command transit stations, extract Kinetic Capital, and outmaneuver rival operators across Greater Toronto.</p>
      </section>

      <details className="pacinpoly-classic-rules">
        <summary><span>CLASSIC RULES // PACINPOLY GTA EDITION</span><span>▼</span></summary>
        <div className="pacinpoly-classic-rules-body">
          <p><strong>Solar Nodes:</strong> complete a colour group before building. Build evenly: no property may have more than one Solar Node more than another property in the group.</p>
          <p><strong>Master Command:</strong> every property in the group must reach four Solar Nodes before a command-center upgrade is available.</p>
          <p><strong>Transit and utilities:</strong> use title-deed rent logic. Mortgaged assets do not collect rent.</p>
          <p><strong>Turn discipline:</strong> resolve the landed node before ending the turn. Doubles grant another turn; three consecutive doubles route the operator to The Mental Sludge.</p>
          <p className="pacinpoly-rule-note">These rules apply to the human operator and all Virtual Opponent operators.</p>
        </div>
      </details>

      <section className="pacinpoly-dashboard" aria-label="PacinPoly operator dashboard">
        {operators.map((operator) => {
          const operatorNet = getOperatorNetWorth(operator);
          const propertyCount = operator.ownedAssets.length;
          const isActive = operator.operatorID === activeOp.operatorID;
          return <article key={operator.operatorID} className={`pacinpoly-player-card ${isActive ? "active" : ""}`}>
            <div className="pacinpoly-player-head"><div><strong>{operator.name}</strong><b>{operator.kineticCapital.toLocaleString()} KC</b></div><div className="pacinpoly-player-token">{operator.tokenEmoji}</div></div>
            <div className="pacinpoly-player-meta"><span>NET {operatorNet.toLocaleString()} KC</span><span>{isActive ? "ACTIVE TURN" : "READY"}</span></div>
            <div className="pacinpoly-property-strip" aria-label={`${propertyCount} properties owned`}>{Array.from({ length: 5 }, (_, index) => <span key={index} className={index < propertyCount ? "owned" : ""} style={index < propertyCount ? { backgroundColor: operator.tokenColor || getOperatorColor(operator.operatorID, operator.tokenEmoji) } : undefined} />)}</div>
          </article>;
        })}
      </section>

      <section className="gta-layout">
        <div className="gta-board-container">
          <div className="gta-board-header">
            <span>PACINPOLY 11×11 MATRIX GRID</span>
            <span className="turn-badge">SIMULATION TURN {turnCount}</span>
          </div>

          <div className="gta-virtual-board" role="application" aria-label="Live PacinPoly 2D board">
            <div className="gta-board-center">
              <span className="board-center-kicker">LIVE PLAY MAP</span>
              <strong>{activeOp.tokenEmoji} {activeOp.name}</strong>
              <small>Node {activeOp.currentPosition} · {selectedTile.name}</small>
              <small className="board-center-capital">{activeOp.kineticCapital.toLocaleString()} KC available · {activeOp.ownedAssets.length} assets</small>
              <div className="board-center-status">
                <span className={`op-dot ${activeOp.isAI ? "ai" : "human"}`} />
                {activeOp.isAI ? "Virtual Opponent calculating" : "Your operator is active"}
              </div>
              <div className={`pacinpoly-live-dice ${isRollingDice ? "is-rolling" : ""}`} aria-live="polite" aria-label={isRollingDice ? "Dice rolling" : diceResult ? `Dice result ${diceResult[0]} and ${diceResult[1]}` : "Dice ready"}>
                <span>{isRollingDice ? "🎲" : diceResult ? `${DICE_FACES[diceResult[0]]} ${diceResult[0]}` : "⚄"}</span>
                <span>{isRollingDice ? "Rolling" : diceResult ? `${DICE_FACES[diceResult[1]]} ${diceResult[1]}` : "⚃"}</span>
                {diceResult && !isRollingDice && <small>Total {diceResult[0] + diceResult[1]} KC vector</small>}
              </div>
            </div>

            {board.map((tile) => {
              const occupants = operators.filter(o => o.currentPosition === tile.id);
              const owner = operators.find(o => o.operatorID === tile.ownerId);
              const isSelected = selectedTileId === tile.id;
              const coordinate = getPacinPolyBoardCoordinate(tile.id);

              // Determine distinctive color strip based on node category / property set
              let stripColor = "transparent";
              if (tile.category === "tier1") stripColor = "#eab308"; // Amber / Kensington & Yorkville
              else if (tile.category === "tier2") stripColor = "#0ea5e9"; // Sky blue / Parks & Suburbs
              else if (tile.category === "tier3") stripColor = "#a855f7"; // Purple / Downtown & Financial
              else if (tile.category === "apex") stripColor = "#f97316"; // Orange / CN Tower & Hotboxed
              else if (tile.category === "transit") stripColor = "#ef4444"; // Red / GO Transit
              else if (tile.category === "utility") stripColor = "#10b981"; // Emerald / Utilities

              return (
                <div
                  key={tile.id}
                  onClick={() => setSelectedTileId(tile.id)}
                  style={{ gridRow: coordinate.row, gridColumn: coordinate.column }}
                  className={`gta-tile cat-${tile.category} ${isSelected ? "selected" : ""}`}
                  aria-label={`${tile.name}, node ${tile.id}`}
                >
                  {stripColor !== "transparent" && (
                    <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t" style={{ backgroundColor: stripColor }} />
                  )}
                  <div className="tile-top-row pt-1">
                    <span className="tile-id">#{tile.id}</span>
                    {tile.price > 0 && <span className="tile-price">${tile.price}</span>}
                  </div>
                  <h3 className="tile-name">{tile.name}</h3>
                  <p className="tile-subtitle">{tile.subtitle}</p>

                  {owner && (
                      <div className="tile-owner-badge" style={{ borderColor: owner.tokenColor || getOperatorColor(owner.operatorID, owner.tokenEmoji) }}>
                      <span className="owner-pip" style={{ backgroundColor: owner.tokenColor || getOperatorColor(owner.operatorID, owner.tokenEmoji) }} />
                      {owner.tokenEmoji} {owner.name}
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
                          style={{ borderColor: o.tokenColor || getOperatorColor(o.operatorID, o.tokenEmoji), color: o.tokenColor || getOperatorColor(o.operatorID, o.tokenEmoji), backgroundColor: `${o.tokenColor || getOperatorColor(o.operatorID, o.tokenEmoji)}18` }}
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

            <div className="dice-display-box" style={{ background: "rgba(0,0,0,0.4)", border: "2px solid #f97316", borderRadius: "10px", padding: "12px", textAlign: "center", margin: "10px 0" }}>
              {isRollingDice ? (
                <div className="dice-rolls" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "12px" }}>
                  <div className="animate-spin text-2xl">🎲</div>
                  <span className="text-sm font-bold text-orange-400 uppercase tracking-wider">Rolling Dice...</span>
                </div>
              ) : diceResult ? (
                <div className="dice-rolls" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                  <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                    <div style={{ width: "45px", height: "45px", background: "#fff", color: "#000", border: "2px solid #000", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", fontWeight: "900", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>
                      {diceResult[0]}
                    </div>
                    <div style={{ width: "45px", height: "45px", background: "#fff", color: "#000", border: "2px solid #000", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", fontWeight: "900", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>
                      {diceResult[1]}
                    </div>
                  </div>
                  <span className="text-xs font-black uppercase text-orange-400 tracking-wide bg-orange-500/10 px-3 py-1 rounded-full border border-orange-500/30">
                    Total Advance: {diceResult[0] + diceResult[1]} Nodes
                  </span>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "center", opacity: 0.6 }}>
                    <div style={{ width: "36px", height: "36px", background: "#27272a", color: "#a1a1aa", border: "1px solid #3f3f46", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", fontWeight: "700" }}>⚅</div>
                    <div style={{ width: "36px", height: "36px", background: "#27272a", color: "#a1a1aa", border: "1px solid #3f3f46", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", fontWeight: "700" }}>⚅</div>
                  </div>
                  <p className="text-xs text-neutral-300 font-medium m-0">Tap Roll Dice to advance across the 40-node grid.</p>
                </div>
              )}
            </div>

            {activeOp.isAI && aiWatchdogVisible && (
              <div className="gta-ai-watchdog" role="status" aria-live="polite">
                <strong>VIRTUAL OPPONENT TURN RECOVERY</strong>
                <span>{aiWatchdogMessage}</span>
                <button type="button" onClick={recoverStalledAiTurn} disabled={aiRecoveryRef.current}>Recover safely</button>
              </div>
            )}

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

                  <div className="mt-4 p-3 rounded bg-neutral-900/80 border border-orange-500/30 text-xs">
                    <h4 className="font-bold text-orange-400 mb-1.5 flex items-center justify-between">
                      <span>YOUR PORTFOLIO & TRADE HUB</span>
                      <span className="text-neutral-400 font-normal">{operators[0].ownedAssets.length} Assets</span>
                    </h4>
                    {operators[0].ownedAssets.length === 0 ? (
                      <p className="text-neutral-400">You own no properties yet. Acquire nodes or trade with Virtual Opponent operators when they land on your assets.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {operators[0].ownedAssets.map(assetId => {
                          const prop = board.find(b => b.id === assetId);
                          if (!prop) return null;
                          return (
                            <div key={prop.id} className="flex items-center justify-between bg-neutral-800/90 px-2.5 py-1.5 rounded border border-neutral-700">
                              <div>
                                <span className="font-semibold text-white">{prop.name}</span>
                                <span className="text-[10px] text-neutral-400 ml-1.5">Node #{prop.id}</span>
                              </div>
                              <span className="text-orange-400 font-mono">${prop.price} KC</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {selectedTile.price > 0 && !selectedTile.ownerId && activeOp.kineticCapital >= selectedTile.price && (
                    <button type="button" className="gta-action-btn buy-btn" onClick={handleBuyProperty}>
                      Acquire Property (${selectedTile.price} KC)
                    </button>
                  )}
                  {selectedTile.ownerId === activeOp.operatorID && selectedTile.category !== "transit" && selectedTile.category !== "utility" && (
                    <>
                      {!selectedColorSet.complete && selectedTile.solarNodes < 4 && <p className="gta-color-set-lock">Solar Nodes locked: own the full {selectedTile.subtitle} color set ({selectedColorSet.owned.length}/{selectedColorSet.members.length}).</p>}
                      {selectedColorSet.complete && selectedTile.solarNodes < 4 && selectedTile.solarNodes > selectedColorSet.minNodes && <p className="gta-color-set-lock">Even-building rule: raise the other {selectedTile.subtitle} properties to {selectedTile.solarNodes} Solar Nodes first.</p>}
                      {selectedColorSet.complete && selectedTile.solarNodes === 4 && !selectedColorSet.allFour && <p className="gta-color-set-lock">Master Command requires 4 Solar Nodes on every {selectedTile.subtitle} property.</p>}
                      <button type="button" className="gta-action-btn upgrade-btn" onClick={() => handleUpgradeProperty(selectedTile.id)} disabled={(selectedTile.solarNodes < 4 && (!selectedColorSet.complete || selectedTile.solarNodes > selectedColorSet.minNodes)) || (selectedTile.solarNodes === 4 && !selectedColorSet.allFour)}>
                        {selectedTile.solarNodes < 4 ? `Deploy Solar Node ($${selectedTile.solarCost} KC)` : selectedTile.hasApexCommandCenter ? "Max Upgraded" : selectedColorSet.allFour ? `Upgrade to Master Command ($${selectedTile.solarCost * 2} KC)` : "Master Command Locked"}
                      </button>
                    </>
                  )}
                  <button type="button" className="gta-secondary-btn" onClick={handleEndTurn}>
                    End Turn
                  </button>
                  <button type="button" className="gta-ceremony-btn" onClick={handleEndSimulation}>
                    Crown Winner & End Simulation
                  </button>
                </>
              )}
              {activeOp.isAI && (
                <div className="ai-waiting-notice">
                  <span className="spinner-dot" /> Virtual Opponent {activeOp.name} is executing strategy...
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
                <div key={op.operatorID} className={`standing-row ${op.operatorID === activeOp.operatorID ? "active" : ""}`} style={{ borderLeftColor: op.tokenColor || getOperatorColor(op.operatorID, op.tokenEmoji) }}>
                  <span className="standing-identity"><span className="standing-avatar" style={{ backgroundColor: `${op.tokenColor || getOperatorColor(op.operatorID, op.tokenEmoji)}20`, borderColor: op.tokenColor || getOperatorColor(op.operatorID, op.tokenEmoji) }}>{op.tokenEmoji}</span> <b>{op.name}</b></span>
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

      <nav className="pacinpoly-bottom-toolbar" aria-label="Property tools">
        <button type="button" onClick={() => addLedger(`${activeOp.name} opened the Mortgage console for owned assets.`)}><span>🏦</span> Mortgage</button>
        <button type="button" onClick={() => addLedger(`${activeOp.name} reviewed unmortgage options.`)}><span>💸</span> Unmortgage</button>
        <button type="button" onClick={() => selectedTile.ownerId === activeOp.operatorID ? handleUpgradeProperty(selectedTile.id) : addLedger("Select one of your owned properties before building.")}><span>🏗️</span> Build</button>
        <button type="button" onClick={() => addLedger(`${activeOp.name} opened the demolish console. No asset was removed.`)}><span>💣</span> Demolish</button>
      </nav>

      {simulationOver && winner && (
        <div className="victory-ceremony-overlay" role="dialog" aria-modal="true" aria-label="PacinPoly victory ceremony">
          <div className="victory-ceremony-card">
            <span className="victory-crown">🏆</span>
            <span className="victory-kicker">SIMULATION COMPLETE · {difficulty.name.toUpperCase()}</span>
            <h2>{winner.name} takes the table</h2>
            <div className="victory-avatar" style={{ borderColor: winner.tokenColor || getOperatorColor(winner.operatorID, winner.tokenEmoji), backgroundColor: `${winner.tokenColor || getOperatorColor(winner.operatorID, winner.tokenEmoji)}18` }}>{winner.tokenEmoji}</div>
            <p className="victory-copy">A decisive PacinPoly run across {selectedOpponentIds.length} Virtual Opponent rivals. The winning operator finishes with the strongest combined Kinetic Capital and owned-property value.</p>
            <div className="victory-stats">
              <span><small>Winner</small><strong>{winner.name}</strong></span>
              <span><small>Net worth</small><strong>${getOperatorNetWorth(winner).toLocaleString()} KC</strong></span>
              <span><small>Properties</small><strong>{winner.ownedAssets.length}</strong></span>
            </div>
            <div className="victory-actions">
              <button type="button" className="gta-primary-btn" onClick={() => { setSimulationOver(false); setSetupMode(true); }}>Configure Rematch</button>
              <button type="button" className="gta-secondary-btn" onClick={() => setSimulationOver(false)}>Review Board</button>
            </div>
          </div>
        </div>
      )}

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
