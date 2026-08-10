import { Chess } from "chess.js";
import type { StoredMove } from "./chessEngine";

export interface GameAnalysis {
  summary: string;
  improvements: string[];
  successes: string[];
}

export function analyzeGameplay(
  moves: StoredMove[],
  playerColor: "white" | "black",
  result: string | null,
  opponent: string,
): GameAnalysis {
  const moveCount = moves.length;
  const playerMoveCount = playerColor === "white" ? Math.ceil(moveCount / 2) : Math.floor(moveCount / 2);
  const isWin = result?.toLowerCase().includes("white") && playerColor === "white" || result?.toLowerCase().includes("black") && playerColor === "black";
  const isStalemate = result?.toLowerCase().includes("stalemate");
  const isCheckmate = result?.toLowerCase().includes("checkmate");

  const board = new Chess();
  let captureCount = 0;
  let checkCount = 0;

  for (const move of moves) {
    board.move(move.san);
    if (move.san.includes("x")) captureCount++;
    if (board.isCheck()) checkCount++;
  }

  const improvements: string[] = [];
  const successes: string[] = [];

  if (isWin) {
    successes.push("🎯 Achieved checkmate victory");
    successes.push(`⚔️ Made ${playerMoveCount} strategic moves`);
    if (captureCount >= 3) successes.push("🏆 Executed strong piece coordination");
    if (playerMoveCount <= 30) successes.push("⚡ Won efficiently in fewer moves");

    if (playerMoveCount > 40) improvements.push("Consider accelerating your attack earlier in the game.");
    if (captureCount < 2) improvements.push("Look for more tactical opportunities to win material.");
    improvements.push("Study opening theory to improve your early game setup.");
  } else if (isCheckmate) {
    successes.push("🛡️ Defended well against checkmate");
    successes.push(`📊 Played ${playerMoveCount} moves of resistance`);
    improvements.push("Focus on creating escape squares for your king earlier.");
    improvements.push("Practice recognizing checkmate patterns to avoid them.");
    improvements.push("Develop your pieces faster to maintain attacking chances.");
  } else if (isStalemate) {
    successes.push("🤝 Achieved a draw through stalemate");
    successes.push(`💪 Persisted through ${playerMoveCount} moves`);
    successes.push("🧠 Showed defensive resilience");
    improvements.push("Work on converting advantages into wins.");
  } else {
    successes.push(`📈 Completed a ${playerMoveCount}-move game`);
    successes.push(`🎪 Captured ${captureCount} pieces`);
    if (checkCount > 2) successes.push("⚡ Maintained offensive pressure");
    improvements.push("Analyze your endgame technique to finish stronger.");
    improvements.push("Study your opponent's patterns to anticipate moves.");
    improvements.push("Practice time management in critical positions.");
  }

  const summary = generateSummary(playerColor, result, playerMoveCount, captureCount, opponent, isWin ?? false, isStalemate ?? false);

  // Ensure exactly 3 improvements
  while (improvements.length < 3) {
    improvements.push("Continue practicing to refine your chess fundamentals.");
  }
  // Ensure exactly 4 successes
  while (successes.length < 4) {
    successes.push("🎯 Showed determination and focus throughout the game");
  }

  return {
    summary,
    improvements: improvements.slice(0, 3),
    successes: successes.slice(0, 4),
  };
}

function generateSummary(
  playerColor: string,
  result: string | null,
  moveCount: number,
  captureCount: number,
  opponent: string,
  isWin: boolean,
  isStalemate: boolean,
): string {
  const opponentName = opponent.charAt(0).toUpperCase() + opponent.slice(1);

  if (isWin) {
    return `Brilliant victory against ${opponentName}! You executed a flawless checkmate in ${moveCount} moves, capturing ${captureCount} pieces and maintaining constant pressure throughout. Your strategic positioning and tactical awareness were exceptional, demonstrating strong chess fundamentals and decisive endgame execution.`;
  }

  if (isStalemate) {
    return `Impressive resilience against ${opponentName}! You managed to escape a losing position and force a stalemate draw after ${moveCount} moves. This defensive achievement shows strong problem-solving skills and the ability to find resources even when facing overwhelming pressure.`;
  }

  if (result?.toLowerCase().includes("checkmate")) {
    return `Tough loss against ${opponentName}. Despite playing ${moveCount} moves and capturing ${captureCount} pieces, you fell to checkmate. Review the final sequence to understand the attacking pattern and strengthen your defensive positioning in similar situations.`;
  }

  return `Solid game against ${opponentName}. You played ${moveCount} moves, capturing ${captureCount} pieces and creating multiple threats. While the result wasn't a win, you demonstrated consistent play and tactical awareness. Continue refining your endgame technique.`;
}
