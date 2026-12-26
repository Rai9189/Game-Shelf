import { describe, expect, it } from "vitest";
import { buyGameSchema, sellGameSchema } from "@/lib/validation";

const buy = { gameId: "1", cash: "500.000", expectedPrice: "300000" };
const sell = {
  title: "  Hades II ",
  console: "PS5",
  genre: "Roguelike",
  publisher: "Supergiant Games",
  releaseYear: "2025",
  offerPrice: "100.000",
};

function errorFor(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }, field: string) {
  return result.error?.issues.find((issue) => issue.path[0] === field)?.message;
}

describe("buyGameSchema", () => {
  it("converts form values to numbers", () => {
    expect(buyGameSchema.parse(buy)).toEqual({ gameId: 1, cash: 500_000, expectedPrice: 300_000 });
  });

  it.each(["", "abc", "0", "-5", "300.00", undefined, null])("rejects cash %j", (cash) => {
    const result = buyGameSchema.safeParse({ ...buy, cash });
    expect(errorFor(result, "cash")).toBe("Enter an amount, such as 300.000.");
  });

  it("limits the cash amount", () => {
    expect(buyGameSchema.safeParse({ ...buy, cash: "1.000.000.000" }).success).toBe(true);
    const result = buyGameSchema.safeParse({ ...buy, cash: "1.000.000.001" });
    expect(errorFor(result, "cash")).toBe("Enter Rp1.000.000.000 or less.");
  });

  it.each(["0", "-1", "1.5", "abc", ""])("rejects gameId %j", (gameId) => {
    expect(buyGameSchema.safeParse({ ...buy, gameId }).success).toBe(false);
  });
});

describe("sellGameSchema", () => {
  it("trims text and converts numbers", () => {
    expect(sellGameSchema.parse(sell)).toEqual({
      ...sell,
      title: "Hades II",
      releaseYear: 2025,
      offerPrice: 100_000,
    });
  });

  it.each([
    ["title", "   "],
    ["title", "a".repeat(101)],
    ["publisher", ""],
    ["console", "PS9"],
    ["genre", "Unknown"],
    ["releaseYear", "1969"],
    ["releaseYear", String(new Date().getFullYear() + 2)],
    ["releaseYear", "20.5"],
    ["offerPrice", "0"],
    ["offerPrice", "-100"],
    ["offerPrice", "100.000.001"],
  ])("rejects %s = %j with a message on that field", (field, value) => {
    const result = sellGameSchema.safeParse({ ...sell, [field]: value });
    expect(errorFor(result, field)).toBeTruthy();
  });

  it("explains a missing release year", () => {
    const result = sellGameSchema.safeParse({ ...sell, releaseYear: null });
    const maxYear = new Date().getFullYear() + 1;
    expect(errorFor(result, "releaseYear")).toBe(`Enter a year from 1970 to ${maxYear}.`);
  });

  it("accepts the release year limits", () => {
    for (const year of [1970, new Date().getFullYear() + 1]) {
      expect(sellGameSchema.safeParse({ ...sell, releaseYear: String(year) }).success).toBe(true);
    }
  });
});
