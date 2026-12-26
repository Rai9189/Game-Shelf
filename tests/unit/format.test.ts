import { describe, expect, it } from "vitest";
import { formatRupiah, parseRupiah } from "@/lib/format";

describe("formatRupiah", () => {
  it.each([
    [0, "Rp0"],
    [950, "Rp950"],
    [300_000, "Rp300.000"],
    [1_250_000, "Rp1.250.000"],
  ])("formats %i as %s", (value, expected) => {
    expect(formatRupiah(value)).toBe(expected);
  });
});

describe("parseRupiah", () => {
  it.each([
    ["300000", 300_000],
    ["300.000", 300_000],
    ["300,000", 300_000],
    [" 1.250.000 ", 1_250_000],
    ["1,250,000", 1_250_000],
    ["0", 0],
  ])("reads %j", (input, expected) => {
    expect(parseRupiah(input)).toBe(expected);
  });

  it.each([
    "",
    "   ",
    "abc",
    "-100",
    "300.00",
    "300,00",
    "3000.000",
    "3000,000",
    "1.250,000",
    "1,250.000",
    "1e5",
    "99999999999999999999",
  ])("rejects %j", (input) => {
    expect(parseRupiah(input)).toBeNull();
  });
});
