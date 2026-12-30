import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { afterAll, beforeAll, describe, expect, inject, it } from "vitest";
import { createDatabase, type Database } from "@/db/client";
import { listTransactions } from "@/db/queries";
import { games, transactions } from "@/db/schema";

let db: Database;

beforeAll(async () => {
  db = createDatabase(`file:${join(inject("databaseFolder"), `${randomUUID()}.db`)}`);
  await migrate(db, { migrationsFolder: "drizzle" });
  const [game] = await db
    .insert(games)
    .values({
      title: "Hades",
      console: "PC",
      genre: "Roguelike",
      publisher: "Supergiant Games",
      releaseYear: 2020,
      price: 120_000,
    })
    .returning();
  const shared = { gameId: game.id, gameTitle: "Hades", gameConsole: "PC" };
  const bought = { ...shared, type: "BUY", cashPaid: 150_000, changeGiven: 30_000 } as const;
  const sold = { ...shared, type: "SELL" } as const;
  await db.insert(transactions).values([
    { ...sold, amount: 100_000, createdAt: new Date("2026-12-28T10:00:00Z") },
    // The oldest one, although it was not inserted first.
    { ...sold, amount: 90_000, createdAt: new Date("2026-12-27T10:00:00Z") },
    // Two in the same second: the later one comes first.
    { ...bought, amount: 120_000, createdAt: new Date("2026-12-28T11:00:00Z") },
    { ...sold, amount: 80_000, createdAt: new Date("2026-12-28T11:00:00Z") },
  ]);
});

afterAll(() => {
  db.$client.close();
});

const amounts = async (...args: [filter: "all" | "bought" | "sold", limit?: number]) =>
  (await listTransactions(db, args[0], args[1] ?? 100)).map((item) => item.amount);

describe("listTransactions", () => {
  it("lists the newest first", async () => {
    expect(await amounts("all")).toEqual([80_000, 120_000, 100_000, 90_000]);
  });

  it("filters by type", async () => {
    expect(await amounts("bought")).toEqual([120_000]);
    expect(await amounts("sold")).toEqual([80_000, 100_000, 90_000]);
  });

  it("keeps the newest when there are more than the limit", async () => {
    expect(await amounts("all", 2)).toEqual([80_000, 120_000]);
  });

  it("does not change when the game changes", async () => {
    const before = await listTransactions(db, "all", 100);
    await db.update(games).set({ title: "Hades II", price: 999_000 });
    expect(await listTransactions(db, "all", 100)).toEqual(before);
  });
});
