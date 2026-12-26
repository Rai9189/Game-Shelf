import { z } from "zod";
import { CONSOLES, GENRES } from "@/lib/constants";
import { parseRupiah } from "@/lib/format";
import type { Database } from "./client";
import { games, transactions } from "./schema";

const COLUMN_COUNT = 6;

const seedGameSchema = z.object({
  title: z.string().min(1).max(100),
  console: z.enum(CONSOLES),
  genre: z.enum(GENRES),
  publisher: z.string().min(1).max(100),
  releaseYear: z.number().int().min(1970),
  price: z.number().int().positive(),
});

export type SeedGame = z.infer<typeof seedGameSchema>;

/** CSV format from the Java project: six columns, no quoting. */
export function parseGamesCsv(csv: string): SeedGame[] {
  return csv
    .split(/\r?\n/)
    .map((line, index) => ({ line, number: index + 1 }))
    .slice(1) // header row
    .filter(({ line }) => line.trim() !== "")
    .map(({ line, number }) => {
      const cells = line.split(",").map((cell) => cell.trim());
      if (cells.length !== COLUMN_COUNT) {
        throw new Error(
          `Game.csv line ${number}: found ${cells.length} columns, expected ${COLUMN_COUNT}.`,
        );
      }

      const [title, console, genre, publisher, releaseYear, price] = cells;
      const result = seedGameSchema.safeParse({
        title,
        console,
        genre,
        publisher,
        releaseYear: Number(releaseYear),
        price: parseRupiah(price),
      });
      if (!result.success) {
        const fields = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
        throw new Error(`Game.csv line ${number}: invalid value for ${fields}.`);
      }
      return result.data;
    });
}

/** Adds the games that do not exist yet and returns how many were added. */
export async function seedGames(db: Pick<Database, "insert">, rows: SeedGame[]): Promise<number> {
  const inserted = await db
    .insert(games)
    .values(rows)
    .onConflictDoNothing()
    .returning({ id: games.id });
  return inserted.length;
}

/** Deletes every transaction and game, then restores the initial data. */
export async function resetStore(db: Database, rows: SeedGame[]): Promise<number> {
  return db.transaction(async (tx) => {
    await tx.delete(transactions);
    await tx.delete(games);
    return seedGames(tx, rows);
  });
}
