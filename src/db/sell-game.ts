import { sql } from "drizzle-orm";
import { calculateResalePrice } from "@/lib/store-rules";
import type { Database } from "./client";
import { isSameGame } from "./queries";
import { games, transactions, type Game } from "./schema";

export type Sale = Pick<Game, "title" | "console" | "genre" | "publisher" | "releaseYear"> & {
  offerPrice: number;
};

/**
 * Adds one unit to the stock and records the sale in one database transaction.
 * A game the store already has keeps its own price and details.
 */
export async function sellGame(db: Database, sale: Sale): Promise<{ gameId: number }> {
  const { offerPrice, ...game } = sale;
  const [, , [recorded]] = await db.batch([
    // Without stock at first, so the next statement is the same for old and new games.
    db
      .insert(games)
      .values({ ...game, price: calculateResalePrice(offerPrice), stock: 0 })
      .onConflictDoNothing(),
    db
      .update(games)
      .set({ stock: sql`${games.stock} + 1` })
      .where(isSameGame(game)),
    db
      .insert(transactions)
      .select(
        db
          .select({
            id: sql<number>`null`.as("id"),
            gameId: games.id,
            type: sql<"SELL">`'SELL'`.as("type"),
            gameTitle: games.title,
            gameConsole: games.console,
            amount: sql<number>`${offerPrice}`.as("amount"),
            cashPaid: sql<null>`null`.as("cash_paid"),
            changeGiven: sql<null>`null`.as("change_given"),
            createdAt: sql<Date>`unixepoch()`.as("created_at"),
          })
          .from(games)
          .where(isSameGame(game)),
      )
      .returning({ gameId: transactions.gameId }),
  ]);
  return recorded;
}
