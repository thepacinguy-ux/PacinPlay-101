import { and, eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { aiGames, games, InsertAIGame, InsertGame, InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createGame(game: InsertGame) {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  await db.insert(games).values(game);
  const created = await getGameByCode(game.code);
  if (!created) throw new Error("Could not create game");
  return created;
}

export async function getGameByCode(code: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  const result = await db.select().from(games).where(eq(games.code, code)).limit(1);
  return result[0];
}

export async function claimBlackSeat(code: string, seatKey: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  const result = await db
    .update(games)
    .set({ blackSeat: seatKey, status: "active" })
    .where(and(eq(games.code, code), isNull(games.blackSeat)));
  const header = Array.isArray(result) ? (result[0] as { affectedRows?: number }) : result;
  return Number((header as { affectedRows?: number }).affectedRows ?? 0) > 0;
}

export async function saveGamePosition(input: {
  id: number;
  expectedVersion: number;
  fen: string;
  moveHistory: string;
  turn: "white" | "black";
  status: "active" | "checkmate" | "stalemate" | "draw";
  result: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  const result = await db
    .update(games)
    .set({
      fen: input.fen,
      moveHistory: input.moveHistory,
      turn: input.turn,
      status: input.status,
      result: input.result,
      positionVersion: input.expectedVersion + 1,
    })
    .where(and(eq(games.id, input.id), eq(games.positionVersion, input.expectedVersion)));
  const header = Array.isArray(result) ? (result[0] as { affectedRows?: number }) : result;
  return Number((header as { affectedRows?: number }).affectedRows ?? 0) > 0;
}
export async function createAIGame(game: InsertAIGame) {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  await db.insert(aiGames).values(game);
  const created = await getAIGameByCode(game.code);
  if (!created) throw new Error("Could not create AI game");
  return created;
}

export async function getAIGameByCode(code: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  const result = await db.select().from(aiGames).where(eq(aiGames.code, code)).limit(1);
  return result[0];
}

export async function saveAIGamePosition(input: {
  id: number;
  fen: string;
  moveHistory: string;
  turn: "white" | "black";
  status: "active" | "checkmate" | "stalemate" | "draw";
  result: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  const result = await db
    .update(aiGames)
    .set({
      fen: input.fen,
      moveHistory: input.moveHistory,
      turn: input.turn,
      status: input.status,
      result: input.result,
    })
    .where(eq(aiGames.id, input.id));
  const header = Array.isArray(result) ? (result[0] as { affectedRows?: number }) : result;
  return Number((header as { affectedRows?: number }).affectedRows ?? 0) > 0;
}
