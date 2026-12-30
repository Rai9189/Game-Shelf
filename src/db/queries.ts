import { and, asc, desc, eq, or, sql, type SQL } from "drizzle-orm";
import type { CatalogFilters } from "@/lib/catalog";
import type { HistoryFilter } from "@/lib/history";
import type { Database } from "./client";
import { games, transactions, type Game, type Transaction } from "./schema";

const byTitle = [sql`${games.title} collate nocase`, asc(games.console)];

const ORDER: Record<CatalogFilters["sort"], SQL[]> = {
  title: byTitle,
  "price-asc": [asc(games.price), ...byTitle],
  "price-desc": [desc(games.price), ...byTitle],
  "year-desc": [desc(games.releaseYear), ...byTitle],
};

/** Every word must appear in at least one column, so "witcher ps4" finds the PS4 version. */
export function listGames(db: Database, filters: CatalogFilters): Promise<Game[]> {
  const words = filters.q.split(" ").filter(Boolean);
  return db
    .select()
    .from(games)
    .where(
      and(
        ...words.map(matchesWord),
        filters.console ? eq(games.console, filters.console) : undefined,
        filters.genre ? eq(games.genre, filters.genre) : undefined,
      ),
    )
    .orderBy(...ORDER[filters.sort]);
}

export async function getGame(db: Database, id: number): Promise<Game | undefined> {
  const [game] = await db.select().from(games).where(eq(games.id, id));
  return game;
}

/** One title on one console. Like the unique index, it ignores upper and lower case. */
export function isSameGame({ title, console }: Pick<Game, "title" | "console">) {
  return and(sql`${games.title} = ${title} collate nocase`, eq(games.console, console));
}

export async function findGame(
  db: Database,
  game: Pick<Game, "title" | "console">,
): Promise<Game | undefined> {
  const [found] = await db.select().from(games).where(isSameGame(game));
  return found;
}

/** Newest first. The id decides between transactions in the same second. */
export function listTransactions(
  db: Database,
  filter: HistoryFilter,
  limit: number,
): Promise<Transaction[]> {
  const type = { all: undefined, bought: "BUY", sold: "SELL" } as const;
  const wanted = type[filter];
  return db
    .select()
    .from(transactions)
    .where(wanted && eq(transactions.type, wanted))
    .orderBy(desc(transactions.createdAt), desc(transactions.id))
    .limit(limit);
}

function matchesWord(word: string) {
  // % and _ are wildcards in LIKE, so they are escaped to be searched as text.
  const pattern = `%${word.replace(/[\\%_]/g, "\\$&")}%`;
  const columns = [games.title, games.console, games.genre, games.publisher, games.releaseYear];
  return or(...columns.map((column) => sql`${column} like ${pattern} escape '\\'`));
}
