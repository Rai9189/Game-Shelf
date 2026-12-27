import { desc, sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { CONSOLES, GENRES } from "../lib/constants";

/** One row is one title on one console. Stock 0 means sold out. */
export const games = sqliteTable(
  "games",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    console: text("console", { enum: CONSOLES }).notNull(),
    genre: text("genre", { enum: GENRES }).notNull(),
    publisher: text("publisher").notNull(),
    releaseYear: integer("release_year").notNull(),
    price: integer("price").notNull(),
    stock: integer("stock").notNull().default(1),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    uniqueIndex("games_title_console_unique").on(
      sql`${table.title} collate nocase`,
      sql`${table.console} collate nocase`,
    ),
    check("games_title_length", sql`length(${table.title}) between 1 and 100`),
    check("games_publisher_length", sql`length(${table.publisher}) between 1 and 100`),
    check("games_price_positive", sql`${table.price} > 0`),
    check("games_stock_not_negative", sql`${table.stock} >= 0`),
  ],
);

/** From the customer's side: BUY = bought from the store, SELL = sold to the store. */
export const transactions = sqliteTable(
  "transactions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    gameId: integer("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "restrict" }),
    type: text("type", { enum: ["BUY", "SELL"] }).notNull(),
    // Copied at transaction time so the history never changes.
    gameTitle: text("game_title").notNull(),
    gameConsole: text("game_console").notNull(),
    amount: integer("amount").notNull(),
    cashPaid: integer("cash_paid"),
    changeGiven: integer("change_given"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    index("transactions_created_at_idx").on(desc(table.createdAt)),
    index("transactions_game_id_idx").on(table.gameId),
    check("transactions_amount_positive", sql`${table.amount} > 0`),
    check(
      "transactions_payment_consistent",
      sql`(${table.type} = 'BUY'
        and ${table.cashPaid} is not null
        and ${table.changeGiven} is not null
        and ${table.cashPaid} >= ${table.amount}
        and ${table.changeGiven} = ${table.cashPaid} - ${table.amount})
      or (${table.type} = 'SELL' and ${table.cashPaid} is null and ${table.changeGiven} is null)`,
    ),
  ],
);

export type Game = typeof games.$inferSelect;
export type NewGame = typeof games.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;
