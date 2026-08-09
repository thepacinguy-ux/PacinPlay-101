import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/** A durable, link-addressable chess game. Seat keys stay private in player browsers. */
export const games = mysqlTable("games", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 16 }).notNull().unique(),
  whiteSeat: varchar("whiteSeat", { length: 64 }).notNull(),
  blackSeat: varchar("blackSeat", { length: 64 }),
  fen: varchar("fen", { length: 255 }).notNull(),
  moveHistory: text("moveHistory").notNull(),
  turn: mysqlEnum("turn", ["white", "black"]).notNull().default("white"),
  status: mysqlEnum("status", ["waiting", "active", "checkmate", "stalemate", "draw"])
    .notNull()
    .default("waiting"),
  result: varchar("result", { length: 100 }),
  positionVersion: int("positionVersion").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Game = typeof games.$inferSelect;
export type InsertGame = typeof games.$inferInsert;

/** Single-player games against AI opponents. */
export const aiGames = mysqlTable("aiGames", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 16 }).notNull().unique(),
  playerSeat: varchar("playerSeat", { length: 64 }).notNull(),
  opponent: varchar("opponent", { length: 32 }).notNull(),
  playerColor: mysqlEnum("playerColor", ["white", "black"]).notNull().default("white"),
  fen: varchar("fen", { length: 255 }).notNull(),
  moveHistory: text("moveHistory").notNull(),
  turn: mysqlEnum("turn", ["white", "black"]).notNull().default("white"),
  status: mysqlEnum("status", ["active", "checkmate", "stalemate", "draw"]).notNull().default("active"),
  result: varchar("result", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AIGame = typeof aiGames.$inferSelect;
export type InsertAIGame = typeof aiGames.$inferInsert;
