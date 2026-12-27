import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/libsql/migrator";
import { afterEach, beforeEach, describe, expect, inject, it } from "vitest";
import { createDatabase, type Database } from "@/db/client";
import { games, transactions } from "@/db/schema";
import { parseGamesCsv, resetStore, seedGames } from "@/db/seed";
import { CONSOLES, GENRES } from "@/lib/constants";

const csv = readFileSync("data/Game.csv", "utf8");
const header = "Nama Game, Konsol, Genre, Publisher, Tahun Release, Harga";
const hades = {
  title: "Hades",
  console: "PC",
  genre: "Roguelike",
  publisher: "Supergiant Games",
  releaseYear: 2020,
  price: 250_000,
} as const;

let db: Database;

beforeEach(async () => {
  db = createDatabase(`file:${join(inject("databaseFolder"), `${randomUUID()}.db`)}`);
  await migrate(db, { migrationsFolder: "drizzle" });
});

afterEach(() => {
  db.$client.close();
});

describe("parseGamesCsv", () => {
  it("reads 99 games with known consoles and genres", () => {
    const rows = parseGamesCsv(csv);
    expect(rows).toHaveLength(99);
    expect(rows[0]).toEqual({
      title: "The Witcher 3",
      console: "PS4",
      genre: "RPG",
      publisher: "CD Projekt",
      releaseYear: 2015,
      price: 300_000,
    });
    expect(new Set(rows.map((row) => row.console))).toEqual(new Set(CONSOLES));
    expect(new Set(rows.map((row) => row.genre))).toEqual(new Set(GENRES));
  });

  it.each([
    ["a missing column", "Hades, PC, Roguelike, 2020, 250.000"],
    ["a broken price", "Hades, PC, Roguelike, Supergiant Games, 2020, cheap"],
    ["an unknown console", "Hades, PS9, Roguelike, Supergiant Games, 2020, 250.000"],
  ])("names the line number for %s", (_, line) => {
    expect(() => parseGamesCsv(`${header}\n${line}`)).toThrow(/line 2/i);
  });
});

describe("seed and reset", () => {
  it("is safe to repeat and keeps existing data", async () => {
    const rows = parseGamesCsv(csv);
    expect(await seedGames(db, rows)).toBe(99);
    await db.update(games).set({ stock: 0, price: 1 }).where(eq(games.id, 1));

    expect(await seedGames(db, rows)).toBe(0);
    expect(await db.$count(games)).toBe(99);
    const [first] = await db.select().from(games).where(eq(games.id, 1));
    expect(first).toMatchObject({ stock: 0, price: 1 });
  });

  it("reset deletes transactions and restores the initial data", async () => {
    const rows = parseGamesCsv(csv);
    await seedGames(db, rows);
    await db.update(games).set({ stock: 0 });
    await db.insert(transactions).values({
      gameId: 1,
      type: "SELL",
      gameTitle: "The Witcher 3",
      gameConsole: "PS4",
      amount: 100_000,
    });

    await resetStore(db, rows);
    expect(await db.$count(transactions)).toBe(0);
    expect(await db.$count(games)).toBe(99);
    expect(await db.$count(games, eq(games.stock, 1))).toBe(99);
  });
});

describe("schema constraints", () => {
  it.each([
    ["a zero price", { price: 0 }],
    ["negative stock", { stock: -1 }],
    ["an empty title", { title: "" }],
  ])("rejects %s", async (_, change) => {
    await expect(db.insert(games).values({ ...hades, ...change })).rejects.toThrow();
    expect(await db.$count(games)).toBe(0);
  });

  it("rejects a duplicate title and console regardless of case", async () => {
    await db.insert(games).values(hades);
    await expect(db.insert(games).values({ ...hades, title: "HADES" })).rejects.toThrow();
    await db.insert(games).values({ ...hades, console: "PS4" });
    expect(await db.$count(games)).toBe(2);
  });

  it("rejects inconsistent transactions", async () => {
    await db.insert(games).values(hades);
    const base = { gameId: 1, gameTitle: "Hades", gameConsole: "PC", amount: 250_000 };
    const invalid = [
      { ...base, type: "BUY" as const },
      { ...base, type: "BUY" as const, cashPaid: 300_000, changeGiven: 1 },
      { ...base, type: "SELL" as const, cashPaid: 300_000, changeGiven: 50_000 },
      { ...base, type: "SELL" as const, gameId: 999 },
    ];
    for (const row of invalid) {
      await expect(db.insert(transactions).values(row)).rejects.toThrow();
    }
    await db.insert(transactions).values({ ...base, type: "BUY", cashPaid: 300_000, changeGiven: 50_000 });
    expect(await db.$count(transactions)).toBe(1);
  });
});
