import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { afterAll, beforeAll, describe, expect, inject, it } from "vitest";
import { createDatabase, type Database } from "@/db/client";
import { getGame, listGames } from "@/db/queries";
import { games } from "@/db/schema";
import { parseGamesCsv, seedGames } from "@/db/seed";
import { parseCatalogFilters } from "@/lib/catalog";

let db: Database;

beforeAll(async () => {
  db = createDatabase(`file:${join(inject("databaseFolder"), `${randomUUID()}.db`)}`);
  await migrate(db, { migrationsFolder: "drizzle" });
  await seedGames(db, parseGamesCsv(readFileSync("data/Game.csv", "utf8")));
  await db.insert(games).values({
    title: "100%_Done",
    console: "PC",
    genre: "Party",
    publisher: "Test Studio",
    releaseYear: 1999,
    price: 1,
    stock: 0,
  });
});

afterAll(() => {
  db.$client.close();
});

const find = (params: Record<string, string>) => listGames(db, parseCatalogFilters(params));

describe("listGames", () => {
  it("returns every game, including sold out ones", async () => {
    expect(await find({})).toHaveLength(100);
  });

  it.each(["witcher", "WITCHER", "the witcher"])("finds both versions for %j", async (q) => {
    const found = await find({ q });
    expect(found.map((game) => [game.title, game.console])).toEqual([
      ["The Witcher 3", "PS4"],
      ["The Witcher 3", "Xbox One"],
    ]);
  });

  it("matches each word against any column", async () => {
    for (const q of ["witcher ps4", "ps4 2015 projekt witcher rpg"]) {
      expect(await find({ q })).toMatchObject([{ title: "The Witcher 3", console: "PS4" }]);
    }
    expect(await find({ q: "witcher ps5" })).toEqual([]);
  });

  it.each(["%", "_", "0%_d"])("searches %j as plain text", async (q) => {
    expect(await find({ q })).toMatchObject([{ title: "100%_Done" }]);
  });

  it.each(["\\", "'", "' or 1=1 --"])("handles %j safely", async (q) => {
    expect((await find({ q })).length).toBeLessThan(100);
  });

  it("combines the search with the console and genre", async () => {
    const found = await find({ console: "PS4", genre: "RPG" });
    expect(found.length).toBeGreaterThan(1);
    expect(found.every((game) => game.console === "PS4" && game.genre === "RPG")).toBe(true);
    expect(await find({ q: "witcher", console: "PS4", genre: "RPG" })).toHaveLength(1);
  });

  it("sorts by title, price and year", async () => {
    const titles = (await find({})).map((game) => game.title.toLowerCase());
    expect(titles).toEqual(titles.toSorted((a, b) => (a < b ? -1 : a > b ? 1 : 0)));

    const cheapest = (await find({ sort: "price-asc" })).map((game) => game.price);
    expect(cheapest).toEqual(cheapest.toSorted((a, b) => a - b));

    const priciest = (await find({ sort: "price-desc" })).map((game) => game.price);
    expect(priciest).toEqual(priciest.toSorted((a, b) => b - a));

    const newest = (await find({ sort: "year-desc" })).map((game) => game.releaseYear);
    expect(newest).toEqual(newest.toSorted((a, b) => b - a));
  });
});

describe("getGame", () => {
  it("returns one game, or undefined when it does not exist", async () => {
    const [game] = await find({ q: "witcher ps4" });
    expect(await getGame(db, game.id)).toEqual(game);
    expect(await getGame(db, 999_999)).toBeUndefined();
  });
});
