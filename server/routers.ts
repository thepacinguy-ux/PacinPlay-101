import { COOKIE_NAME } from "@shared/const";
import { Chess } from "chess.js";
import { customAlphabet } from "nanoid";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getAIMove, OPPONENTS, resolveOpponentId } from "./aiEngine";
import { evaluatePosition, makeStoredMove, moveFromFen, parseMoveHistory } from "./chessEngine";
import { claimBlackSeat, createAIGame, createGame, getAIGameByCode, getGameByCode, saveAIGamePosition, saveGamePosition } from "./db";
import { analyzeGameplay } from "./gameAnalysis";

const makeGameCode = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 7);
const makeSeatKey = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyz", 32);
const gameCodeSchema = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{7}$/);
const seatKeySchema = z.string().min(16).max(64);

function seatForGame(
  game: NonNullable<Awaited<ReturnType<typeof getGameByCode>>>,
  seatKey?: string,
): "white" | "black" | "spectator" {
  if (seatKey && game.whiteSeat === seatKey) return "white";
  if (seatKey && game.blackSeat === seatKey) return "black";
  return "spectator";
}

function gameView(game: NonNullable<Awaited<ReturnType<typeof getGameByCode>>>, seatKey?: string) {
  const position = new Chess(game.fen);
  const evaluation = evaluatePosition(position, Boolean(game.blackSeat));
  return {
    code: game.code,
    fen: game.fen,
    moveHistory: parseMoveHistory(game.moveHistory),
    turn: game.turn,
    status: game.status,
    result: game.result,
    isCheck: evaluation.isCheck,
    playerColor: seatForGame(game, seatKey),
    opponentJoined: Boolean(game.blackSeat),
    positionVersion: game.positionVersion,
    updatedAt: game.updatedAt,
  };
}

async function provisionGame() {
  const board = new Chess();
  const seatKey = makeSeatKey();
  for (let attempts = 0; attempts < 3; attempts += 1) {
    const code = makeGameCode();
    try {
      const game = await createGame({
        code,
        whiteSeat: seatKey,
        fen: board.fen(),
        moveHistory: "[]",
        turn: "white",
        status: "waiting",
        positionVersion: 0,
      });
      return { ...gameView(game, seatKey), accessToken: seatKey };
    } catch (error) {
      if (attempts === 2) throw error;
    }
  }
  throw new Error("Could not provision a game");
}

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  game: router({
    create: publicProcedure.mutation(() => provisionGame()),

    get: publicProcedure
      .input(z.object({ code: gameCodeSchema }))
      .query(async ({ input }) => {
        const game = await getGameByCode(input.code);
        if (!game) throw new Error("Game not found");
        return gameView(game);
      }),

    join: publicProcedure
      .input(z.object({ code: gameCodeSchema, accessToken: seatKeySchema.optional() }))
      .mutation(async ({ input }) => {
        let game = await getGameByCode(input.code);
        if (!game) throw new Error("Game not found");

        const existingSeat = seatForGame(game, input.accessToken);
        if (existingSeat !== "spectator") {
          return { ...gameView(game, input.accessToken), accessToken: input.accessToken };
        }

        if (!game.blackSeat) {
          const accessToken = makeSeatKey();
          const claimed = await claimBlackSeat(game.code, accessToken);
          if (claimed) {
            game = await getGameByCode(input.code);
            if (!game) throw new Error("Game not found");
            return { ...gameView(game, accessToken), accessToken };
          }
        }

        game = await getGameByCode(input.code);
        if (!game) throw new Error("Game not found");
        return { ...gameView(game), accessToken: null };
      }),

    move: publicProcedure
      .input(
        z.object({
          code: gameCodeSchema,
          accessToken: seatKeySchema,
          from: z.string().regex(/^[a-h][1-8]$/),
          to: z.string().regex(/^[a-h][1-8]$/),
          promotion: z.enum(["q", "r", "b", "n"]).optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const game = await getGameByCode(input.code);
        if (!game) throw new Error("Game not found");
        if (game.status !== "active") throw new Error("This game is not accepting moves");

        const playerColor = seatForGame(game, input.accessToken);
        if (playerColor === "spectator") throw new Error("Only seated players can make moves");
        if (game.turn !== playerColor) throw new Error("It is not your turn");

        let transition;
        try {
          transition = moveFromFen(game.fen, input.from, input.to, input.promotion);
        } catch {
          throw new Error("That move is not legal");
        }

        const history = parseMoveHistory(game.moveHistory);
        history.push(makeStoredMove(transition.move, history.length));
        const evaluation = evaluatePosition(transition.next, true);
        const saved = await saveGamePosition({
          id: game.id,
          expectedVersion: game.positionVersion,
          fen: evaluation.fen,
          moveHistory: JSON.stringify(history),
          turn: evaluation.turn,
          status: evaluation.status === "waiting" ? "active" : evaluation.status,
          result: evaluation.result,
        });
        if (!saved) throw new Error("The board changed. Please try again.");

        const updated = await getGameByCode(game.code);
        if (!updated) throw new Error("Game not found");
        return gameView(updated, input.accessToken);
      }),

    rematch: publicProcedure.mutation(() => provisionGame()),
  }),

  ai: router({
    opponents: publicProcedure.query(() => OPPONENTS),

    create: publicProcedure
      .input(z.object({ opponent: z.enum(["demmy", "ohelle", "ryegee", "kaygee", "jalissagee", "ayegee", "onyx", "electojen", "daylynn", "tee"]), playerColor: z.enum(["white", "black"]) }))
      .mutation(async ({ input }) => {
        const board = new Chess();
        const seatKey = makeSeatKey();
        let fen = board.fen();
        let moveHistory = "[]";
        let turn: "white" | "black" = "white";

        if (input.playerColor === "black") {
          const aiMove = getAIMove(board, input.opponent as any);
          board.move(aiMove);
          fen = board.fen();
          moveHistory = JSON.stringify([makeStoredMove(aiMove, 0)]);
          turn = "black";
        }

        for (let attempts = 0; attempts < 3; attempts += 1) {
          const code = makeGameCode();
          try {
            const game = await createAIGame({
              code,
              playerSeat: seatKey,
              opponent: input.opponent,
              playerColor: input.playerColor,
              fen,
              moveHistory,
              turn,
              status: "active",
            });
            return {
              code: game.code,
              opponent: game.opponent,
              playerColor: game.playerColor,
              fen: game.fen,
              accessToken: seatKey,
            };
          } catch (error) {
            if (attempts === 2) throw error;
          }
        }
        throw new Error("Could not create AI game");
      }),

    get: publicProcedure
      .input(z.object({ code: gameCodeSchema, accessToken: seatKeySchema }))
      .query(async ({ input }) => {
        const game = await getAIGameByCode(input.code);
        if (!game) throw new Error("Game not found");
        if (game.playerSeat !== input.accessToken) throw new Error("Unauthorized");
        const opponent = OPPONENTS[resolveOpponentId(game.opponent)];
        const analysis = game.status !== "active" ? analyzeGameplay(parseMoveHistory(game.moveHistory), game.playerColor, game.result, game.opponent) : null;
        return {
          code: game.code,
          opponent: game.opponent,
          playerColor: game.playerColor,
          fen: game.fen,
          moveHistory: parseMoveHistory(game.moveHistory),
          turn: game.turn,
          status: game.status,
          result: game.result,
          opponentDescription: opponent?.description ?? "",
          opponentName: opponent?.name ?? "",
          opponentSubtitle: opponent?.subtitle ?? "",
          analysis,
        };
      }),

    move: publicProcedure
      .input(
        z.object({
          code: gameCodeSchema,
          accessToken: seatKeySchema,
          from: z.string().regex(/^[a-h][1-8]$/),
          to: z.string().regex(/^[a-h][1-8]$/),
          promotion: z.enum(["q", "r", "b", "n"]).optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const game = await getAIGameByCode(input.code);
        if (!game) throw new Error("Game not found");
        if (game.playerSeat !== input.accessToken) throw new Error("Unauthorized");
        if (game.status !== "active") throw new Error("This game is not accepting moves");

        const playerColor = game.playerColor;
        if (game.turn !== playerColor) throw new Error("It is not your turn");

        let transition;
        try {
          transition = moveFromFen(game.fen, input.from, input.to, input.promotion);
        } catch {
          throw new Error("That move is not legal");
        }

        const history = parseMoveHistory(game.moveHistory);
        history.push(makeStoredMove(transition.move, history.length));
        let evaluation = evaluatePosition(transition.next, true);

        let aiMoveData: { from: string; to: string; san: string } | null = null;
        if (evaluation.status === "active") {
          const aiMove = getAIMove(transition.next, resolveOpponentId(game.opponent));
          aiMoveData = { from: aiMove.from, to: aiMove.to, san: aiMove.san ?? "" };
          transition.next.move(aiMove);
          history.push(makeStoredMove(aiMove, history.length));
          evaluation = evaluatePosition(transition.next, true);
        }

        await saveAIGamePosition({
          id: game.id,
          fen: evaluation.fen,
          moveHistory: JSON.stringify(history),
          turn: evaluation.turn,
          status: evaluation.status === "waiting" ? "active" : evaluation.status,
          result: evaluation.result,
        });

        const updated = await getAIGameByCode(game.code);
        if (!updated) throw new Error("Game not found");
        const opponent = OPPONENTS[updated.opponent as keyof typeof OPPONENTS];
        return {
          code: updated.code,
          opponent: updated.opponent,
          playerColor: updated.playerColor,
          fen: updated.fen,
          moveHistory: parseMoveHistory(updated.moveHistory),
          turn: updated.turn,
          status: updated.status,
          result: updated.result,
          aiMove: aiMoveData,
          opponentName: opponent?.name ?? "",
          opponentDescription: opponent?.description ?? "",
          opponentSubtitle: opponent?.subtitle ?? "",
        };
      }),

    undo: publicProcedure
      .input(z.object({ code: gameCodeSchema, accessToken: seatKeySchema }))
      .mutation(async ({ input }) => {
        const game = await getAIGameByCode(input.code);
        if (!game) throw new Error("Game not found");
        if (game.playerSeat !== input.accessToken) throw new Error("Unauthorized");
        if (game.status !== "active") throw new Error("Cannot undo a completed game");

        const history = parseMoveHistory(game.moveHistory);
        if (history.length < 2) throw new Error("Not enough moves to undo");

        const board = new Chess();
        const undoCount = Math.min(2, history.length);
        history.splice(-undoCount);

        for (const move of history) {
          board.move(move.san);
        }

        const evaluation = evaluatePosition(board, true);
        await saveAIGamePosition({
          id: game.id,
          fen: evaluation.fen,
          moveHistory: JSON.stringify(history),
          turn: evaluation.turn,
          status: evaluation.status === "waiting" ? "active" : evaluation.status,
          result: evaluation.result,
        });

        const updated = await getAIGameByCode(game.code);
        if (!updated) throw new Error("Game not found");
        return {
          code: updated.code,
          opponent: updated.opponent,
          playerColor: updated.playerColor,
          fen: updated.fen,
          moveHistory: parseMoveHistory(updated.moveHistory),
          turn: updated.turn,
          status: updated.status,
          result: updated.result,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
