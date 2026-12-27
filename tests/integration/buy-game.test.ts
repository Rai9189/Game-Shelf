import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { afterEach, beforeEach, describe, expect, inject, it } from "vitest";
import { buyGame } from "@/db/buy-game";
import { createDatabase, type Database } from "@/db/client";
import { getGame } from "@/db/queries";
import { games, transactions } from "@/db/schema";

const price = 300_000;
const order = { gameId: 1, cash: 500_000, expectedPrice: price };

let url: string;
let db: Database;

beforeEach(async () => {
  url = `file:${join(inject("databaseFolder"), `${randomUUID()}.db`)}`;
  db = createDatabase(url);
  await migrate(db, { migrationsFolder: "drizzle" });
  const game = { console: "PS4", genre: "RPG", publisher: "Test", releaseYear: 2015, price } as const;
  await db.insert(games).values([
    { ...game, title: "Two Left", stock: 2 },
    { ...game, title: "Last One", stock: 1 },
    { ...game, title: "Gone", stock: 0 },
  ]);
});

afterEach(() => {
  db.$client.close();
});

const stockOf = async (id: number) => (await getGame(db, id))?.stock;

describe("buyGame", () => {
  it("takes one unit, returns the change and records the sale", async () => {
    const before = Math.floor(Date.now() / 1000) * 1000;
    expect(await buyGame(db, order)).toEqual({ ok: true, transactionId: 1, price, change: 200_000 });
    expect(await stockOf(1)).toBe(1);
    expect(await stockOf(2)).toBe(1);

    const [sale, ...others] = await db.select().from(transactions);
    expect(others).toEqual([]);
    expect(sale).toMatchObject({
      gameId: 1,
      type: "BUY",
      gameTitle: "Two Left",
      gameConsole: "PS4",
      amount: price,
      cashPaid: 500_000,
      changeGiven: 200_000,
    });
    expect(sale.createdAt.getTime()).toBeGreaterThanOrEqual(before);
  });

  it("accepts the exact amount", async () => {
    expect(await buyGame(db, { ...order, cash: price })).toMatchObject({ ok: true, change: 0 });
  });

  it.each([
    ["too little cash", { cash: 250_000 }, { code: "INSUFFICIENT_CASH", shortage: 50_000 }],
    ["an old price", { expectedPrice: 200_000 }, { code: "PRICE_CHANGED", price }],
    ["a sold out game", { gameId: 3 }, { code: "OUT_OF_STOCK" }],
    ["an unknown game", { gameId: 999 }, { code: "NOT_FOUND" }],
  ])("refuses %s without changing any data", async (_, change, expected) => {
    const before = await db.select().from(games);
    expect(await buyGame(db, { ...order, ...change })).toEqual({ ok: false, ...expected });
    expect(await db.select().from(games)).toEqual(before);
    expect(await db.$count(transactions)).toBe(0);
  });

  it("sells the last unit once when several people buy it at the same time", async () => {
    const other = createDatabase(url);
    try {
      const last = { ...order, gameId: 2 };
      const results = await Promise.all([db, other, db, other].map((client) => buyGame(client, last)));
      expect(results.filter((result) => result.ok)).toHaveLength(1);
      expect(results.filter((result) => !result.ok)).toEqual(
        Array(3).fill({ ok: false, code: "OUT_OF_STOCK" }),
      );
      expect(await stockOf(2)).toBe(0);
      expect(await db.$count(transactions)).toBe(1);
    } finally {
      other.$client.close();
    }
  });
});
