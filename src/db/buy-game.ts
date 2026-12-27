import { and, eq, gt, lte, sql } from "drizzle-orm";
import { calculatePayment } from "@/lib/store-rules";
import type { Database } from "./client";
import { getGame } from "./queries";
import { games, transactions } from "./schema";

export type Purchase = { gameId: number; cash: number; expectedPrice: number };

export type PurchaseResult =
  | { ok: true; transactionId: number; price: number; change: number }
  | { ok: false; code: "NOT_FOUND" | "OUT_OF_STOCK" }
  | { ok: false; code: "PRICE_CHANGED"; price: number }
  | { ok: false; code: "INSUFFICIENT_CASH"; shortage: number };

/**
 * Records the purchase and takes one unit from the stock. Both statements run
 * in one database transaction and share one condition, so either both apply or
 * neither does. A batch is used because it holds no lock while waiting.
 */
export async function buyGame(db: Database, purchase: Purchase): Promise<PurchaseResult> {
  const { gameId, cash, expectedPrice } = purchase;
  const canBuy = and(
    eq(games.id, gameId),
    gt(games.stock, 0),
    eq(games.price, expectedPrice),
    lte(games.price, cash),
  );
  const [[sale]] = await db.batch([
    db
      .insert(transactions)
      .select(
        db
          .select({
            id: sql<number>`null`.as("id"),
            gameId: games.id,
            type: sql<"BUY">`'BUY'`.as("type"),
            gameTitle: games.title,
            gameConsole: games.console,
            amount: games.price,
            cashPaid: sql<number>`${cash}`.as("cash_paid"),
            changeGiven: sql<number>`${cash} - ${games.price}`.as("change_given"),
            createdAt: sql<Date>`unixepoch()`.as("created_at"),
          })
          .from(games)
          .where(canBuy),
      )
      .returning({ id: transactions.id, price: transactions.amount, change: transactions.changeGiven }),
    db
      .update(games)
      .set({ stock: sql`${games.stock} - 1` })
      .where(canBuy),
  ]);
  if (sale) {
    return { ok: true, transactionId: sale.id, price: sale.price, change: sale.change ?? 0 };
  }
  return explainRefusal(db, purchase);
}

async function explainRefusal(
  db: Database,
  { gameId, cash, expectedPrice }: Purchase,
): Promise<PurchaseResult> {
  const game = await getGame(db, gameId);
  if (!game) return { ok: false, code: "NOT_FOUND" };
  if (game.stock === 0) return { ok: false, code: "OUT_OF_STOCK" };
  if (game.price !== expectedPrice) return { ok: false, code: "PRICE_CHANGED", price: game.price };

  const payment = calculatePayment(game.price, cash);
  if (payment.ok) throw new Error(`Game ${gameId} changed while it was being bought.`);
  return { ok: false, code: "INSUFFICIENT_CASH", shortage: payment.shortage };
}
