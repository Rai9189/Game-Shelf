import { describe, expect, it } from "vitest";
import { calculatePayment, calculateResalePrice } from "@/lib/store-rules";

describe("calculateResalePrice", () => {
  it.each([
    [100_000, 120_000],
    [333_333, 399_999],
    [1, 1],
  ])("an offer of %i sells for %i", (offer, expected) => {
    expect(calculateResalePrice(offer)).toBe(expected);
  });
});

describe("calculatePayment", () => {
  it("returns the change when the cash exceeds the price", () => {
    expect(calculatePayment(300_000, 500_000)).toEqual({ ok: true, change: 200_000 });
  });

  it("accepts the exact amount", () => {
    expect(calculatePayment(300_000, 300_000)).toEqual({ ok: true, change: 0 });
  });

  it("returns the shortage when the cash is too low", () => {
    expect(calculatePayment(300_000, 250_000)).toEqual({ ok: false, shortage: 50_000 });
  });
});
