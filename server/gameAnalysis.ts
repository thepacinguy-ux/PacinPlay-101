import { Chess } from "chess.js";
import type { StoredMove } from "./chessEngine";

export interface GameAnalysis {
  summary: string;
  improvements: string[];
  successes: string[];
}

const OPPONENT_NAMES: Record<string, string> = {
  demmy: "Demmy",
  ohelle: "OhElle",
  whistlekid: "OhElle",
  ryegee: "Rye Gee",
  kaygee: "Kay Gee",
  jalissagee: "Jalisa Gee",
  ayegee: "Aye Gee",
  onyx: "Onyx",
  electrojen: "Electro Jen",
  electojen: "Electro Jen",
  vex: "Electro Jen",
  daylynn: "Daylynn",
  tee: "Tee",
};

function opponentName(opponent: string): string {
  return OPPONENT_NAMES[opponent.toLowerCase()] ?? opponent.charAt(0).toUpperCase() + opponent.slice(1);
}

function uniquePadded(items: string[], fallbacks: string[], count: number): string[] {
  const result: string[] = [];
  for (const item of [...items, ...fallbacks]) {
    if (!result.includes(item)) result.push(item);
    if (result.length === count) break;
  }
  return result;
}

export function analyzeGameplay(
  moves: StoredMove[],
  playerColor: "white" | "black",
  result: string | null,
  opponent: string,
): GameAnalysis {
  const playerMoves = moves.filter((move) => move.color === playerColor);
  const moveCount = moves.length;
  const playerMoveCount = playerMoves.length;
  const isWin = Boolean(result?.toLowerCase().includes(`${playerColor} wins`));
  const isStalemate = Boolean(result?.toLowerCase().includes("stalemate"));
  const isCheckmate = Boolean(result?.toLowerCase().includes("checkmate"));
  const board = new Chess();
  let captureCount = 0;
  let checkCount = 0;

  for (const move of moves) {
    board.move(move.san);
    if (move.san.includes("x")) captureCount += move.color === playerColor ? 1 : 0;
    if (move.color === playerColor && (move.san.includes("+") || move.san.includes("#"))) checkCount++;
  }

  const playerCaptures = playerMoves.filter((move) => move.san.includes("x")).length;
  const pawnMoves = playerMoves.filter((move) => /^[a-h][1-8]/.test(move.san) || move.san.startsWith("O-O")).length;
  const minorDevelopments = playerMoves.filter((move) => /^[NB]/.test(move.san)).length;
  const castled = playerMoves.some((move) => move.san.startsWith("O-O"));
  const opponentLabel = opponentName(opponent);

  const successCandidates: string[] = [];
  if (playerMoveCount > 0) successCandidates.push(`You maintained a legal move sequence for ${playerMoveCount} turns.`);
  if (playerCaptures > 0) successCandidates.push(`You converted ${playerCaptures} exchange${playerCaptures === 1 ? "" : "s"} into tangible material progress.`);
  if (checkCount > 0) successCandidates.push(`You created ${checkCount} forcing check${checkCount === 1 ? "" : "s"} instead of only making quiet moves.`);
  if (minorDevelopments >= 2) successCandidates.push("Your minor pieces entered the game and helped share the workload.");
  if (castled) successCandidates.push("You gave your king a safer home by castling.");
  if (playerMoveCount <= 30 && isWin) successCandidates.push("You kept the winning plan compact and converted before the position became unwieldy.");
  if (isStalemate) successCandidates.push("You found enough defensive resources to prevent a forced loss.");
  if (isCheckmate && !isWin) successCandidates.push("You kept looking for practical chances even while defending a difficult position.");
  if (successCandidates.length === 0) successCandidates.push("You completed the practice sequence and kept attention on the board.");

  const improvementCandidates: string[] = [];
  if (playerMoveCount < 6) improvementCandidates.push("Use the opening to develop both knights and a bishop before moving the same piece repeatedly.");
  if (minorDevelopments < 2) improvementCandidates.push("Bring more minor pieces toward active squares so your attack is supported by the whole army.");
  if (!castled && playerMoveCount >= 6) improvementCandidates.push("Plan king safety earlier: castle when practical or create a clear shelter before opening the center.");
  if (playerCaptures === 0) improvementCandidates.push("After every opponent move, scan checks, captures, and threats before choosing a quiet plan.");
  if (checkCount === 0 && playerMoveCount >= 5) improvementCandidates.push("Look for forcing checks that gain a tempo and make the opponent answer your idea.");
  if (pawnMoves > playerMoveCount * 0.5) improvementCandidates.push("Balance pawn advances with piece development; extra space matters most when your pieces can use it.");
  if (playerCaptures >= 4) improvementCandidates.push("Before exchanging again, compare king safety, activity, and the resulting endgame rather than counting captures alone.");
  if (playerMoveCount > 35) improvementCandidates.push("When the position becomes crowded, identify one concrete plan instead of spending tempi on disconnected improvements.");
  if (isCheckmate && !isWin) improvementCandidates.push("Review the final three moves and identify the first moment when an escape square or defensive interposition was available.");
  if (isStalemate) improvementCandidates.push("When you have the advantage, preserve at least one legal move for the opponent so the position does not freeze into stalemate.");
  if (!isWin && !isStalemate) improvementCandidates.push("Use the move log to revisit one turning point and compare your move with the opponent’s most forcing reply.");

  const improvementFallbacks = [
    "Compare candidate moves by checks, captures, threats, and the opponent’s strongest reply.",
    "Practice converting a small advantage in simplified positions instead of rushing for a flashy finish.",
    "Keep a short mental checklist for loose pieces, pinned defenders, and newly opened lines.",
    "Study one recurring pattern from this game and deliberately look for it in your next practice match.",
  ];

  const summary = generateSummary({
    playerMoveCount,
    playerCaptures,
    checkCount,
    castled,
    opponentLabel,
    isWin,
    isStalemate,
    isCheckmate,
    moveCount,
  });

  return {
    summary,
    improvements: uniquePadded(improvementCandidates, improvementFallbacks, 3),
    successes: uniquePadded(successCandidates, [
      "You kept the position playable and continued making deliberate decisions.",
      "You used the move history as a useful record of your decision-making.",
      "You showed persistence against a specialized PacingChess opponent.",
      `You gained practical experience against ${opponentLabel}.`,
    ], 4),
  };
}

type SummaryInput = {
  playerMoveCount: number;
  playerCaptures: number;
  checkCount: number;
  castled: boolean;
  opponentLabel: string;
  isWin: boolean;
  isStalemate: boolean;
  isCheckmate: boolean;
  moveCount: number;
};

function generateSummary({ playerMoveCount, playerCaptures, checkCount, castled, opponentLabel, isWin, isStalemate, isCheckmate, moveCount }: SummaryInput): string {
  const activity = [
    `${playerCaptures} capture${playerCaptures === 1 ? "" : "s"}`,
    `${checkCount} check${checkCount === 1 ? "" : "s"}`,
    castled ? "king safety through castling" : "a king that stayed central",
  ];

  if (isWin) {
    return `You beat ${opponentLabel} after ${playerMoveCount} of your moves. The result was shaped by ${activity[0]}, ${activity[1]}, and ${activity[2]}; together they show how your practical choices built enough pressure to finish the game. Your next step is to preserve that clarity when the position becomes more tactical.`;
  }
  if (isStalemate) {
    return `Your game with ${opponentLabel} ended in stalemate after ${playerMoveCount} of your moves. You demonstrated resistance through ${activity[0]} and ${activity[2]}, but the final position ran out of legal progress. Use this result to practice converting space and material advantages while keeping the opponent’s king mobile.`;
  }
  if (isCheckmate) {
    return `${opponentLabel} eventually reached checkmate after a ${moveCount}-move battle. You still created ${activity[0]} and ${activity[1]}, which gives you concrete material to study rather than a vague result to dismiss. Focus your review on the first forcing sequence that reduced your king’s options.`;
  }
  return `This ${moveCount}-move game against ${opponentLabel} gave you a useful practice position. You recorded ${activity[0]} and ${activity[1]}, while ${activity[2]} describes the main structural theme. Replaying one turning point with the opponent’s strongest reply in mind will make the next session more deliberate.`;
}
