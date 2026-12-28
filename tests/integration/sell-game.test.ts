import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { afterEach, beforeEach, describe, expect, inject, it } from "vitest";
import { createDatabase, type Database } from "@/db/client";
import { findGame, getGame } from "@/db/queries";
import { games, transactions } from "@/db/schema";
import { sellGame } from "@/db/sell-game";

const hades = {
  title: "Hades",
  console: "PC",
  genre: "Roguelike",
  publisher: "Supergiant Games",
  releaseYear: 2020,
} as const;
const sale = { ...hades, offerPrice: 100_000 };

let url: string;
let db: Database;

beforeEach(async () => {
  url = `file:${join(inject("databaseFolder"), `${randomUUID()}.db`)}`;
  db = createDatabase(url);
  await migrate(db, { migrationsFolder: "drizzle" });
});

afterEach(() => {
  db.$client.close();
});

describe("sellGame", () => {
  it("adds a new game at the offer plus 20% and records the sale", async () => {
    const { gameId } = await sellGame(db, sale);
    expect(await getGame(db, gameId)).toMatchObject({ ...hades, price: 120_000, stock: 1 });
    expect(await db.select().from(transactions)).toMatchObject([
      {
        gameId,
        type: "SELL",
        gameTitle: "Hades",
        gameConsole: "PC",
        amount: 100_000,
        cashPaid: null,
        changeGiven: null,
      },
    ]);
  });

  it.each([0, 3])("only adds stock to a known game with %i in stock", async (stock) => {
    await db.insert(games).values({ ...hades, price: 250_000, stock });
    const { gameId } = await sellGame(db, {
      ...sale,
      title: "HADES",
      genre: "RPG",
      publisher: "Someone Else",
      releaseYear: 1999,
    });
    expect(await db.select().from(games)).toMatchObject([
      { ...hades, id: gameId, price: 250_000, stock: stock + 1 },
    ]);
    expect(await db.select().from(transactions)).toMatchObject([
      { gameTitle: "Hades", amount: 100_000 },
    ]);
  });

  it("keeps the same title on another console apart", async () => {
    await sellGame(db, sale);
    await sellGame(db, { ...sale, console: "PS4" });
    expect(await db.$count(games)).toBe(2);
    expect(await findGame(db, { title: "hades", console: "PS4" })).toMatchObject({ stock: 1 });
  });

  it("counts every unit when several people sell the same game at the same time", async () => {
    const other = createDatabase(url);
    try {
      await Promise.all([db, other, db, other].map((client) => sellGame(client, sale)));
      expect(await db.select().from(games)).toMatchObject([{ price: 120_000, stock: 4 }]);
      expect(await db.$count(transactions)).toBe(4);
    } finally {
      other.$client.close();
    }
  });

  it("changes nothing when the sale cannot be recorded", async () => {
    await expect(sellGame(db, { ...sale, offerPrice: 0 })).rejects.toThrow();
    await db.insert(games).values({ ...hades, price: 250_000 });
    await expect(sellGame(db, { ...sale, offerPrice: -5 })).rejects.toThrow();
    expect(await db.select().from(games)).toMatchObject([{ price: 250_000, stock: 1 }]);
    expect(await db.$count(transactions)).toBe(0);
  });
});
